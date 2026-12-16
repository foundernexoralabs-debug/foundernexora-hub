// @vitest-environment node
// @polsia:user-owned — link health (scripts/check-links.mjs): every internal link and every link
// into the app answers 2xx or 3xx, or the check fails. Runs here against two small local servers,
// a site and an app, so it needs no network.
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  checkLinks,
  extractIds,
  extractLinks,
  optionsFrom,
  sitemapLocations,
} from '../../scripts/check-links.mjs';

const script = path.resolve(__dirname, '../../scripts/check-links.mjs');

type Route = { status: number; body?: string; location?: string; type?: string };

/** A server that answers from `routes()`, read on every request so a test can change it. */
async function serve(
  routes: () => Record<string, Route>,
): Promise<{ server: Server; origin: string }> {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://x');
    const route = routes()[url.pathname + url.search] ?? routes()[url.pathname];
    if (!route) {
      response.writeHead(404, { 'content-type': 'text/html' }).end('<!doctype html><h1>404</h1>');
      return;
    }
    const headers: Record<string, string> = { 'content-type': route.type ?? 'text/html' };
    if (route.location) headers.location = route.location;
    response.writeHead(route.status, headers).end(route.body ?? '');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
}

describe('reading a page', () => {
  it('finds every link, resolves it, and skips mail and phone links', () => {
    const html = `<a href="/a">A</a><a class="x" href='b?x=1&amp;y=2#top'>B</a>
      <a href="mailto:x@example.com">mail</a><a href="tel:1">tel</a><a href="https://app.renor.app/chat">app</a>`;
    expect(extractLinks(html, 'https://renor.app/dir/page')).toEqual([
      'https://renor.app/a',
      'https://renor.app/dir/b?x=1&y=2#top',
      'https://app.renor.app/chat',
    ]);
  });

  it('finds the ids a #fragment can point at, and the sitemap’s pages', () => {
    expect([...extractIds('<section id="release-10"></section><a name="old">')]).toEqual([
      'release-10',
      'old',
    ]);
    expect(
      sitemapLocations(
        '<urlset><url><loc>https://renor.app/</loc></url><url><loc> https://renor.app/renor </loc></url></urlset>',
      ),
    ).toEqual(['https://renor.app/', 'https://renor.app/renor']);
  });

  it('reads its options from the command line or the environment', () => {
    expect(optionsFrom(['--base', 'http://x:1', '--skip-app'], {})).toMatchObject({
      base: 'http://x:1',
      checkApp: false,
    });
    expect(optionsFrom([], { LINK_BASE: 'http://y:2' }).base).toBe('http://y:2');
  });
});

