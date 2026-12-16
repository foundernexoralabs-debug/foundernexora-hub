// @polsia:user-owned — Cloudflare Pages adapter for the static export of renor.app.
//
// Vercel reads headers and redirects from next.config.ts. Cloudflare Pages serves plain files and
// reads two text files instead: `_headers` and `_redirects`. This module translates the first into
// the second, so there is one source of truth (next.config.ts + next.user-config.ts) and the
// Cloudflare files can never drift from it:
//
//   - scripts/build-static.mjs writes out/_headers and out/_redirects from the static build's own
//     routes manifest (the config exactly as Next resolved it for that build), and fails if they
//     differ from the reviewed copies in deploy/cloudflare-pages/.
//   - tests/unit/cloudflare-pages.test.ts renders both files from next.config.ts and compares
//     them with the same reviewed copies, so a config change without `npm run cf:generate` fails.
//
// Anything Cloudflare cannot express exactly (a custom regex, a has/missing condition, a second
// wildcard) throws instead of being approximated: a silent approximation is how drift starts.
// Formats: https://developers.cloudflare.com/pages/configuration/headers/ and
// https://developers.cloudflare.com/pages/configuration/redirects/ (limits: 100 header rules,
// 2,000-character header lines, 2,000 static + 100 dynamic redirects, 1,000 characters a rule).

/**
 * Routes that need a server on every request, so they are left out of the static export:
 * the Guide's APIs (/api/receptionist, /api/reports, /api/reports/admin), the private triage page
 * (/admin/reports) and the deploy health check (/health). On the static site the Guide answers
 * from its built-in knowledge base in the browser and reports go by email
 * (src/lib/business/receptionist/static-guide.ts). Paths are relative to the repo root.
 */
export const SERVER_ONLY_PATHS = Object.freeze([
  'src/app/api',
  'src/app/health',
  'src/app/(dashboard)/admin',
]);

export const LIMITS = Object.freeze({
  headerRules: 100,
  headerLineChars: 2000,
  staticRedirects: 2000,
  dynamicRedirects: 100,
  redirectRuleChars: 1000,
});

