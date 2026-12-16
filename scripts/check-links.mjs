#!/usr/bin/env node
// @polsia:user-owned — link health: every internal link and every link into the Renor app must
// answer 2xx or 3xx. The founder's rule (15 December 2026): "the links should be always working
// ... none of the links should break down."
//
//   node scripts/check-links.mjs                              crawls http://localhost:3000
//   node scripts/check-links.mjs --base https://renor.app     crawls production
//   LINK_BASE=http://127.0.0.1:3100 node scripts/check-links.mjs
//   --app <origin> (LINK_APP_ORIGIN)  the app's address, for tests; --skip-app  site links only
//
// What it does:
//   1. Starts at `/` and at every page in `/sitemap.xml`, and follows every internal `<a href>` it
//      finds, page by page, until it has seen the whole site. Links to the production address
//      (https://renor.app/…) count as internal and are checked against the base.
//   2. Checks every link into the Renor app (https://app.renor.app/…) once each, without crawling
//      it.
//   3. Checks that an internal link's #fragment names an element on the page it points to.
//   4. Exits 1 when anything failed, listing each failure with the pages that link to it.
// Other external links (social channels, the shop) are counted, not checked: their owners decide
// what they answer, and a crawler would be rate-limited there.
//
// Runs in CI after the build against `next start` (.github/workflows/ci.yml) and daily against
// production (.github/workflows/link-health.yml). Tests: tests/unit/link-health.test.ts.
import { pathToFileURL } from 'node:url';

const print = (line = '') => process.stdout.write(`${line}\n`);

export const DEFAULTS = Object.freeze({
  base: 'http://localhost:3000',
  siteOrigins: ['https://renor.app', 'https://www.renor.app'],
  appOrigin: 'https://app.renor.app',
  timeoutMs: 15_000,
  concurrency: 6,
  maxPages: 500,
});

const SKIP_SCHEME = /^(mailto:|tel:|javascript:|data:|blob:|sms:)/i;

/** Every `<a href>` in a page, resolved against the page's URL. */
export function extractLinks(html, pageUrl) {
  const links = [];
  for (const match of html.matchAll(/<a\b[^>]*?\shref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const raw = (match[2] ?? match[3] ?? match[4] ?? '').replaceAll('&amp;', '&').trim();
    if (!raw || SKIP_SCHEME.test(raw)) continue;
    try {
      links.push(new URL(raw, pageUrl).href);
    } catch {
      links.push(`invalid:${raw}`);
    }
  }
  return links;
}

/** Every id (and legacy `name` anchor) on a page: what a #fragment may point at. */
export function extractIds(html) {
  const ids = new Set();
  for (const match of html.matchAll(/\s(?:id|name)\s*=\s*("([^"]*)"|'([^']*)')/gi))
    ids.add(match[2] ?? match[3]);
  return ids;
}

/** The `<loc>` addresses in a sitemap. */
export function sitemapLocations(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) => match[1]);
}

/** Runs `worker` over `items`, `limit` at a time. */
async function pool(items, limit, worker) {
  const queue = [...items];
  const runners = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) await worker(queue.shift());
  });
  await Promise.all(runners);
}

/**
 * Crawls the site at `base`. Returns `{ pages, appLinks, external, failures }`; a failure is
 * `{ url, problem, from: [pages that link to it] }`.
 */
