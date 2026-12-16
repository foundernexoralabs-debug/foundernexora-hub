// Browser check of the static export (Cloudflare Pages build) before any DNS change.
//
//   npm run build:static        (NEXT_PUBLIC_APP_URL=https://renor.app SEO_INDEXABLE=true for
//                                 production URLs in the sitemap and an indexable robots.txt)
//   npm run verify:static       starts scripts/serve-static.mjs on .static-out/ and checks it
//   BASE_URL=http://127.0.0.1:8788 npm run verify:static
//                               checks a server that is already running instead, e.g. Cloudflare's
//                               own `npx wrangler@4.160.0 pages dev .static-out --port 8788`
//
// What it checks, and it fails on the first broken promise in each:
//   1. every route in sitemap.xml answers 200 and renders with no console error, page error,
//      failed request or same-site 4xx/5xx (Chromium, desktop and phone widths);
//   2. every page and asset carries the headers from deploy/cloudflare-pages/_headers, with the
//      exact values, and generated images are typed image/png;
//   3. every rule in _redirects answers with its status and target, and so does Pages' own
//      clean-URL handling (/page.html and /page/ → /page);
//   4. language routes: <html lang> on every page, both in the HTML file and after hydration, and
//      every route with a language prefix and every hreflang alternate answers 200;
//   5. links: every same-site link on every page answers 200 (after redirects), and every link to
//      the Renor app goes to https://app.renor.app over https;
//   6. the Renor Guide answers a question and files a report with no server (offline mode);
//   7. a missing page answers 404 with the site's own page.
// It needs the `playwright` package and a Chromium already on the machine (PLAYWRIGHT_MODULE and
// CHROME_PATH override where to find them); it never downloads a browser.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPagesServer } from '../../scripts/serve-static.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(root, process.env.STATIC_DIR ?? '.static-out');
const APP_ORIGIN = 'https://app.renor.app';
const log = (line) => process.stdout.write(`${line}\n`);
const failures = [];
const stats = {};

function fail(area, message) {
  failures.push(`${area}: ${message}`);
}

/** The expected headers for a path, from the reviewed copy of _headers (the Next config). */
function expectedHeaders(pathname) {
  const text = readFileSync(path.join(root, 'deploy/cloudflare-pages/_headers'), 'utf8');
  const expected = {};
  let applies = false;
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      const pattern = line.trim();
      const regex = new RegExp(
        `^${pattern
          .split('/')
          .map((s) =>
            s === '*'
              ? '.*'
              : s.startsWith(':')
                ? '[^/]+'
                : s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
          )
          .join('/')}$`,
      );
      applies = regex.test(pathname);
      continue;
    }
    if (!applies) continue;
    const trimmed = line.trim();
    const colon = trimmed.indexOf(':');
    expected[trimmed.slice(0, colon).toLowerCase()] = trimmed.slice(colon + 1).trim();
  }
  return expected;
}

function redirectRules() {
  return readFileSync(path.join(root, 'deploy/cloudflare-pages/_redirects'), 'utf8')
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .map((line) => {
      const [source, destination, status] = line.trim().split(/\s+/);
      return { source, destination, status: Number(status) };
    });
}