const SEGMENT = /^[A-Za-z0-9._~!$&'()+,;=@%-]*$/;

/**
 * One Next.js `source` pattern as a Cloudflare Pages path pattern.
 * Supports literal segments, `:name` placeholders, and a single trailing wildcard written as
 * `(.*)`, `:name*` or `:name(.*)`, which becomes Cloudflare's splat `*`.
 * Returns the pattern and, for a wildcard, the Next parameter name it replaced.
 */
export function toPagesPattern(source) {
  if (typeof source !== 'string' || !source.startsWith('/')) {
    throw new Error(`Cloudflare Pages: source must be a path starting with "/": ${source}`);
  }
  const segments = source.split('/').slice(1);
  let splatParam = null;
  const out = segments.map((segment, index) => {
    const last = index === segments.length - 1;
    const wildcard = /^(?::([A-Za-z_][A-Za-z0-9_]*)(?:\*|\(\.\*\))|\(\.\*\))$/.exec(segment);
    if (wildcard) {
      if (!last)
        throw new Error(`Cloudflare Pages: a wildcard must be the last segment: ${source}`);
      splatParam = wildcard[1] ?? '';
      return '*';
    }
    const placeholder = /^:([A-Za-z_][A-Za-z0-9_]*)$/.exec(segment);
    if (placeholder) return segment;
    if (!SEGMENT.test(segment) || segment.includes('*')) {
      throw new Error(
        `Cloudflare Pages cannot express the pattern segment "${segment}" in ${source}`,
      );
    }
    return segment;
  });
  return { pattern: `/${out.join('/')}`, splatParam };
}

/** A Next destination with its wildcard parameter renamed to Cloudflare's `:splat`. */
function toPagesDestination(destination, splatParam) {
  if (typeof destination !== 'string' || destination.length === 0) {
    throw new Error('Cloudflare Pages: a redirect needs a destination');
  }
  if (splatParam === null) return destination;
  if (splatParam === '') {
    throw new Error(
      `Cloudflare Pages: name the wildcard (":path*") to use it in the destination ${destination}`,
    );
  }
  return destination
    .replace(new RegExp(`:${splatParam}\\*`, 'g'), ':splat')
    .replace(new RegExp(`:${splatParam}(?![A-Za-z0-9_])`, 'g'), ':splat');
}

function refuseConditions(rule, kind) {
  for (const key of ['has', 'missing', 'locale']) {
    if (rule[key] !== undefined && rule[key] !== false) {
      throw new Error(`Cloudflare Pages cannot express "${key}" on the ${kind} ${rule.source}`);
    }
  }
  if (rule.basePath === false) {
    throw new Error(`Cloudflare Pages cannot express basePath: false on ${rule.source}`);
  }
}

const HEADER_PREAMBLE = [
  '# Generated from next.config.ts headers() by scripts/cloudflare-pages.mjs. Do not edit:',
  '# change next.config.ts, then run `npm run cf:generate`.',
  '# tests/unit/cloudflare-pages.test.ts fails if this file and the Next config drift apart.',
];

/** Next `headers()` entries → the text of a Cloudflare Pages `_headers` file. */
export function renderHeadersFile(rules) {
  if (rules.length > LIMITS.headerRules) {
    throw new Error(
      `Cloudflare Pages allows ${LIMITS.headerRules} header rules, not ${rules.length}`,
    );
  }
  const lines = [...HEADER_PREAMBLE];
  for (const rule of rules) {
    refuseConditions(rule, 'header rule');
    const { pattern } = toPagesPattern(rule.source);
    lines.push('', pattern);
    for (const { key, value } of rule.headers) {
      if (/[\r\n]/.test(`${key}${value}`)) throw new Error(`Header ${key} spans lines`);
      const line = `  ${key}: ${value}`;
      if (line.length > LIMITS.headerLineChars) {
        throw new Error(`Header ${key} is longer than ${LIMITS.headerLineChars} characters`);
      }
      lines.push(line);
    }
  }
  return `${lines.join('\n')}\n`;
}

/** Next's status for a redirect: `statusCode` (routes manifest) or `permanent` (config). */
export function redirectStatus(rule) {
  if (rule.statusCode !== undefined) return rule.statusCode;
  return rule.permanent ? 308 : 307;
}

/** Does a Cloudflare pattern (placeholders, one trailing splat) match a literal path? */
export function patternMatches(pattern, path) {
  const regex = pattern
    .split('/')
    .map((segment) => {
      if (segment === '*') return '.*';
      if (segment.startsWith(':')) return '[^/]+';
      return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  return new RegExp(`^${regex}$`).test(path);
}

/** Next `redirects()` entries → the text of a Cloudflare Pages `_redirects` file. */
export function renderRedirectsFile(rules) {
  const lines = [
    '# Generated from next.user-config.ts redirects() by scripts/cloudflare-pages.mjs. Do not',
    '# edit: change next.user-config.ts, then run `npm run cf:generate`.',
    '# tests/unit/cloudflare-pages.test.ts fails if this file and the Next config drift apart.',
    '# Fixed paths come first (Cloudflare matches them faster), unless an earlier pattern in the',
    '# Next config would have caught the path first; the order is otherwise the config order.',
  ];
  const fixed = [];
  const dynamic = [];
  for (const rule of rules) {
    refuseConditions(rule, 'redirect');
    const { pattern, splatParam } = toPagesPattern(rule.source);
    const destination = toPagesDestination(rule.destination, splatParam);
    const status = redirectStatus(rule);
    if (![301, 302, 303, 307, 308].includes(status)) {
      throw new Error(`Cloudflare Pages redirects cannot use status ${status} (${rule.source})`);
    }
    const line = `${pattern} ${destination} ${status}`;
    if (line.length > LIMITS.redirectRuleChars) throw new Error(`Redirect too long: ${line}`);
    const isDynamic = pattern.includes('*') || pattern.includes(':');
    const shadowedBy = dynamic.some((earlier) => patternMatches(earlier.pattern, pattern));
    if (isDynamic || shadowedBy) dynamic.push({ pattern, line });
    else fixed.push({ pattern, line });
  }
  const dynamicCount = dynamic.filter(({ pattern }) => /[*:]/.test(pattern)).length;
  if (dynamicCount > LIMITS.dynamicRedirects || fixed.length > LIMITS.staticRedirects) {
    throw new Error('Cloudflare Pages redirect limits exceeded');
  }
  return `${[...lines, ...fixed.map((r) => r.line), ...dynamic.map((r) => r.line)].join('\n')}\n`;
}

/**
 * Next writes generated images (opengraph-image, twitter-image) without a file extension, and
 * Cloudflare Pages types an extensionless file as application/octet-stream. One exact-path rule
 * per image gives it the type Vercel sends. `files` are { path, type } from the build output.
 */
export function renderContentTypeRules(files) {
  if (files.length === 0) return '';
  const lines = [
    '',
    '# Content types for the extensionless images in this build (found by scripts/build-static.mjs).',
  ];
  for (const { path, type } of files) {
    toPagesPattern(path);
    if (path.includes(':') || path.includes('*')) throw new Error(`Not an exact path: ${path}`);
    lines.push('', path, `  Content-Type: ${type}`);
  }
  return `${lines.join('\n')}\n`;
}

/** The content type of a few common image formats, from their first bytes. */
export function sniffImageType(bytes) {
  const starts = (...sig) => sig.every((byte, i) => bytes[i] === byte);
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (starts(0x47, 0x49, 0x46, 0x38)) return 'image/gif';
  if (starts(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') {
    return 'image/webp';
  }
  return null;
}

/**
 * The user's headers and redirects from Next's routes manifest (`.next/routes-manifest.json`),
 * without the redirects Next adds itself (trailing-slash handling, marked `internal`).
 */
export function rulesFromRoutesManifest(manifest) {
  const headers = (manifest.headers ?? []).map(({ source, headers, has, missing }) => ({
    source,
    headers,
    has,
    missing,
  }));
  const redirects = (manifest.redirects ?? [])
    .filter((rule) => !rule.internal)
    .map(({ source, destination, statusCode, has, missing }) => ({
      source,
      destination,
      statusCode,
      has,
      missing,
    }));
  return { headers, redirects };
}
