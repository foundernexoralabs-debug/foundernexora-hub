// @vitest-environment node
// @polsia:user-owned — keeps renor.app static (15 December 2026, Vercel free-plan CPU).
// Every public page is prerendered at build and served from the CDN, no proxy runs, and
// the CSP is one fixed header. Any request-time API in the shared layout
// or a public page would quietly make every view a function invocation again.
// Background and the CSP trade-off: docs/static-rendering-and-csp.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildStaticCsp } from '@/lib/csp';

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

function walk(dir: string): string[] {
  return readdirSync(path.join(root, dir)).flatMap((name) => {
    const rel = path.join(dir, name);
    return statSync(path.join(root, rel)).isDirectory() ? walk(rel) : [rel];
  });
}

const sources = [...walk('src/app'), ...walk('src/components')].filter((f) => /\.tsx?$/.test(f));
const pages = walk('src/app').filter((f) => f.endsWith('page.tsx'));
const isAdmin = (file: string) => file.includes(`${path.sep}admin${path.sep}`);
const publicPages = pages.filter((f) => !isAdmin(f));

// Request-time APIs that opt a route into per-request rendering.
const REQUEST_TIME =
  /from 'next\/headers'|\bcookies\(\)|\bheaders\(\)|\bdraftMode\(\)|\bconnection\(\)/;

describe('the shared root layout', () => {
  const layout = read('src/app/layout.tsx');

  it('reads nothing from the request, so it never makes a page dynamic', () => {
    expect(layout).not.toMatch(REQUEST_TIME);
    expect(layout).not.toMatch(/searchParams/);
  });

  it('passes no CSP nonce to the shell', () => {
    expect(layout).not.toMatch(/nonce=/);
  });
});

describe('public pages', () => {
  it('finds the public pages', () => {
    expect(publicPages.length).toBeGreaterThanOrEqual(18);
  });

  it.each(publicPages)('%s is static (force-static, or ISR via revalidate)', (file) => {
    const source = read(file);
    expect(source).toMatch(/export const (dynamic = 'force-static'|revalidate = )/);
    expect(source).not.toMatch(/force-dynamic/);
    expect(source).not.toMatch(REQUEST_TIME);
  });

  it('no page, layout or shared component calls a request-time API (route handlers may)', () => {
    const offenders = sources
      .filter((f) => !f.endsWith('route.ts') && !isAdmin(f))
      .filter((f) => REQUEST_TIME.test(read(f)));
    expect(offenders).toEqual([]);
  });
});

describe('the proxy', () => {
  it('is not where Next.js looks, so it runs nowhere (the app is in src/)', () => {
    // Next looks for proxy.ts next to app/, i.e. src/proxy.ts. Moving it there would start
    // running it; this test makes that a deliberate change.
    expect(() => statSync(path.join(root, 'src', 'proxy.ts'))).toThrow();
    expect(() => statSync(path.join(root, 'src', 'middleware.ts'))).toThrow();
  });

  it('would still only ever match /admin/*, never a public page view', async () => {
    const { config } = await import('../../proxy');
    expect(config.matcher.map((m) => m.source)).toEqual(['/admin/:path*']);
  });
});

describe('the static CSP header', () => {
  let previousSkip: string | undefined;
  beforeEach(() => {
    previousSkip = process.env.SKIP_ENV_VALIDATION;
    process.env.SKIP_ENV_VALIDATION = '1';
    vi.resetModules();
  });
  afterEach(() => {
    if (previousSkip === undefined) delete process.env.SKIP_ENV_VALIDATION;
    else process.env.SKIP_ENV_VALIDATION = previousSkip;
    vi.resetModules();
  });

  async function cspRule() {
    const { default: config } = await import('../../next.config');
    const rules = (await config.headers?.()) ?? [];
    const rule = rules.find((r) => r.headers.some((h) => h.key === 'Content-Security-Policy'));
    if (!rule) throw new Error('next.config.ts headers() sends no Content-Security-Policy');
    return rule;
  }

  it('is the fixed buildStaticCsp policy, set in next.config.ts', async () => {
    const rule = await cspRule();
    const value = rule.headers.find((h) => h.key === 'Content-Security-Policy')?.value;
    expect(value).toBe(buildStaticCsp(false, process.env.NEXT_PUBLIC_API_URL ?? ''));
  });

  it('covers every route, the private admin page and the API included', async () => {
    const { source } = await cspRule();
    expect(source).toBe('/(.*)');
  });
});

describe('the compensating control for allowing inline scripts', () => {
  it('allows dangerouslySetInnerHTML in the one audited JSON-LD file only', () => {
    const users = sources.filter((f) => read(f).includes('dangerouslySetInnerHTML'));
    expect(users).toEqual([path.join('src', 'components', 'custom', 'structured-data.tsx')]);
  });
});