function sitemapPaths() {
  const xml = readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

/** A language prefix such as /de or /pt-br (two letters, optional region). */
const LANGUAGE_PREFIX = /^\/([a-z]{2}(?:-[a-z]{2})?)(?=\/|$)/;

async function main() {
  let server = null;
  let base = process.env.BASE_URL?.replace(/\/$/, '');
  if (!base) {
    server = createPagesServer(OUT);
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${server.address().port}`;
  }
  log(`Checking ${OUT} at ${base}${server ? ' (scripts/serve-static.mjs)' : ''}`);

  const routes = sitemapPaths();
  stats.sitemapRoutes = routes.length;
  if (routes.length === 0) fail('sitemap', 'no routes in sitemap.xml');

  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  );
  const links = new Map(); // href → first page it was seen on
  const htmlLangs = new Map();
  const alternates = new Set();
  let consoleClean = 0;

  for (const viewport of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.isMobile ?? false,
      hasTouch: viewport.hasTouch ?? false,
    });
    for (const route of routes) {
      const page = await context.newPage();
      const problems = [];
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`);
      });
      page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
      page.on('requestfailed', (request) => {
        const failure = request.failure()?.errorText ?? '';
        // Navigations cancelled by the next goto are not failures of this page.
        if (!failure.includes('ERR_ABORTED')) problems.push(`failed: ${request.url()} ${failure}`);
      });
      page.on('response', (response) => {
        if (response.url().startsWith(base) && response.status() >= 400) {
          problems.push(`${response.status()} ${response.url()}`);
        }
      });
      const response = await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
      if (response?.status() !== 200) fail('routes', `${route} answered ${response?.status()}`);
      if (viewport.name === 'desktop') {
        const headers = response?.headers() ?? {};
        for (const [name, value] of Object.entries(expectedHeaders(route))) {
          if (headers[name] !== value) {
            fail('headers', `${route} ${name}: got ${JSON.stringify(headers[name])}`);
          }
        }
        const info = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.href),
          alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map(
            (l) => l.href,
          ),
        }));
        htmlLangs.set(route, info.lang);
        for (const href of info.hrefs) if (!links.has(href)) links.set(href, route);
        for (const href of info.alternates) alternates.add(href);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (overflow > 1) fail('layout', `${route} scrolls sideways by ${overflow}px`);
      } else {
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (overflow > 1) fail('layout', `${route} (phone) scrolls sideways by ${overflow}px`);
      }
      if (problems.length > 0)
        fail('console', `${route} (${viewport.name}): ${problems.join(' | ')}`);
      else consoleClean += 1;
      await page.close();
    }
    await context.close();
  }
  stats.pageViewsClean = `${consoleClean}/${routes.length * 2}`;

  // 2. Assets and generated images carry the headers too.
  const index = await (await fetch(`${base}/`)).text();
  const asset = /\/_next\/static\/[^"']+\.js/.exec(index)?.[0];
  for (const target of [asset, '/opengraph-image', '/sitemap.xml', '/robots.txt'].filter(Boolean)) {
    const response = await fetch(`${base}${target}`);
    if (response.status !== 200) fail('assets', `${target} answered ${response.status}`);
    for (const [name, value] of Object.entries(expectedHeaders(target))) {
      if (response.headers.get(name) !== value) {
        fail('headers', `${target} ${name}: got ${JSON.stringify(response.headers.get(name))}`);
      }
    }
  }
  const og = await fetch(`${base}/opengraph-image`);
  if (og.headers.get('content-type') !== 'image/png') {
    fail('headers', `/opengraph-image is typed ${og.headers.get('content-type')}`);
  }

  // 3. Redirects: the reviewed rules, then Pages' clean URLs.
  const rules = redirectRules();
  stats.redirects = rules.length;
  for (const rule of rules) {
    const sample = rule.source.replace(':slug', 'sample-slug').replace('*', 'a/b');
    const expected = rule.destination.replace(':slug', 'sample-slug').replace(':splat', 'a/b');
    const response = await fetch(`${base}${sample}`, { redirect: 'manual' });
    const location = new URL(response.headers.get('location') ?? '', base).href;
    if (response.status !== rule.status || location !== new URL(expected, base).href) {
      fail('redirects', `${sample}: ${response.status} → ${location}`);
    }
  }
  for (const [from, to] of [
    ['/company.html', '/company'],
    ['/company/', '/company'],
  ]) {
    const response = await fetch(`${base}${from}`, { redirect: 'manual' });
    const location = new URL(response.headers.get('location') ?? '', base).pathname;
    if (response.status !== 308 || location !== to) {
      fail('clean URLs', `${from}: ${response.status} → ${location}`);
    }
  }

  // 4. Languages.
  const languageRoutes = routes.filter((route) => LANGUAGE_PREFIX.test(route));
  stats.languageRoutes = languageRoutes.length;
  for (const [route, lang] of htmlLangs) {
    const prefix = LANGUAGE_PREFIX.exec(route)?.[1];
    if (!lang) fail('languages', `${route} has no <html lang>`);
    else if (prefix && lang.toLowerCase().split('-')[0] !== prefix.split('-')[0]) {
      fail('languages', `${route} says lang="${lang}"`);
    } else if (!prefix && lang !== 'en') fail('languages', `${route} says lang="${lang}"`);
  }
  // The first byte of HTML must already say the language: crawlers and screen readers read
  // it before any script runs (the browser check above sees the page after hydration).
  for (const route of routes) {
    const html = await (await fetch(`${base}${route}`)).text();
    const lang = /<html[^>]*\blang="([^"]*)"/.exec(html)?.[1] ?? '';
    const prefix = LANGUAGE_PREFIX.exec(route)?.[1];
    const want = prefix ?? 'en';
    if (lang.toLowerCase().split('-')[0] !== want.split('-')[0]) {
      fail('languages', `${route}: the HTML file says lang="${lang}"`);
    }
  }
  stats.hreflangAlternates = alternates.size;
  for (const href of alternates) {
    const response = await fetch(new URL(new URL(href).pathname, base));
    if (response.status !== 200) fail('languages', `alternate ${href} answered ${response.status}`);
  }

  // 5. Links.
  let internal = 0;
  const appLinks = new Set();
  const offSite = new Set();
  for (const [href, from] of links) {
    const url = new URL(href);
    if (url.origin === base) {
      internal += 1;
      if (url.hash && url.pathname === new URL(from, base).pathname) continue;
      const response = await fetch(`${base}${url.pathname}${url.search}`);
      if (response.status !== 200)
        fail('links', `${from} → ${url.pathname} answered ${response.status}`);
    } else if (url.hostname === 'app.renor.app') {
      appLinks.add(href);
      if (url.origin !== APP_ORIGIN) fail('app links', `${from} → ${href}`);
    } else if (url.protocol.startsWith('http')) offSite.add(url.origin);
  }
  stats.internalLinks = internal;
  stats.appLinks = appLinks.size;
  stats.otherOrigins = [...offSite].sort().join(', ') || 'none';
  if (appLinks.size === 0) fail('app links', 'no link to https://app.renor.app on any page');
  // Not a failure of this build, but it is down whenever that Vercel team is: say so.
  const onVercel = [...offSite].filter((origin) => /vercel\.app$/.test(new URL(origin).hostname));
  stats.warningVercelLinks = onVercel.join(', ') || 'none';

  // 6. The Guide, with no server behind it.
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const apiCalls = [];
    const problems = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/api/')) apiCalls.push(request.url());
    });
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    await page.goto(`${base}/#ask-renor`, { waitUntil: 'networkidle' });
    const box = page.getByPlaceholder('Ask about Renor…');
    await box.waitFor({ timeout: 10000 });
    await box.fill('How much does Pro cost?');
    await page.getByRole('button', { name: 'Send question' }).click();
    const answer = page.getByRole('link', { name: 'Plans' }).last();
    await answer.waitFor({ timeout: 10000 }).catch(() => fail('guide', 'no answer with a source'));
    await page.goto(`${base}/#report-a-problem`, { waitUntil: 'networkidle' });
    await page.locator('textarea[name="description"]').waitFor({ timeout: 10000 });
    await page
      .locator('textarea[name="description"]')
      .fill('The plans page does not scroll on my phone');
    await page.getByRole('button', { name: /send/i }).last().click();
    const reference = page.getByText(/RNR-[0-9A-HJKMNP-TV-Z]{8}/).first();
    await reference.waitFor({ timeout: 10000 }).catch(() => fail('guide', 'no report reference'));
    const mailto = await page.locator('a[href^="mailto:"]').count();
    if (mailto === 0) fail('guide', 'the report did not offer the email link');
    if (apiCalls.length > 0) fail('guide', `called the missing API: ${apiCalls.join(', ')}`);
    if (problems.length > 0) fail('guide', `console: ${problems.join(' | ')}`);
    stats.guide = 'answered with a source; report gave a reference and an email link; 0 API calls';
    await context.close();
  }

  // 7. A missing page.
  {
    const response = await fetch(`${base}/no-such-page-here`);
    const body = await response.text();
    if (response.status !== 404 || !/<html/i.test(body)) {
      fail('404', `missing page answered ${response.status}`);
    }
  }

  await browser.close();
  server?.close();

  for (const [name, value] of Object.entries(stats)) log(`  ${name}: ${value}`);
  if (failures.length > 0) {
    log(`\nFAILED (${failures.length})`);
    for (const failure of failures) log(`  - ${failure}`);
    process.exit(1);
  }
  log('\nAll static-site checks passed.');
}

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error}\n`);
  process.exit(1);
});
