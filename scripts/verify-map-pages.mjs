// Read-only runtime checks. Start a local production server, then pass its URL.
import assert from 'node:assert/strict';
const base = process.argv[2] || 'http://localhost:3093';
const paths = ['/maps','/maps/mirage/callouts','/maps/dust2/callouts','/maps/aim-training','/maps/prefire','/maps/workshop-troubleshooting'];
for (const path of paths) {
  const response = await fetch(new URL(path, base), {headers:{cookie:'aimforge-locale=en'}});
  assert.equal(response.status,200,path);
  const html=await response.text();
  assert.match(html,/<h1[\s>]/,path);
  assert.ok(html.includes(`href="https://www.cs2practice.com${path}"`),`canonical ${path}`);
  assert.ok(!html.includes('name="robots" content="noindex'),`indexable ${path}`);
  console.log(`PASS ${path}: 200, H1, canonical, indexable`);
}
const queryHtml=await (await fetch(new URL('/maps/workshop-troubleshooting?item=3295650711',base))).text();
assert.ok(queryHtml.includes('href="https://www.cs2practice.com/maps/workshop-troubleshooting"'));
const zhHtml=await (await fetch(new URL('/maps/dust2/callouts',base),{headers:{cookie:'aimforge-locale=zh'}})).text();
assert.ok(zhHtml.includes('报点与回忆测验'));
assert.equal((await fetch(new URL('/maps/nonexistent/callouts',base))).status,404);
const xml=await (await fetch(new URL('/sitemap.xml',base))).text();
for(const path of paths) assert.equal(xml.split(`<loc>https://www.cs2practice.com${path}</loc>`).length-1,1,`sitemap ${path}`);
console.log('PASS query canonical, Chinese SSR, unknown-map 404 and six unique sitemap entries');
