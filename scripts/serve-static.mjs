#!/usr/bin/env node
// @polsia:user-owned — `npm run serve:static`: serves the static export (.static-out/) the way
// Cloudflare Pages does, with no account and no network, for the browser check
// (tests/e2e/static-site.mjs) and for a local look.
//
// It applies the two files Pages reads, in Pages' order (redirects before headers):
//   _redirects  first matching rule wins; `:name` placeholders and one trailing `*` (`:splat`)
//   _headers    every matching rule adds its headers; `! Name` removes one added earlier
// and Pages' route matching: /page serves page.html, /page.html and /page/ redirect (308) to
// /page, /dir/ serves dir/index.html, and a missing path gets 404.html with status 404.
// Cloudflare's own `wrangler pages dev` gives the same answers (checked 16 December 2026 with
// wrangler 4.160.0, see docs/CLOUDFLARE-READINESS.md); this server exists so the check needs no
// download. Pages also adds `Access-Control-Allow-Origin: *` to every asset; so does this server.
//
//   node scripts/serve-static.mjs [--dir .static-out] [--port 8790]
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.ts': 'video/mp2t',
};

/** A Cloudflare path pattern as a matcher returning its named values, or null. */
export function compilePattern(pattern) {
  const names = [];
  const source = pattern
    .split('/')
    .map((segment) => {
      if (segment === '*') {
        names.push('splat');
        return '(.*)';
      }
      if (segment.startsWith(':')) {
        names.push(segment.slice(1));
        return '([^/]+)';
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  const regex = new RegExp(`^${source}$`);
  return (path) => {
    const match = regex.exec(path);
    if (!match) return null;
    return Object.fromEntries(names.map((name, i) => [name, match[i + 1] ?? '']));
  };
}

const meaningful = (line) => line.trim() && !line.trim().startsWith('#');

export function parseRedirects(text) {
  return text
    .split('\n')
    .filter(meaningful)
    .map((line) => {
      const [source, destination, status = '302'] = line.trim().split(/\s+/);
      return { match: compilePattern(source), destination, status: Number(status) };
    });
}

export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (!meaningful(line)) continue;
    if (!/^\s/.test(line)) {
      rules.push({ match: compilePattern(line.trim()), set: [], detach: [] });
      continue;
    }
    const rule = rules.at(-1);
    if (!rule) continue;
    const trimmed = line.trim();
    if (trimmed.startsWith('! ')) rule.detach.push(trimmed.slice(2).trim().toLowerCase());
    else {
      const colon = trimmed.indexOf(':');
      rule.set.push([trimmed.slice(0, colon).trim(), trimmed.slice(colon + 1).trim()]);
    }
  }
  return rules;
}

const fill = (template, values) =>
  template.replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, (whole, name) => values[name] ?? whole);

export function createPagesServer(dir) {
  const root = resolve(dir);
  const readOptional = (name) =>
    existsSync(join(root, name)) ? readFileSync(join(root, name), 'utf8') : '';
  const redirects = parseRedirects(readOptional('_redirects'));
  const headerRules = parseHeaders(readOptional('_headers'));
  const isFile = (path) => existsSync(path) && statSync(path).isFile();

  /** Pages' route matching: the file to serve, a redirect, or nothing. */
  function route(pathname) {
    const file = normalize(join(root, pathname));
    if (!file.startsWith(root)) return null;
    if (pathname.endsWith('.html')) {
      const clean = pathname.replace(/(\/index)?\.html$/, (_, index) => (index ? '/' : ''));
      if (isFile(file)) return { redirect: clean || '/' };
    }
    if (pathname.endsWith('/')) {
      if (isFile(join(file, 'index.html'))) return { file: join(file, 'index.html') };
      const bare = pathname.slice(0, -1);
      if (bare && isFile(`${normalize(join(root, bare))}.html`)) return { redirect: bare };
      return null;
    }
    if (isFile(file)) return { file };
    if (isFile(`${file}.html`)) return { file: `${file}.html` };
    if (isFile(join(file, 'index.html'))) return { redirect: `${pathname}/` };
    return null;
  }

  /** Pages' defaults, then the _headers rules: a rule's header replaces a default of the same
   * name, repeats within _headers are joined with a comma, and `! Name` removes one. */
  function applyHeaders(pathname, defaults) {
    const custom = {};
    const detached = new Set();
    for (const rule of headerRules) {
      if (!rule.match(pathname)) continue;
      for (const name of rule.detach) {
        delete custom[name];
        detached.add(name);
      }
      for (const [name, value] of rule.set) {
        const key = name.toLowerCase();
        custom[key] = custom[key] && key !== 'content-type' ? `${custom[key]}, ${value}` : value;
      }
    }
    const headers = { ...defaults, ...custom };
    for (const name of detached) if (!(name in custom)) delete headers[name];
    return headers;
  }

  return createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    for (const rule of redirects) {
      const values = rule.match(pathname);
      if (!values) continue;
      const headers = applyHeaders(pathname, {
        'access-control-allow-origin': '*',
        location: fill(rule.destination, values),
      });
      response.writeHead(rule.status, headers);
      response.end();
      return;
    }
    const found = route(pathname);
    if (found?.redirect) {
      response.writeHead(308, { location: `${found.redirect}${url.search}` });
      response.end();
      return;
    }
    const file = found?.file ?? join(root, '404.html');
    const status = found ? 200 : 404;
    const headers = applyHeaders(pathname, {
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=0, must-revalidate',
      'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-content-type-options': 'nosniff',
    });
    response.writeHead(status, headers);
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).pipe(response);
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const arg = (name, fallback) => {
    const index = process.argv.indexOf(name);
    return index > -1 ? (process.argv[index + 1] ?? fallback) : fallback;
  };
  const dir = arg('--dir', '.static-out');
  const port = Number(arg('--port', process.env.PORT ?? '8790'));
  if (!existsSync(join(dir, 'index.html'))) {
    process.stderr.write(`No static build in ${dir}/. Run \`npm run build:static\` first.\n`);
    process.exit(1);
  }
  createPagesServer(dir).listen(port, '127.0.0.1', () => {
    process.stdout.write(`Serving ${dir}/ like Cloudflare Pages on http://127.0.0.1:${port}\n`);
  });
}
