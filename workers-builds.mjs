// Cloudflare Workers Builds. The build phase never publishes a version.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const phase = process.argv[2];
assert(['build', 'deploy'].includes(phase), 'Expected build or deploy');
const run = (command, ...args) => execFileSync(command, args, {
  stdio: 'inherit', shell: process.platform === 'win32' && (command === 'npm' || command === 'npx')
});
const worker = 'cs2practice';
if (process.env.WRANGLER_CI_OVERRIDE_NAME) {
  assert.equal(process.env.WRANGLER_CI_OVERRIDE_NAME, worker, 'Unexpected Cloudflare target');
}
const config = 'wrangler.ci.jsonc';
const args = ['deploy', '--config', config, '--name', worker, '--keep-vars'];
if (phase === 'build') {
  const db = process.env.CS2_D1_DATABASE_ID || '';
  assert.match(db, /^[a-f0-9-]{36}$/);
  for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']) {
    assert(process.env[key], 'Missing build variable: ' + key);
  }
  const cfg = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  cfg.d1_databases[0].database_id = db;
  writeFileSync(config, JSON.stringify(cfg, null, 2));
  process.env.NEXT_PUBLIC_SITE_URL = 'https://www.cs2practice.com';
  process.env.NEXT_PUBLIC_BUILD_ENV = 'production';
  process.env.NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED = 'true';
  process.env.CIRCLE_NODE_TOTAL = '2';
  run('npx', '--no-install', 'opennextjs-cloudflare', 'build', '--config', config);
  args.push('--dry-run');
} else {
  assert.equal(process.env.WORKERS_CI, '1', 'Use Workers Builds');
  assert.equal(process.env.WORKERS_CI_BRANCH, 'main', 'Production branch only');
  assert.match(process.env.WORKERS_CI_COMMIT_SHA || '', /^[a-f0-9]{40}$/);
}
assert(readFileSync(config, 'utf8').match(/(?:^name\s*=\s*|"name"\s*:\s*)"([^"\n]+)"/m)?.[1] === worker, 'Worker mismatch');
run(process.execPath, 'node_modules/wrangler/bin/wrangler.js', ...args);
