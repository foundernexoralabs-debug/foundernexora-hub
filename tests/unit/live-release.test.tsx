// @polsia:user-owned — the release the site calls "live" comes from production, or from nowhere.
//
// 15 December 2026: renor.app said "Release 8" 28 times while app.renor.app was on Release 10.
// These tests hold the fix (src/lib/business/live-release.ts, docs/release-sync.md):
//   - a stale committed snapshot can never be shown as the current release;
//   - when production cannot be read, the pages name no release at all;
//   - the capability list and its statuses render from production's own data;
//   - production is read through the cache, at most hourly (ISR), never per visit.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import snapshotJson from '../../src/lib/business/app-capabilities.snapshot.json';
import {
  capWithProduction,
  currentReleaseName,
  LIVE_RELEASE_REVALIDATE,
  NOT_ANNOUNCED,
  parseManifest,
  readLiveRelease,
  unlistedAppCapabilities,
} from '../../src/lib/business/live-release';
import { whatsNewEntries } from '../../src/lib/business/releases';
import {
  fakeAppFetch,
  productionFiles,
  renderPageModule,
  stubAppDown,
  stubLiveApp,
} from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/product-tour.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

afterEach(() => {
  vi.unstubAllGlobals();
});

const root = path.resolve(__dirname, '../..');
const snapshot = snapshotJson as unknown as { release: { name: string } };
const SNAPSHOT_RELEASE = snapshot.release.name;

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const PAGES = {
  home: '../../src/app/(setup)/page',
  capabilities: '../../src/app/(custom)/renor/capabilities/page',
  whatsNew: '../../src/app/(custom)/renor/whats-new/page',
} as const;

async function render(key: keyof typeof PAGES): Promise<string> {
  const mod = await import(/* @vite-ignore */ PAGES[key]);
  return renderPageModule(mod);
}

/** Production one release ahead of the snapshot, with one capability the site has never seen. */
function aheadOfSnapshot() {
  const files = productionFiles();
  const manifest = structuredClone(files['/capabilities.json']) as {
    release: { name: string; date: string };
    capabilities: Record<string, unknown>[];
  };
  manifest.release = { name: 'Release 99', date: '2026-12-20' };
  manifest.capabilities.push({
    id: 'workspace.test-arrival',
    area: 'workspace',
    name: 'A capability that arrived in production after the site was last edited',
    status: 'preview',
    verification: { state: 'tests-only', lastVerified: null, evidence: [] },
    limits: ['Its limit, in the app’s words.'],
    since: 'Release 99',
  });
  // Production lowers one capability the site shows as live.
  const lowered = manifest.capabilities.find((c) => c.id === 'chat.conversation');
  if (lowered) lowered.status = 'preview';
  return productionFiles({
    manifest,
    version: {
      id: 'f'.repeat(40),
      release: 'Release 99',
      date: '2026-12-20',
      notes: ['The first note of a release the site has never listed.'],
    },
  });
}