describe('crawling a site', () => {
  let site: { server: Server; origin: string };
  let app: { server: Server; origin: string };
  let appStatus = 200;
  let siteRoutes: Record<string, Route> = {};

  const healthy = (): Record<string, Route> => ({
    '/': {
      status: 200,
      body: `<a href="/renor">Renor</a><a href="/renor/whats-new#release-10">New</a>
        <a href="https://renor.app/company">Company (absolute)</a><a href="/old">Old</a>
        <a href="APP/">Open Renor</a><a href="APP/chat">Chat</a><a href="https://example.com/">ext</a>`,
    },
    '/renor': { status: 200, body: '<a href="/">Home</a>' },
    '/renor/whats-new': { status: 200, body: '<article id="release-10"></article>' },
    '/company': { status: 200, body: 'About' },
    '/old': { status: 307, location: '/renor' },
    '/sitemap.xml': {
      status: 200,
      type: 'application/xml',
      body: '<urlset><url><loc>https://renor.app/contact</loc></url></urlset>',
    },
    '/contact': { status: 200, body: 'Contact' },
  });

  const withApp = (routes: Record<string, Route>) =>
    Object.fromEntries(
      Object.entries(routes).map(([key, route]) => [
        key,
        { ...route, body: route.body?.replaceAll('APP', app.origin) },
      ]),
    );

  beforeAll(async () => {
    app = await serve(() => ({
      '/': { status: appStatus, body: 'app' },
      '/chat': { status: appStatus, body: 'app' },
    }));
    site = await serve(() => siteRoutes);
  });
  afterAll(async () => {
    await Promise.all(
      [site, app].map(
        ({ server }) => new Promise<void>((resolve) => server.close(() => resolve())),
      ),
    );
  });

  const check = () => checkLinks({ base: site.origin, appOrigin: app.origin, timeoutMs: 3000 });

  it('passes when every page, redirect, fragment and app link answers', async () => {
    appStatus = 200;
    siteRoutes = withApp(healthy());
    const report = await check();
    expect(report.failures).toEqual([]);
    expect(report.pages.map((url) => new URL(url).pathname).sort()).toEqual([
      '/',
      '/company',
      '/contact',
      '/renor',
      '/renor/whats-new',
    ]);
    expect(report.appLinks.sort()).toEqual([`${app.origin}/`, `${app.origin}/chat`]);
    expect(report.external).toEqual(['https://example.com/']);
  });

  it('fails on a broken internal page, naming the page that links to it', async () => {
    appStatus = 200;
    const routes = healthy();
    delete routes['/company'];
    siteRoutes = withApp(routes);
    const { failures } = await check();
    expect(failures).toEqual([
      { url: `${site.origin}/company`, problem: 'HTTP 404', from: [`${site.origin}/`] },
    ]);
  });

  it('fails on a #fragment that names nothing on its page', async () => {
    appStatus = 200;
    const routes = healthy();
    routes['/renor/whats-new'] = { status: 200, body: '<article id="release-9"></article>' };
    siteRoutes = withApp(routes);
    const { failures } = await check();
    expect(failures.map((f) => f.url)).toEqual([`${site.origin}/renor/whats-new#release-10`]);
  });

  it('fails when the app is paused (503), for every app link', async () => {
    appStatus = 503;
    siteRoutes = withApp(healthy());
    const { failures } = await check();
    expect(failures.map((f) => [f.url, f.problem]).sort()).toEqual([
      [`${app.origin}/`, 'HTTP 503'],
      [`${app.origin}/chat`, 'HTTP 503'],
    ]);
  });

  it('as a command: exit 0 when healthy, exit 1 with each broken link listed', async () => {
    const run = () =>
      new Promise<{ code: number; out: string }>((resolve) => {
        execFile(
          process.execPath,
          [script, '--base', site.origin, '--app', app.origin],
          { encoding: 'utf8' },
          (error, stdout) =>
            resolve({
              code: error ? Number((error as { code?: number }).code ?? 1) : 0,
              out: stdout,
            }),
        );
      });
    appStatus = 200;
    siteRoutes = withApp(healthy());
    const ok = await run();
    expect(ok.code).toBe(0);
    expect(ok.out).toMatch(/Every link answered/);

    // With --skip-app the app's links are found but not asked, and the report must say so.
    appStatus = 503;
    const siteOnly = await new Promise<{ code: number; out: string }>((resolve) => {
      execFile(
        process.execPath,
        [script, '--base', site.origin, '--app', app.origin, '--skip-app'],
        { encoding: 'utf8' },
        (error, stdout) =>
          resolve({
            code: error ? Number((error as { code?: number }).code ?? 1) : 0,
            out: stdout,
          }),
      );
    });
    expect(siteOnly.code).toBe(0);
    expect(siteOnly.out).toMatch(/2 app links found, not checked \(--skip-app\)/);
    expect(siteOnly.out).not.toMatch(/app links checked/);

    const broken = await run();
    expect(broken.code).toBe(1);
    expect(broken.out).toMatch(/BROKEN .*\/chat: HTTP 503/);
    expect(broken.out).toMatch(/FAIL: 2 broken link\(s\)/);
  });
});

describe('where it runs', () => {
  const workflow = (name: string) =>
    readFileSync(path.resolve(__dirname, `../../.github/workflows/${name}`), 'utf8');

  it('a pull request checks the site’s own links only, so it never fails because the app is paused', () => {
    // The app's availability is not something a change to this site can fix: a paused app must
    // not block every pull request. The guard (app-link-guard.tsx) covers visitors meanwhile.
    const step = workflow('ci.yml').split('- name: Link health')[1] ?? '';
    expect(step).toMatch(/npm run check:links -- --base http:\/\/127\.0\.0\.1:3100 --skip-app/);
  });

  it('the daily production run checks every app link too', () => {
    const daily = workflow('link-health.yml');
    expect(daily).toMatch(/node scripts\/check-links\.mjs --base https:\/\/renor\.app/);
    expect(daily).not.toMatch(/--skip-app/);
  });
});
