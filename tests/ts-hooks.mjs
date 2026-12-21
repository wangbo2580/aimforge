import { statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUFFIXES = ['.ts', '.tsx', '/index.ts', '/index.tsx'];

function firstSourceFile(base) {
  for (const suffix of SUFFIXES) {
    const candidate = base + suffix;
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {
      // try the next candidate
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier === 'cloudflare:workers') {
    const stub = 'export const env = (globalThis.__testWorkerEnv ??= {});';
    return { url: 'data:text/javascript,' + encodeURIComponent(stub), shortCircuit: true };
  }
  let target = null;
  // Optional `?cache-buster` lets a test re-evaluate a module's import-time constants.
  const [specifierPath, query = ''] = specifier.split('?');
  if (specifierPath.startsWith('@/')) {
    target = firstSourceFile(path.join(ROOT, 'src', specifierPath.slice(2)));
  } else if (
    (specifierPath.startsWith('./') || specifierPath.startsWith('../')) &&
    !path.extname(specifierPath) &&
    context.parentURL
  ) {
    target = firstSourceFile(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifierPath));
  }
  if (target) {
    return { url: pathToFileURL(target).href + (query ? `?${query}` : ''), shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