export async function checkLinks({
  base = DEFAULTS.base,
  siteOrigins = DEFAULTS.siteOrigins,
  appOrigin = DEFAULTS.appOrigin,
  checkApp = true,
  fetchImpl = fetch,
  timeoutMs = DEFAULTS.timeoutMs,
  concurrency = DEFAULTS.concurrency,
  maxPages = DEFAULTS.maxPages,
} = {}) {
  const origin = new URL(base).origin;
  const aliases = new Set([origin, ...siteOrigins.map((o) => new URL(o).origin)]);
  const app = new URL(appOrigin).origin;

  /** Where each URL (without fragment) was linked from. */
  const linkedFrom = new Map();
  /** Fragments asked of each internal page. */
  const fragments = new Map();
  const pageIds = new Map();
  const results = new Map();
  const external = new Set();
  const appLinks = new Set();

  const note = (map, key, value) => {
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(value);
  };

  /** Maps a production-address link onto the base being checked. */
  const toBase = (url) => {
    const parsed = new URL(url);
    if (aliases.has(parsed.origin)) return `${origin}${parsed.pathname}${parsed.search}`;
    return null;
  };

  async function request(url, { method = 'GET' } = {}) {
    let lastError = '';
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetchImpl(url, {
          method,
          redirect: 'manual',
          headers: { 'user-agent': 'renor-link-health/1.0', accept: 'text/html,*/*' },
          signal: AbortSignal.timeout(timeoutMs),
        });
        // A server error or a timeout gets one more try; a clear answer is final.
        if (response.status >= 500 && attempt === 0) {
          await response.body?.cancel?.();
          continue;
        }
        return { response };
      } catch (error) {
        lastError = error instanceof Error ? error.message : String(error);
      }
    }
    return { error: lastError || 'no answer' };
  }

  const okStatus = (status) => status >= 200 && status < 400;

  async function visitInternal(url) {
    if (results.has(url)) return [];
    results.set(url, 'pending');
    const { response, error } = await request(url);
    if (!response) {
      results.set(url, `no answer (${error})`);
      return [];
    }
    if (!okStatus(response.status)) {
      results.set(url, `HTTP ${response.status}`);
      await response.body?.cancel?.();
      return [];
    }
    results.set(url, 'ok');
    // Follow an internal redirect to the page it lands on.
    if (response.status >= 300) {
      const location = response.headers.get('location');
      await response.body?.cancel?.();
      if (!location) return [];
      const next = new URL(location, url).href;
      const internal = toBase(next);
      if (internal) {
        note(linkedFrom, internal, `${url} (redirect)`);
        return [internal];
      }
      if (new URL(next).origin === app) appLinks.add(next);
      return [];
    }
    const type = response.headers.get('content-type') || '';
    if (!type.includes('text/html')) {
      await response.body?.cancel?.();
      return [];
    }
    const html = await response.text();
    pageIds.set(url, extractIds(html));
    const found = [];
    for (const link of extractLinks(html, url)) {
      if (link.startsWith('invalid:')) {
        note(linkedFrom, link, url);
        results.set(link, 'not a valid address');
        continue;
      }
      const parsed = new URL(link);
      if (parsed.origin === app) {
        const bare = `${parsed.origin}${parsed.pathname}${parsed.search}`;
        appLinks.add(bare);
        note(linkedFrom, bare, url);
        continue;
      }
      const internal = toBase(link);
      if (!internal) {
        if (/^https?:$/.test(parsed.protocol)) external.add(link);
        continue;
      }
      note(linkedFrom, internal, url);
      if (parsed.hash.length > 1)
        note(fragments, internal, decodeURIComponent(parsed.hash.slice(1)));
      found.push(internal);
    }
    return found;
  }

  // 1. Crawl the site from / and the sitemap.
  const starts = new Set([`${origin}/`]);
  const sitemap = await request(`${origin}/sitemap.xml`);
  if (sitemap.response?.ok) {
    for (const loc of sitemapLocations(await sitemap.response.text())) {
      const internal = toBase(loc);
      if (internal) {
        starts.add(internal);
        note(linkedFrom, internal, `${origin}/sitemap.xml`);
      }
    }
  }
  let frontier = [...starts];
  while (frontier.length && results.size < maxPages) {
    const next = new Set();
    await pool(frontier, concurrency, async (url) => {
      for (const link of await visitInternal(url)) if (!results.has(link)) next.add(link);
    });
    frontier = [...next];
  }

  // 2. Every link into the app, once each.
  if (checkApp)
    await pool([...appLinks], concurrency, async (url) => {
      const { response, error } = await request(url);
      if (!response) results.set(url, `no answer (${error})`);
      else {
        results.set(url, okStatus(response.status) ? 'ok' : `HTTP ${response.status}`);
        await response.body?.cancel?.();
      }
    });

  // 3. Fragments must name something on their page.
  const failures = [];
  for (const [url, wanted] of fragments) {
    const ids = pageIds.get(url);
    if (!ids) continue; // the page itself failed or is not HTML: reported below
    for (const id of wanted)
      if (!ids.has(id))
        failures.push({
          url: `${url}#${id}`,
          problem: 'no element with this id',
          from: [...(linkedFrom.get(url) ?? [])],
        });
  }
  for (const [url, result] of results)
    if (result !== 'ok' && result !== 'pending')
      failures.push({ url, problem: result, from: [...(linkedFrom.get(url) ?? [])] });

  return {
    pages: [...pageIds.keys()],
    appLinks: [...appLinks],
    external: [...external],
    failures,
  };
}

/** Command-line options. */
export function optionsFrom(argv = [], env = {}) {
  const value = (flag) => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  return {
    base: value('--base') || env.LINK_BASE || DEFAULTS.base,
    appOrigin: value('--app') || env.LINK_APP_ORIGIN || DEFAULTS.appOrigin,
    checkApp: !argv.includes('--skip-app'),
  };
}

async function main() {
  const options = optionsFrom(process.argv.slice(2), process.env);
  print(`Link health: ${options.base}${options.checkApp ? ` and ${options.appOrigin}` : ''}.`);
  const report = await checkLinks(options);
  const appLine = options.checkApp
    ? `${report.appLinks.length} app links checked`
    : `${report.appLinks.length} app links found, not checked (--skip-app)`;
  print(
    `  ${report.pages.length} pages crawled, ${appLine}, ${report.external.length} other external links not checked.`,
  );
  if (report.pages.length === 0) {
    print('  FAIL: no page could be read. Is the site running at the base address?');
    return 1;
  }
  if (report.failures.length === 0) {
    print('  Every link answered.');
    return 0;
  }
  for (const failure of report.failures) {
    print(`  BROKEN ${failure.url}: ${failure.problem}`);
    for (const page of failure.from.slice(0, 5)) print(`         linked from ${page}`);
  }
  print(`  FAIL: ${report.failures.length} broken link(s).`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      print(`Link health could not run: ${error instanceof Error ? error.message : error}`);
      process.exit(1);
    },
  );
}
