// Test-only Node module hooks so `node --test` can import the TypeScript sources the same
// way Next resolves them: extensionless relative imports and the `@/` -> `src/` alias.
// Loaded via `node --import ./tests/ts-loader.mjs`. Production builds are unaffected.
import { register } from 'node:module';

register('./ts-hooks.mjs', import.meta.url);
