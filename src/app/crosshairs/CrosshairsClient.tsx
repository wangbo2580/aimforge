'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { crosshairs, categories, Crosshair } from '@/data/crosshairs';
import { CrosshairCodePreview } from '@/components/ui/CrosshairPreview';
import { useI18n, useTranslation } from '@/lib/i18n';
import { trackEvent } from '@/lib/analytics';
import LandingTaskCTA from '@/components/growth/LandingTaskCTA';
import CrosshairCodeNotice from '@/components/ui/CrosshairCodeNotice';
import { crosshairFormat } from '@/lib/current-crosshair';

export default function CrosshairsClient() {
  const { t } = useTranslation();
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const [selectedCategory, setSelectedCategory] = useState<Crosshair['category'] | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyFailedId, setCopyFailedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const filteredCrosshairs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return crosshairs.filter((crosshair) => {
      const matchesCategory =
        selectedCategory === 'all' || crosshair.category === selectedCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [crosshair.name, crosshair.player, crosshair.team, crosshair.description, crosshair.color]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [query, selectedCategory]);

  const selectCategory = (category: Crosshair['category'] | 'all') => {
    setSelectedCategory(category);
    trackEvent('hub_filter', {
      hub: 'crosshairs',
      filter_type: 'category',
      filter_value: category,
    });
  };

  const handleCopy = async (crosshair: Crosshair) => {
    try {
      await navigator.clipboard.writeText(crosshair.code);
      setCopiedId(crosshair.id);
      setCopyFailedId(null);
      trackEvent('copy_crosshair', {
        crosshair_id: crosshair.id,
        crosshair_name: crosshair.name,
        category: crosshair.category,
        format_version: crosshairFormat(crosshair.code),
      });
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      setCopyFailedId(crosshair.id);
      trackEvent('copy_crosshair_failed', { source: 'crosshairs_list', format_version: crosshairFormat(crosshair.code) });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              {zh ? 'CS2 准星代码：复制、检查可见性并测试' : 'CS2 Crosshair Codes: Copy, Check Visibility, Test'}
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              {zh
                ? '复制粘贴准星代码，在常玩地图的明暗点位检查可见性，再在排位前做一次 90 秒目标测试。'
                : 'Copy-paste a code, check it against bright and dark angles on the maps you play, then run a 90-second target test before you queue.'}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {crosshairs.length} presets & snapshots &middot; current CS codes and labelled historical references
            </p>

            <LandingTaskCTA
              sourcePage="/crosshairs"
              queryCluster="cs2_crosshair_codes"
              title={zh ? '先在游戏里验证准星，再单独热身' : 'Check the crosshair in CS2; warm up separately'}
              description={zh ? '浏览器热身不会导入你复制的准星，也不能验证它的游戏内效果。请在 CS2 中检查明暗背景、分辨率及移动时的表现。' : 'The browser warmup does not import your copied crosshair or validate its in-game performance. Check bright and dark backgrounds, resolution and movement inside CS2.'}
              actions={[
                {
                  href: '/play/quick-warmup',
                  label: zh ? '另做 90 秒瞄准热身' : 'Separate 90-second aim warmup',
                  uiSource: 'crosshairs_hero_test',
                  variant: 'primary',
                },
                {
                  href: '/tools/crosshair-generator',
                  label: zh ? '打开准星生成器' : 'Open the crosshair generator',
                  uiSource: 'crosshairs_hero_generator',
                  variant: 'secondary',
                },
                {
                  href: '#crosshair-list',
                  label: zh ? '浏览并复制代码' : 'Browse and copy codes',
                  uiSource: 'crosshairs_hero_copy',
                  variant: 'tertiary',
                },
              ]}
              className="mx-auto mt-6 max-w-4xl text-left"
            />

            {/* Browse by type — internal links to dedicated landing pages */}
            <nav className="flex flex-wrap justify-center gap-x-2 gap-y-1 mt-5 text-sm text-gray-400">
              <span>Jump to:</span>
              <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">
                Dot crosshair codes
              </Link>
              <span className="text-gray-600">·</span>
              <Link href="/crosshairs/pro" className="text-blue-400 hover:underline">
                Pro player crosshairs
              </Link>
              <span className="text-gray-600">·</span>
              <Link href="/tools/crosshair-generator#legacy-inspector" className="text-blue-400 hover:underline">
                Check an old CSGO- code
              </Link>
            </nav>
          </div>

          <section id="crosshair-list" className="mb-8 grid scroll-mt-24 gap-4 md:grid-cols-3">
            <Link
              href="/crosshairs/pro"
              onClick={() => trackEvent('hub_path_click', { hub: 'crosshairs', path: 'pro' })}
              className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5 hover:border-yellow-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-yellow-300">Player references</span>
              <h2 className="mt-2 text-xl font-bold text-white">Dated pro crosshair codes</h2>
              <p className="mt-2 text-sm text-gray-400">Check each player code&apos;s source, date and format before using it in CS2.</p>
            </Link>
            <Link
              href="/crosshairs/dot"
              onClick={() => trackEvent('hub_path_click', { hub: 'crosshairs', path: 'dot' })}
              className="rounded-xl border border-green-500/30 bg-green-500/10 p-5 hover:border-green-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-green-300">Minimal</span>
              <h2 className="mt-2 text-xl font-bold text-white">Dot crosshair codes</h2>
              <p className="mt-2 text-sm text-gray-400">Original current-format dots and center-dot variants; verify their appearance in game.</p>
            </Link>
            <Link
              href="/tools/crosshair-generator"
              onClick={() => trackEvent('hub_path_click', { hub: 'crosshairs', path: 'generator' })}
              className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-5 hover:border-blue-400"
            >
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-300">Customize</span>
              <h2 className="mt-2 text-xl font-bold text-white">Crosshair generator</h2>
              <p className="mt-2 text-sm text-gray-400">Edit a current CS code, change size, gap or color, then export a new code.</p>
            </Link>
          </section>

          <div className="mx-auto mb-6 max-w-xl">
            <label className="text-sm font-medium text-gray-300" htmlFor="crosshair-search">
              Search by player, team, style, or color
            </label>
            <input
              id="crosshair-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try donk, Vitality, dot, cyan..."
              className="mt-2 w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            <button
              onClick={() => selectCategory('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {t('crosshair_all')} ({crosshairs.length})
            </button>
            {categories.map(cat => {
              const count = crosshairs.filter(c => c.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => selectCategory(cat.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                    selectedCategory === cat.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <span>{cat.icon}</span>
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {/* Crosshair Grid */}
          <p className="mb-4 text-sm text-gray-500">
            Showing {filteredCrosshairs.length} of {crosshairs.length} crosshairs.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCrosshairs.map((crosshair) => (
              <div
                key={crosshair.id}
                className="bg-gray-800 rounded-xl p-5 hover:bg-gray-700 transition-colors"
              >
                {/* Preview & Name */}
                <div className="flex items-center gap-4 mb-4">
                  {/* Crosshair Preview */}
                  <div className="w-16 h-16 bg-gray-900 rounded-lg flex items-center justify-center relative overflow-hidden">
                    <CrosshairCodePreview
                      code={crosshair.code}
                      size={60}
                      background="transparent"
                      fallback={<CrosshairPreview color={crosshair.color} size={crosshair.size} />}
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white text-lg">{crosshair.name}</h3>
                    {crosshair.player && crosshair.team && (
                      <Link
                        href={`/pro/${crosshair.id}`}
                        className="text-sm text-blue-400 hover:underline"
                      >
                        {crosshair.team}
                      </Link>
                    )}
                    {!crosshair.player && (
                      <span className="text-sm text-gray-500 capitalize">{crosshair.category}</span>
                    )}
                  </div>
                </div>

                {/* Description */}
                {crosshair.description && (
                  <p className="text-sm text-gray-400 mb-3">{crosshair.description}</p>
                )}

                {/* Code */}
                <CrosshairCodeNotice code={crosshair.code}/>
                <div className="bg-gray-900 rounded-lg p-3 mb-3">
                  <code className="text-xs text-green-400 break-all">{crosshair.code}</code>
                </div>

                {/* Copy Button */}
                <button
                  onClick={() => handleCopy(crosshair)}
                  className={`w-full py-2 rounded-lg font-medium transition-colors ${
                    copiedId === crosshair.id
                      ? 'bg-green-600 text-white'
                      : 'bg-blue-600 hover:bg-blue-500 text-white'
                  }`}
                >
                  {copiedId === crosshair.id ? `✓ ${t('crosshair_copied')}` : crosshairFormat(crosshair.code)==='cs2-v1' ? 'Copy current code' : 'Copy historical reference'}
                </button>
                {copyFailedId === crosshair.id && (
                  <p role="alert" className="mt-2 text-xs leading-5 text-amber-200">
                    {zh ? '浏览器未允许复制。请长按或选中上方代码手动复制；此处没有修改你的游戏设置。' : 'Clipboard access was denied. Select the code above and copy it manually; this page has not changed your game settings.'}
                  </p>
                )}
              </div>
            ))}
          </div>
          {filteredCrosshairs.length === 0 && (
            <div className="rounded-xl border border-gray-800 bg-gray-900 p-8 text-center text-gray-400">
              No crosshair matches this search. Try a player name, team, color, or clear the filter.
            </div>
          )}

          {/* How to Use */}
          <div className="mt-12 bg-gray-800 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold mb-4">{t('crosshair_how_to')}</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-300">
              <li>{t('crosshair_step1')}</li>
              <li>{t('crosshair_step2')} <strong className="text-white">Settings</strong></li>
              <li>{t('crosshair_step3')} <strong className="text-white">Game → Crosshair</strong></li>
              <li>{t('crosshair_step4')} <strong className="text-white">Share or Import</strong></li>
              <li>{t('crosshair_step5')} <strong className="text-white">Import</strong></li>
            </ol>
            <p className="mt-4 text-sm text-gray-500">
              Back up your existing code. Browser drills do not use the copied crosshair; check a current CS code in the game menu.
            </p>
          </div>

          {/* FAQ Section for SEO */}
          <div className="mt-8 bg-gray-800 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-white mb-2">How do I copy and paste a crosshair code in CS2?</h3>
                <p className="text-gray-400 text-sm">
                  Choose a preset labelled current CS format. Back up your own code, then open CS2 Settings → Crosshair/Scopes → Share or Import. Historical references are not current imports.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">What crosshair do most CS2 pros use?</h3>
                <p className="text-gray-400 text-sm">
                  Most CS2 professionals use small, static crosshairs in green or cyan. The most common style is a thin cross with a small gap and no dot. Players like s1mple, donk, and ZywOo all use variations of this classic setup. Check the Pro Players filter above to see all pro crosshairs.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">Do CSGO crosshair codes work in CS2?</h3>
                <p className="text-gray-400 text-sm">
                  Current codes begin with CS and have no dash groups. CSGO- codes are historical containers; inspect them in the generator instead of assuming the current game accepts them. Old V1 units need separate interpretation.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">What is the best crosshair for beginners?</h3>
                <p className="text-gray-400 text-sm">
                  For beginners, a small static green crosshair with a center dot is a good starting point. It provides clear visibility without being distracting. Try the &quot;Classic Static&quot; or &quot;Simple Dot&quot; options from our community collection, then adjust from there as you develop your preference.
                </p>
              </div>
            </div>
          </div>

          {/* Long-form SEO content — written like notes, not marketing */}
          <article className="mt-12 space-y-12 text-gray-300">

            {/* Most Searched Pro Crosshairs */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">The crosshairs people actually search for</h2>
              <p className="mb-4 text-gray-400">
                A handful of pro crosshairs get searched far more than the rest — s1mple, donk,
                ZywOo, NiKo, m0NESY. They&apos;re all in the grid above with a copy button (filter
                by Pro Players). For every pro&apos;s code in one place, plus what each setup is and
                why people copy it, see the{' '}
                <Link href="/crosshairs/pro" className="text-blue-400 hover:underline">
                  CS2 pro player crosshair codes page
                </Link>
                . For a player&apos;s full sensitivity, DPI and gear, open their{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">
                  pro settings page
                </Link>
                .
              </p>
            </section>

            {/* Dot Crosshair Codes — teaser; full content lives on /crosshairs/dot */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">Looking for a dot crosshair?</h2>
              <p className="mb-3">
                A pure dot — no cross lines, just a center dot — is one of the most searched CS2
                setups. Grab dot codes from the grid above with the{' '}
                <strong className="text-white">Dot</strong> filter, or head to the dedicated{' '}
                <Link href="/crosshairs/dot" className="text-blue-400 hover:underline">
                  CS2 dot crosshair codes page
                </Link>{' '}
                for the full set: pure-dot codes, a build-from-scratch guide, CSGO copy-paste
                compatibility, and when a dot actually helps your aim.
              </p>
            </section>

            {/* Funny / Cute Crosshair Codes */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">Funny and cute crosshair codes</h2>
              <p className="mb-3">
                Sometimes you don&apos;t want a tryhard pro crosshair. You want something that
                makes you laugh when you flick onto an enemy&apos;s head. The grid above has a few
                of these — comically large, weird colors, dynamic ones that bounce around like
                a sprinkler.
              </p>
              <p className="mb-3">
                These are not optimal. They&apos;ll cost you accuracy. But for warmup,
                deathmatch, retake servers, or community modes where you&apos;re messing around,
                they&apos;re fun. Some people also use them as a deliberate handicap during aim
                training: if you can hit shots through a giant pink crosshair, your real one
                will feel surgical when you switch back.
              </p>
              <p className="text-sm text-gray-400">
                Filter by &quot;Popular&quot; or &quot;Classic&quot; to find the meme-tier ones.
                We won&apos;t name names — half the joy is finding one that matches the
                exact mood you&apos;re queuing in.
              </p>
            </section>

            {/* Tips for Choosing Your Own */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">If you don&apos;t want to copy a pro</h2>
              <p className="mb-3">
                Most of the codes here are pro player crosshairs. They work for those players
                because those players are good. They will also work for you, mostly. But if you
                want to actually pick one that fits how you play, here&apos;s what matters and
                what doesn&apos;t.
              </p>
              <h3 className="text-lg font-semibold text-white mt-4 mb-2">Things that matter</h3>
              <p className="mb-3">
                <strong className="text-white">Static, not dynamic.</strong> Dynamic crosshairs
                move when you do. Most pros disabled them years ago because the movement gives
                you false feedback about where your bullets actually go in CS2&apos;s netcode.
                Static is the move.
              </p>
              <p className="mb-3">
                <strong className="text-white">Color contrast against the maps you play.</strong>
                {' '}Cyan and pink stand out on most maps. Green works on cs_office and not much
                else. Red gets eaten alive by Inferno and Mirage textures. If you keep losing your
                crosshair on a specific map, it&apos;s the color, not your eyes.
              </p>
              <p className="mb-3">
                <strong className="text-white">Size relative to your monitor and resolution.</strong>
                {' '}A &quot;small&quot; crosshair on 1024×768 stretched is huge on 1920×1080. The
                pro codes here assume native 1080p or 1440p; if you play a stretched res, expect
                to scale things up.
              </p>
              <h3 className="text-lg font-semibold text-white mt-5 mb-2">Things that don&apos;t matter as much as you think</h3>
              <p className="mb-3">
                <strong className="text-white">The exact gap value.</strong> Anywhere from -2 to 2
                works fine. Pick one and stop adjusting.
              </p>
              <p className="mb-3">
                <strong className="text-white">Outline thickness.</strong> Either you have one or
                you don&apos;t. The exact value is barely visible.
              </p>
              <p className="mb-3">
                <strong className="text-white">Your friend&apos;s opinion.</strong> Crosshairs are
                personal. Your friend&apos;s &quot;ugly&quot; crosshair might be the one that lets
                you finally hit shots. Try it for a week before you switch back.
              </p>
            </section>

            {/* Detailed import tutorial — replaces / supplements the short version above */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">How to import a CS2 crosshair code (the full version)</h2>
              <p className="mb-3">
                The short answer: copy the code, open CS2, paste, done. The full answer covers
                what to do when the import button is greyed out, what to do if your code is from
                CS:GO, and how to use the console as a faster path.
              </p>

              <h3 className="text-lg font-semibold text-white mt-4 mb-2">Through the menu</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-300">
                <li>Click the green <strong className="text-white">Copy</strong> button next to any crosshair above. Your clipboard now has the share code.</li>
                <li>Launch CS2 (or alt-tab to it if it&apos;s already open).</li>
                <li>Open <strong className="text-white">Settings</strong> from the main menu, then go to <strong className="text-white">Game → Crosshair</strong>.</li>
                <li>Click the <strong className="text-white">Share or Import</strong> button at the top of the crosshair settings panel.</li>
                <li>Paste your code (Ctrl+V) and hit <strong className="text-white">Import</strong>. The preview should update immediately.</li>
              </ol>

              <p>Use the game&apos;s Share or Import panel for share codes. Save your existing settings first; a browser preview is only a schematic.</p>

              <h3 className="text-lg font-semibold text-white mt-5 mb-2">If it doesn&apos;t work</h3>
              <p className="mb-3">
                <strong className="text-white">&quot;Import&quot; button is greyed out.</strong> The
                code may be incomplete or use a historical container. Check its format in the editor, and copy the entire current CS code without adding dashes.
              </p>
              <p className="mb-3">
                <strong className="text-white">Code starts with CSGO-, will it work in CS2?</strong>
                {' '}That prefix identifies a historical container. Do not just rename the prefix; inspect it and create a current code.
              </p>
              <p className="mb-3">
                <strong className="text-white">Crosshair imported but looks different from the
                preview.</strong> The preview is enlarged and static. Check reference height, resolution, follow recoil and dynamic style in game before changing any settings.
              </p>
            </section>

            {/* CSGO compatibility */}
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">CSGO crosshair codes in CS2</h2>
              <p className="mb-3">
                Historical snapshots use <code className="text-green-400">CSGO-</code>; current site presets use the new CS container.
                A decodable code is not proof of a current import or current pro setup. Check the date and source on the{' '}
                <Link href="/pro" className="text-blue-400 hover:underline">full settings page</Link>{' '}
                for any extra console commands they run on top.
              </p>
            </section>
          </article>

        </div>
      </main>
    </div>
  );
}

// Simple crosshair preview component
function CrosshairPreview({ color, size }: { color: string; size: 'small' | 'medium' | 'large' }) {
  const sizeMap = { small: 8, medium: 12, large: 16 };
  const lineLength = sizeMap[size];
  const gap = 2;
  const thickness = 2;

  return (
    <svg width="40" height="40" viewBox="0 0 40 40">
      {/* Horizontal lines */}
      <rect x={20 - lineLength - gap} y={20 - thickness/2} width={lineLength} height={thickness} fill={color} />
      <rect x={20 + gap} y={20 - thickness/2} width={lineLength} height={thickness} fill={color} />
      {/* Vertical lines */}
      <rect x={20 - thickness/2} y={20 - lineLength - gap} width={thickness} height={lineLength} fill={color} />
      <rect x={20 - thickness/2} y={20 + gap} width={thickness} height={lineLength} fill={color} />
      {/* Center dot */}
      <circle cx="20" cy="20" r="1.5" fill={color} />
    </svg>
  );
}
