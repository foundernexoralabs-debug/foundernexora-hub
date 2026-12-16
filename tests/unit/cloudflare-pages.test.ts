// @vitest-environment node
// @polsia:user-owned — renor.app as a static site for Cloudflare Pages (`npm run build:static`).
// Cloudflare reads headers and redirects from two text files instead of next.config.ts. These
// tests keep the reviewed copies in deploy/cloudflare-pages/ equal to what the Next config says,
// keep the translation exact (or loudly refused), keep server-only routes out of the export, and
// keep the Guide working on a site with no server. docs/CLOUDFLARE-READINESS.md has the plan.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LIMITS,
  patternMatches,
  redirectStatus,
  renderContentTypeRules,
  renderHeadersFile,
  renderRedirectsFile,
  rulesFromRoutesManifest,
  SERVER_ONLY_PATHS,
  sniffImageType,
  toPagesPattern,
} from '../../scripts/cloudflare-pages.mjs';

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

function walk(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap((name) => {
    const rel = path.join(dir, name);
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

async function nextRules() {
  const { default: config } = await import('../../next.config');
  if (!config.headers || !config.redirects)
    throw new Error('next.config.ts lost headers/redirects');
  return { headers: await config.headers(), redirects: await config.redirects() };
}

describe('deploy/cloudflare-pages: reviewed copies of the generated files', () => {
  beforeEach(() => {
    // The production build: no separate API origin, not the dev server.
    vi.stubEnv('NEXT_PUBLIC_API_URL', '');
    vi.stubEnv('NODE_ENV', 'production');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('_headers equals next.config.ts headers() (run `npm run cf:generate` after a change)', async () => {
    const { headers } = await nextRules();
    expect(read('deploy/cloudflare-pages/_headers')).toBe(renderHeadersFile(headers));
  });

  it('_redirects equals next.user-config.ts redirects() (run `npm run cf:generate`)', async () => {
    const { redirects } = await nextRules();
    expect(read('deploy/cloudflare-pages/_redirects')).toBe(renderRedirectsFile(redirects));
  });

  it('every security header from the Next config reaches every Cloudflare path', async () => {
    const { headers } = await nextRules();
    const file = read('deploy/cloudflare-pages/_headers');
    const everyPage = headers.find((rule) => rule.source === '/(.*)');
    expect(everyPage).toBeDefined();
    expect(file).toContain('\n/*\n');
    for (const { key, value } of everyPage?.headers ?? []) {
      expect(file).toContain(`  ${key}: ${value}\n`);
    }
    expect(file).toMatch(/Content-Security-Policy: default-src 'self';/);
    expect(file).toMatch(/Strict-Transport-Security: max-age=63072000; includeSubDomains; preload/);
    expect(file).not.toMatch(/unsafe-eval/);
  });

  it('every redirect keeps its source, target and status, including the app links', async () => {
    const { redirects } = await nextRules();
    const lines = read('deploy/cloudflare-pages/_redirects')
      .split('\n')
      .filter((line) => line && !line.startsWith('#'));
    expect(lines).toHaveLength(redirects.length);
    expect(lines).toContain('/signup https://app.renor.app 307');
    expect(lines).toContain('/login https://app.renor.app 307');
    expect(lines).toContain('/store/:slug /plugins/:slug 308');
    expect(lines).toContain('/pricing /renor/plans 307');
  });
});

describe('Next pattern → Cloudflare pattern', () => {
  it.each([
    ['/(.*)', '/*', ''],
    ['/:path*', '/*', 'path'],
    ['/docs/:rest(.*)', '/docs/*', 'rest'],
    ['/store/:slug', '/store/:slug', null],
    ['/pricing', '/pricing', null],
    ['/', '/', null],
  ])('%s → %s', (source, pattern, splatParam) => {
    expect(toPagesPattern(source)).toEqual({ pattern, splatParam });
  });

  it.each(['/blog/:id(\\d+)', '/(.*)/edit', '/a/*', 'no-leading-slash'])(
    'refuses %s rather than approximating it',
    (source) => {
      expect(() => toPagesPattern(source)).toThrow();
    },
  );

  it('refuses has/missing conditions, which _headers and _redirects cannot express', () => {
    expect(() =>
      renderRedirectsFile([
        {
          source: '/a',
          destination: '/b',
          permanent: false,
          has: [{ type: 'header', key: 'x' }],
        },
      ]),
    ).toThrow(/has/);
    expect(() =>
      renderHeadersFile([
        { source: '/a', headers: [{ key: 'X', value: 'y' }], missing: [{ type: 'cookie' }] },
      ]),
    ).toThrow(/missing/);
  });

  it('renames a named wildcard to :splat in the destination', () => {
    const file = renderRedirectsFile([
      { source: '/old/:path*', destination: '/new/:path*', permanent: true },
    ]);
    expect(file).toContain('/old/* /new/:splat 308');
  });

  it('maps permanent to 308 and temporary to 307, as Next does', () => {
    expect(redirectStatus({ permanent: true })).toBe(308);
    expect(redirectStatus({ permanent: false })).toBe(307);
    expect(redirectStatus({ statusCode: 301 })).toBe(301);
  });

  it('moves fixed paths first only when no earlier pattern would have caught them', () => {
    const lines = renderRedirectsFile([
      { source: '/a/:x', destination: '/b/:x', permanent: false },
      { source: '/a/fixed', destination: '/never', permanent: false },
      { source: '/c', destination: '/d', permanent: false },
    ])
      .split('\n')
      .filter((line) => line && !line.startsWith('#'));
    expect(lines).toEqual(['/c /d 307', '/a/:x /b/:x 307', '/a/fixed /never 307']);
    expect(patternMatches('/a/:x', '/a/fixed')).toBe(true);
    expect(patternMatches('/a/:x', '/a/b/c')).toBe(false);
    expect(patternMatches('/*', '/anything/at/all')).toBe(true);
  });

  it('enforces the Cloudflare limits instead of shipping a file Pages would truncate', () => {
    const many = Array.from({ length: LIMITS.headerRules + 1 }, (_, i) => ({
      source: `/p${i}`,
      headers: [{ key: 'X', value: 'y' }],
    }));
    expect(() => renderHeadersFile(many)).toThrow(/100/);
    expect(() =>
      renderHeadersFile([{ source: '/', headers: [{ key: 'X', value: 'y'.repeat(2000) }] }]),
    ).toThrow(/2000/);
    expect(() =>
      renderHeadersFile([{ source: '/', headers: [{ key: 'X', value: 'a\nb' }] }]),
    ).toThrow();
  });

  it('reads the user rules from a routes manifest and drops the redirects Next adds itself', () => {
    const rules = rulesFromRoutesManifest({
      headers: [{ source: '/(.*)', headers: [{ key: 'X', value: 'y' }], regex: '^.*$' }],
      redirects: [
        { source: '/:path+/', destination: '/:path+', statusCode: 308, internal: true },
        { source: '/pricing', destination: '/renor/plans', statusCode: 307, regex: '^/pricing$' },
      ],
    });
    expect(rules.headers).toEqual([
      { source: '/(.*)', headers: [{ key: 'X', value: 'y' }], has: undefined, missing: undefined },
    ]);
    expect(rules.redirects.map((rule) => rule.source)).toEqual(['/pricing']);
  });
});

describe('content types for the extensionless images Next exports', () => {
  it('recognises PNG, JPEG, GIF and WebP from their first bytes, and nothing else', () => {
    const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    expect(sniffImageType(new Uint8Array(png))).toBe('image/png');
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffImageType(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toBe('image/gif');
    const webp = new Uint8Array([...Buffer.from('RIFF'), 0, 0, 0, 0, ...Buffer.from('WEBP')]);
    expect(sniffImageType(webp)).toBe('image/webp');
    expect(sniffImageType(new Uint8Array(Buffer.from('<!DOCTYPE html>')))).toBeNull();
  });

  it('writes one exact-path rule per image', () => {
    expect(renderContentTypeRules([])).toBe('');
    const rules = renderContentTypeRules([{ path: '/opengraph-image', type: 'image/png' }]);
    expect(rules).toContain('\n/opengraph-image\n  Content-Type: image/png\n');
    expect(() => renderContentTypeRules([{ path: '/p/:slug', type: 'image/png' }])).toThrow();
  });
});

describe('server-only routes stay out of the static export', () => {
  const app = walk('src/app');
  const isServerOnly = (file: string) =>
    SERVER_ONLY_PATHS.some((dir) => file === dir || file.startsWith(`${dir}${path.sep}`));

  it('lists only folders that exist', () => {
    for (const dir of SERVER_ONLY_PATHS)
      expect(statSync(path.join(root, dir)).isDirectory()).toBe(true);
  });

  it('covers every route handler and every per-request page', () => {
    const perRequest = app.filter(
      (file) =>
        /(^|\/)route\.tsx?$/.test(file) ||
        (/\.tsx?$/.test(file) && /export const dynamic = 'force-dynamic'/.test(read(file))),
    );
    expect(perRequest.length).toBeGreaterThan(0);
    expect(perRequest.filter((file) => !isServerOnly(file))).toEqual([]);
  });

  it('removes no public page', () => {
    const pages = app.filter((file) => file.endsWith('page.tsx') && isServerOnly(file));
    expect(pages).toEqual([path.join('src/app/(dashboard)/admin/reports/page.tsx')]);
  });

  it.each([
    'src/app/opengraph-image.tsx',
    'src/app/robots.ts',
    'src/app/sitemap.ts',
    'src/app/manifest.ts',
  ])('%s is generated at build time (the export requires it)', (file) => {
    expect(read(file)).toMatch(/^export const dynamic = 'force-static';$/m);
  });

  it('the static mode is opt-in: only the static build sets the flag', () => {
    expect(read('next.user-config.ts')).toMatch(
      /staticExport = process\.env\.NEXT_PUBLIC_RENOR_STATIC_EXPORT === '1'/,
    );
    expect(read('scripts/build-static.mjs')).toMatch(/NEXT_PUBLIC_RENOR_STATIC_EXPORT: '1'/);
    expect(read('package.json')).toMatch(/"build": "next build"/);
  });
});
