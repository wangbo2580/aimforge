import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// Deterministic content-contract test for the /guides/bind-noclip-cs2 guide page.
// Mirrors the source-inspection pattern of tests/training-content-contract.test.ts:
// plain file reads and assertions only — no HTTP calls, no app imports.

const source = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');

// --- Fixtures ---------------------------------------------------------------

const guidesSource = source('data/guides.ts');
const SLUG_MARKER = "slug: 'bind-noclip-cs2'";
const entryStart = guidesSource.indexOf(SLUG_MARKER);
const entryEnd = guidesSource.indexOf("slug: '", entryStart + SLUG_MARKER.length);
const entry =
  entryStart === -1
    ? ''
    : guidesSource.slice(entryStart, entryEnd === -1 ? guidesSource.length : entryEnd);

const CONTENT_MARKER = 'content: `';
const contentIdx = entry.indexOf(CONTENT_MARKER);
const zhMarkerIdx = entry.indexOf('contentZh:', Math.max(contentIdx, 0));
const englishContent = contentIdx === -1 ? '' : entry.slice(contentIdx + CONTENT_MARKER.length, zhMarkerIdx);
const chineseContent = entry.slice(entry.indexOf('contentZh: `') + 'contentZh: `'.length);

const guideRoute = source('app/guides/[slug]/page.tsx');
const commandPage = source('app/commands/noclip-bind/page.tsx');
const sitemapSource = source('app/sitemap.ts');

// --- Contract ---------------------------------------------------------------

test('bind-noclip-cs2 is registered and prerendered, so the URL resolves to 200 (unknown slugs 404)', () => {
  assert.notEqual(entryStart, -1, 'guide entry bind-noclip-cs2 must exist in src/data/guides.ts');
  // The dynamic guides route prerenders every registered slug and falls back to
  // notFound() for anything else — a registered slug therefore serves HTTP 200.
  assert.match(guideRoute, /export async function generateStaticParams/);
  assert.match(guideRoute, /getAllGuideSlugs\(\)/);
  assert.match(guideRoute, /getGuideBySlug\(slug\)/);
  assert.match(guideRoute, /notFound\(\)/);
  assert.match(guideRoute, /canonical: `\/guides\/\$\{guide\.slug\}`/);
});

test('the direct answer (bind v noclip) is the first screen of the page', () => {
  assert.ok(
    englishContent.trimStart().startsWith('## The Direct Answer'),
    'English body must open with the direct-answer section',
  );
  const firstScreen = englishContent.slice(0, englishContent.indexOf('## The prerequisite: sv_cheats 1'));
  assert.match(firstScreen, /bind v noclip/);
  assert.ok(
    chineseContent.trimStart().startsWith('## 直接答案'),
    'Chinese body must open with the direct-answer section',
  );
  assert.match(chineseContent, /bind v noclip/);
});

test('metadata title and description carry the bind noclip cs2 / cs2 noclip bind wording', () => {
  const title = entry.match(/title: '([^']+)'/)?.[1] ?? '';
  assert.equal(title, 'CS2 Noclip Bind: How to Bind Noclip in CS2');
  assert.ok(title.length <= 50, 'title stays short enough to keep "<title> | CS2 Practice" under 60 chars');
  const lowerTitle = title.toLowerCase();
  assert.ok(lowerTitle.includes('cs2 noclip bind'), 'title must contain "cs2 noclip bind"');
  assert.ok(lowerTitle.includes('bind noclip in cs2'));
  const description = entry.match(/description: '([^']+)'/)?.[1] ?? '';
  assert.match(description, /bind v noclip/);
  assert.ok(description.toLowerCase().includes('cs2 noclip bind'));
});

test('guide links to the noclip-bind command page and practice/training pages', () => {
  assert.match(englishContent, /\[noclip bind command page\]\(\/commands\/noclip-bind\)/);
  assert.match(chineseContent, /\(\/commands\/noclip-bind\)/);
  assert.match(englishContent, /\[aim training modes\]\(\/play\)/);
  assert.match(englishContent, /\(\/play\/gridshot\)/);
});

test('/commands/noclip-bind links back to the new guide (bidirectional internal links)', () => {
  assert.match(commandPage, /href="\/guides\/bind-noclip-cs2"/);
  assert.match(commandPage, /quick noclip bind tutorial/);
});

test('the new URL is enumerated into sitemap.xml', () => {
  assert.match(sitemapSource, /getAllGuideSlugs\(\)/);
  assert.match(sitemapSource, /`\$\{BASE_URL\}\/guides\/\$\{slug\}`/);
});

test('the guide is an original page, not a copy of /commands/noclip-bind', () => {
  const guideTitle = entry.match(/title: '([^']+)'/)?.[1] ?? '';
  const commandTitle = commandPage.match(/title: '([^']+)'/)?.[1] ?? '';
  assert.notEqual(guideTitle, commandTitle, 'titles/H1 must differ from the command page');
  assert.match(englishContent, /bind v noclip/);
  // Blocks that exist only on the long-form command page must not be duplicated:
  assert.doesNotMatch(englishContent, /bind "n" "noclip"/);
  assert.doesNotMatch(englishContent, /alias "noclip_on"/);
  assert.doesNotMatch(englishContent, /sv_grenade_trajectory_prac_pipreview/);
  assert.doesNotMatch(englishContent, /sv_rethrow_last_grenade/);
});
