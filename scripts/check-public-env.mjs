#!/usr/bin/env node
// Warns when a NEXT_PUBLIC_* variable referenced in src/ is missing from the files
// `next build` reads at build time. OpenNext/wrangler runtime vars never reach the
// browser bundle, so a value that only lives in wrangler.jsonc or .dev.vars is
// silently `undefined` on the client — that is how the Adsterra slots went dark
// after the Cloudflare migration. Exit 0 with a warning by default; `--strict`
// exits 1 when a non-optional variable is missing.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const BUILD_ENV_FILES = [".env", ".env.local", ".env.production", ".env.production.local"];
const OPTIONAL = new Set([
  // Feature flags / optional integrations that are legitimately allowed to be unset.
  "NEXT_PUBLIC_CHECKOUT_DISABLED",
  "NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED",
  // Adsterra fallbacks / unused variants: the banner slots read DESKTOP_/MOBILE_BANNER_*
  // first, and NATIVE_* is only needed by a `format="native"` slot.
  "NEXT_PUBLIC_ADSTERRA_BANNER_KEY",
  "NEXT_PUBLIC_ADSTERRA_BANNER_SRC",
  "NEXT_PUBLIC_ADSTERRA_NATIVE_CONTAINER_ID",
  "NEXT_PUBLIC_ADSTERRA_NATIVE_SRC",
]);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path, out);
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      out.push(path);
    }
  }
  return out;
}

const referenced = new Set();
for (const file of walk(join(ROOT, "src"))) {
  for (const m of readFileSync(file, "utf8").matchAll(/process\.env\.(NEXT_PUBLIC_[A-Z0-9_]+)/g)) {
    referenced.add(m[1]);
  }
}

const present = new Map();
for (const name of BUILD_ENV_FILES) {
  const path = join(ROOT, name);
  if (!existsSync(path)) continue;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?(NEXT_PUBLIC_[A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
    const value = m?.[2]?.trim().replace(/^["']|["']$/g, "") ?? "";
    if (m && value.length > 0 && !present.has(m[1])) present.set(m[1], name);
  }
}

const missing = [...referenced].filter((name) => !present.has(name)).sort();
const strict = process.argv.includes("--strict");
const files = [...new Set(present.values())].join(", ") || "no env files";
console.log(
  `[check-public-env] ${referenced.size} NEXT_PUBLIC_* names referenced in src/, ${present.size} set at build time (${files}).`,
);
if (missing.length === 0) {
  console.log("[check-public-env] OK — every referenced NEXT_PUBLIC_* variable is present at build time.");
  process.exit(0);
}
for (const name of missing) {
  console.warn(`[check-public-env]   ${name}: ${OPTIONAL.has(name) ? "optional" : "MISSING → undefined in the browser bundle"}`);
}
if (strict && missing.some((name) => !OPTIONAL.has(name))) {
  console.error("[check-public-env] strict mode: required variables above are unset.");
  process.exit(1);
}
console.warn(
  "[check-public-env] WARNING: variables marked MISSING render nothing / disable their feature in the browser. Add them to .env.production (gitignored) before `opennextjs-cloudflare build`, or use --strict in CI.",
);
