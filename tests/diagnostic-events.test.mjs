import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { buildSync } from "esbuild";
const js = buildSync({ entryPoints: ["src/lib/analytics.ts"], bundle: true, write: false, format: "iife", globalName: "A", define: { "process.env.NEXT_PUBLIC_BUILD_ENV": "\"production\"" } }).outputFiles[0].text;
async function exercise(queued, privacy) {
    const logs = [], ga = [], pl = [];
    let win = { location: new URL("https://www.cs2practice.com/play/quick-warmup"), localStorage: { getItem: () => privacy ? "no" : null }, sessionStorage: { getItem: () => null }, navigator: { sendBeacon: (u, blob) => { logs.push(blob.text()); return true; } }, history: { pushState() { }, replaceState() { } }, requestAnimationFrame() { }, addEventListener() { }, dataLayer: [], plausible: (name, p) => pl.push([name, p]), clarity: () => { } };
    function gtag() { ga.push([...arguments]); win.dataLayer.push(arguments); }
    if (!queued)
        win.gtag = gtag;
    let ctx = { window: win, history: win.history, location: win.location, navigator: win.navigator, document: { referrer: "", addEventListener() { } }, Blob, URL, URLSearchParams, console, queueMicrotask, setTimeout, clearTimeout };
    vm.runInNewContext(js, ctx);
    ctx.A.trackEvent("trial_valid", { kind: "trial", flow_version: 4 });
    ctx.A.trackEvent("trial_valid", { kind: "trial", flow_version: 4 });
    await Promise.resolve();
    ctx.A.trackEvent("offer_seen", { kind: "trial", flow_version: 4 });
    await Promise.resolve();
    win.location.pathname = "/play/tracking";
    if (queued) {
        win.gtag = gtag;
        for (const [name, p] of win.__cs2AnalyticsQueue || [])
            win.gtag("event", name, p);
    }
    const out = (await Promise.all(logs)).map(x => JSON.parse(x)).map(x => [x.name, x.path]);
    if (privacy)
        assert.equal(out.length + ga.length + pl.length, 0);
    else {
        assert.equal(ga.length, 3);
        assert.equal(pl.length, 3);
        assert.equal(pl[2][1].interactive, false);
        assert(ga.every(a => a[2].page_location === "https://www.cs2practice.com/play/quick-warmup"));
        assert.deepEqual(out.map(x => x[0]), ["trial_valid", "trial_valid", "offer_seen"]);
    }
}
test("each deliberate action posts once despite vendor fan-out, delayed GA and route changes", async () => {
    for (const queued of [false, true])
        for (const optedOut of [false, true])
            await exercise(queued, optedOut);
});
