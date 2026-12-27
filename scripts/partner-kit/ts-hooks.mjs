// Module resolution for the partner-kit renderer: lets plain Node (with its built-in TypeScript
// type stripping) import the site's own content and copy modules, so the kit and the page read
// the same data. Maps the `@/` alias to src/ and resolves extensionless TypeScript imports.
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SRC = new URL('../../src/', import.meta.url);
const EXTENSIONS = ['.ts', '.tsx', '/index.ts'];

export async function resolve(specifier, context, nextResolve) {
  let target = null;
  if (specifier.startsWith('@/')) target = new URL(specifier.slice(2), SRC);
  else if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts'))
    target = new URL(specifier, context.parentURL);
  if (target && !/\.[cm]?[jt]sx?$/.test(target.pathname)) {
    const base = fileURLToPath(target);
    const found = EXTENSIONS.map((extension) => base + extension).find((file) => existsSync(file));
    if (found) target = pathToFileURL(found);
  }
  const resolved = await nextResolve(target ? target.href : specifier, context);
  // The site's sources are ES modules: say so, instead of letting Node guess and warn.
  if (resolved.url.startsWith('file:') && /\.tsx?$/.test(resolved.url))
    return { ...resolved, format: 'module-typescript' };
  return resolved;
}