describe('reading production', () => {
  it('names the release production serves, with its notes and commit', async () => {
    const live = await readLiveRelease({ fetchImpl: fakeAppFetch(productionFiles()) });
    expect(live.state).toBe('live');
    if (live.state !== 'live') return;
    expect(live.name).toBe(SNAPSHOT_RELEASE);
    expect(live.notes.length).toBeGreaterThan(0);
    expect(live.appVersion).toMatch(/^[0-9a-f]{40}$/);
    expect(live.manifest?.capabilities.length).toBeGreaterThan(10);
  });

  it('reads through the cache, at most every six hours, with a time limit (never once per visit)', async () => {
    const fetchImpl = fakeAppFetch(productionFiles());
    await readLiveRelease({ fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    for (const [, init] of fetchImpl.mock.calls as unknown as [
      string,
      RequestInit & { next?: { revalidate?: number } },
    ][]) {
      expect(init.next?.revalidate).toBe(21600);
      expect(init.signal).toBeInstanceOf(AbortSignal);
    }
    // Six hours, not one: each regeneration is a function run on the free team's Fluid CPU
    // (16 December 2026). Never lower it to buy freshness; redeploy the site instead.
    expect(LIVE_RELEASE_REVALIDATE).toBe(21600);
  });

  it('a paused deployment (503) gives the honest fallback: no release name at all', async () => {
    const live = await readLiveRelease({ fetchImpl: fakeAppFetch(null, 503) });
    expect(live.state).toBe('unavailable');
    expect(currentReleaseName(live)).toBeNull();
    if (live.state === 'unavailable') expect(live.reason).toMatch(/503/);
  });

  it('a timeout gives the honest fallback', async () => {
    const hang = vi.fn(
      (_url: string, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () => reject(new Error('timed out'))),
        ),
    );
    const live = await readLiveRelease({ fetchImpl: hang, timeoutMs: 30 });
    expect(currentReleaseName(live)).toBeNull();
  });

  it('a body that is not what the app serves gives the honest fallback', async () => {
    const live = await readLiveRelease({
      fetchImpl: fakeAppFetch({
        '/capabilities.json': { schema: 2, release: 'soon' },
        '/version.json': { hello: 'world' },
      }),
    });
    expect(currentReleaseName(live)).toBeNull();
  });

  it('falls back to /version.json for the name when the manifest is missing', async () => {
    const files = productionFiles();
    delete files['/capabilities.json'];
    const live = await readLiveRelease({ fetchImpl: fakeAppFetch(files) });
    expect(currentReleaseName(live)).toBe(SNAPSHOT_RELEASE);
    expect(live.state === 'live' && live.manifest).toBeNull();
  });
});

describe('a stale snapshot is never shown as current', () => {
  it('production ahead of the snapshot: every page names production’s release', async () => {
    stubLiveApp(aheadOfSnapshot());
    const home = await render('home');
    expect(home).toContain('data-release="Release 99"');
    expect(home).toContain('href="/renor/whats-new#release-99"');
    const whatsNew = textOf(await render('whatsNew'));
    expect(whatsNew).toContain('Release 99 is live now, since 20 December 2026.');
    expect(whatsNew).toContain('The first note of a release the site has never listed.');
    expect(whatsNew).not.toContain(`${SNAPSHOT_RELEASE} is live now`);
    const capabilities = textOf(await render('capabilities'));
    expect(capabilities).toContain('live on Release 99');
    expect(capabilities).not.toContain(`live on ${SNAPSHOT_RELEASE}`);
  });

  it('production unreadable: no page names any release as current', async () => {
    stubAppDown();
    const home = await render('home');
    expect(home).not.toContain('data-release=');
    expect(textOf(home)).toContain('What’s new in Renor');
    expect(textOf(home)).not.toMatch(/Release \d+ is live/);

    const whatsNewHtml = await render('whatsNew');
    expect(textOf(whatsNewHtml)).not.toMatch(/is live now/);
    expect(whatsNewHtml).not.toContain('Live now');
    // The record of what shipped is still there: it is history, not a claim about today.
    expect(textOf(whatsNewHtml)).toContain(SNAPSHOT_RELEASE);

    const capabilities = await render('capabilities');
    expect(capabilities).toContain('data-release-source="unavailable"');
    expect(textOf(capabilities)).toContain('no release is named');
    expect(textOf(capabilities)).not.toMatch(/live on Release \d+/);
    expect(textOf(capabilities)).not.toMatch(/Also in Release \d+/);
  });

  it('What’s new marks only the release production names', () => {
    const live = {
      state: 'live',
      name: 'Release 99',
      date: '2026-12-20',
      notes: ['A note.'],
      appVersion: null,
      builtAt: null,
      manifest: null,
      readAt: new Date().toISOString(),
    } as const;
    const { entries, liveId } = whatsNewEntries(live);
    expect(entries[0]?.title).toBe('Release 99');
    expect(liveId).toBe('release-99');
    expect(whatsNewEntries({ state: 'unavailable', reason: 'down' }).liveId).toBeNull();
  });

  it('no page types a release name as the current one', () => {
    for (const file of [
      'src/app/(setup)/page.tsx',
      'src/app/(custom)/renor/whats-new/page.tsx',
      'src/app/(custom)/renor/capabilities/page.tsx',
      'src/lib/business/workspace-story.ts',
    ]) {
      const source = readFileSync(path.join(root, file), 'utf-8');
      expect(source, file).not.toMatch(/['"`][^'"`\n]*Release \d+[^'"`\n]*['"`]/);
      expect(source, file).not.toMatch(/LATEST_RELEASE/);
    }
  });
});

describe('capabilities render from production’s data', () => {
  it('caps each status at what production says now', () => {
    const lines = [
      { id: 'a', status: 'live' as const, appIds: ['chat.conversation'] },
      { id: 'b', status: 'preview' as const, appIds: ['gone.from-the-app'] },
      { id: 'c', status: 'live' as const },
    ];
    const manifest = parseManifest({
      schema: 1,
      release: { name: 'Release 99', date: '' },
      capabilities: [
        {
          id: 'chat.conversation',
          area: 'chat',
          name: 'Chat',
          status: 'preview',
          verification: { state: 'tests-only', lastVerified: null },
          since: null,
        },
      ],
    });
    const capped = capWithProduction(lines, manifest);
    expect(capped.map((line) => line.status)).toEqual(['preview', 'planned', 'live']);
    expect(capWithProduction(lines, null)).toEqual(lines);
  });

  it('a capability new in production appears on /renor/capabilities in the app’s own words', async () => {
    stubLiveApp(aheadOfSnapshot());
    const html = await render('capabilities');
    expect(html).toContain('data-app-id="workspace.test-arrival"');
    const text = textOf(html);
    expect(text).toContain('Also in Release 99');
    expect(text).toContain(
      'A capability that arrived in production after the site was last edited',
    );
    expect(text).toContain('Its limit, in the app’s words.');
  });

  it('a status production lowers shows lowered before anyone edits the site', async () => {
    stubLiveApp(aheadOfSnapshot());
    const { CAPABILITIES } = await import('../../src/lib/business/capabilities');
    const line = CAPABILITIES.find((c) => c.appIds?.includes('chat.conversation'));
    expect(line?.status).toBe('live');
    const html = await render('capabilities');
    const start = html.indexOf(`>${line?.name}<`);
    const row = html.slice(start, html.indexOf('</li>', start));
    expect(row).toContain('data-tone="preview"');
  });

  it('never announces what the site holds back on purpose', () => {
    const manifest = parseManifest(snapshotJson);
    const ids = unlistedAppCapabilities(manifest, []).map((c) => c.id);
    for (const id of Object.keys(NOT_ANNOUNCED)) expect(ids).not.toContain(id);
  });
});

describe('What’s new shows where “Live now” comes from', () => {
  it('the live release carries a receipt: production’s /version.json, its build and build date', async () => {
    stubLiveApp(productionFiles());
    const html = await render('whatsNew');
    const text = textOf(html);
    expect(html).toContain('data-live-receipt');
    const files = productionFiles();
    const version = files['/version.json'] as { id: string };
    expect(text).toContain(`build ${version.id.slice(0, 7)}`);
    expect(text).toMatch(/read from its \/version\.json on \d{1,2} \w+ \d{4}/);
    // Production names a date only when its release has one (Release 11 is served undated); never an invented one.
    const served = (files['/version.json'] as { date?: string }).date;
    expect(text).toMatch(
      served
        ? new RegExp(`${SNAPSHOT_RELEASE} is live now, since \\d{1,2} \\w+ \\d{4}\\.`)
        : new RegExp(`${SNAPSHOT_RELEASE} is live now\\.`),
    );
  });

  it('beside the hero, what is on the app now: the release, its build and its proof count', async () => {
    stubLiveApp(productionFiles());
    const html = await render('whatsNew');
    expect(html).toContain(`data-on-app="${SNAPSHOT_RELEASE}"`);
    expect(textOf(html)).toMatch(/Capabilities \d+, \d+ through a real run/);
  });

  it('with production unreadable there is no receipt and no release called live', async () => {
    stubAppDown();
    const html = await render('whatsNew');
    expect(html).not.toContain('data-live-receipt');
    expect(html).toContain('data-on-app="unavailable"');
    expect(textOf(html)).not.toMatch(/is live now/);
  });
});

describe('pages are cached and refreshed (ISR), never rendered per visit for this', () => {
  it.each(Object.values(PAGES))(
    '%s exports revalidate = 21600 and is not force-dynamic',
    (page) => {
      const source = readFileSync(path.resolve(__dirname, `${page}.tsx`), 'utf-8');
      expect(source).toMatch(/export const revalidate = 21600;/);
      expect(source).toMatch(/export const dynamic = 'force-static';/);
      expect(source).not.toMatch(/force-dynamic/);
    },
  );
});
