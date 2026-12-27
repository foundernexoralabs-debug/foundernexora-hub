// @vitest-environment node
// @polsia:user-owned — the site never contradicts the app. Compares the capability registry
// (src/lib/business/capabilities.ts) and What's new with the committed snapshot of the app's own
// capability manifest (src/lib/business/app-capabilities.snapshot.json). Process:
// docs/release-sync.md.
import { describe, expect, it } from 'vitest';
import snapshotJson from '../../src/lib/business/app-capabilities.snapshot.json';
import {
  type AppManifest,
  compareWithApp,
  errorsIn,
  manifestAt,
  releaseNumber,
  type SiteCapability,
} from '../../src/lib/business/app-sync';
import { CAPABILITIES, CAPABILITIES_CHECKED } from '../../src/lib/business/capabilities';
import { RELEASE_9_LIVE } from '../../src/lib/business/release-9';
import { LATEST_RELEASE } from '../../src/lib/business/releases';

const snapshot = snapshotJson as unknown as AppManifest & {
  source: {
    kind: string;
    note?: string;
    appCommit?: string;
    omitted?: string[];
    url?: string;
    appVersion?: string | null;
    fetchedAt?: string;
  };
};

const siteReleases = [
  { where: 'CAPABILITIES_CHECKED.release', name: CAPABILITIES_CHECKED.release },
  { where: 'What’s new (latest release)', name: LATEST_RELEASE.title },
];

describe('the committed snapshot', () => {
  it('follows manifest schema 1 and says where it came from', () => {
    expect(snapshot.schema).toBe(1);
    expect(releaseNumber(snapshot.release.name)).not.toBeNull();
    if (snapshot.source.kind === 'production') {
      // Written by npm run sync:app-snapshot: production's manifest, its address, version and time.
      expect(snapshot.source.url).toBe('https://app.renor.app/capabilities.json');
      expect(snapshot.source.appVersion).toMatch(/^[0-9a-f]{40}$/);
      expect(Number.isNaN(Date.parse(snapshot.source.fetchedAt ?? ''))).toBe(false);
    } else {
      // Until the app serves its manifest: generated from the app's builder and filtered by hand.
      expect(snapshot.source.kind).toMatch(/generated/);
      expect(snapshot.source.note).toMatch(/lane\/r9-capmanifest/);
    }
    const ids = snapshot.capabilities.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const capability of snapshot.capabilities) {
      expect(capability.id).toMatch(/^[a-z]+\.[a-z0-9-]+$/);
      expect(['live', 'preview', 'planned']).toContain(capability.status);
      // Nothing from a later release than the one it names.
      const since = releaseNumber(capability.since);
      if (since !== null)
        expect(since, capability.id).toBeLessThanOrEqual(releaseNumber(snapshot.release.name) ?? 0);
    }
  });

  it('is production’s own manifest now that the app serves one', () => {
    // Since Release 9 the app serves /capabilities.json, so the snapshot is never filtered by hand
    // again: the release gate rejects anything but `kind: 'production'` (check-app-sync.mjs).
    expect(snapshot.source.kind).toBe('production');
    expect(RELEASE_9_LIVE).toBe(true);
  });
});

describe('the site agrees with the app', () => {
  const findings = compareWithApp({ manifest: snapshot, site: CAPABILITIES, siteReleases });

  it('has no contradictions', () => {
    expect(errorsIn(findings)).toEqual([]);
  });

  it('maps every app id it names to a real app capability (or a later release)', () => {
    const known = new Set([
      ...snapshot.capabilities.map((c) => c.id),
      ...(snapshot.source.omitted ?? []),
    ]);
    for (const line of CAPABILITIES)
      for (const appId of line.appIds ?? [])
        expect(known, `${line.id} → ${appId}`).toContain(appId);
  });

  it('covers the app’s headline capabilities by id', () => {
    const mapped = new Set(CAPABILITIES.flatMap((line) => line.appIds ?? []));
    for (const id of [
      'chat.conversation',
      'code.multi-file',
      'continuity.mac-pairing',
      'computer.own-mac',
      'billing.paid-plans',
      'billing.free',
      'agents.parallel',
      'workspace.notes-ai',
    ])
      expect(mapped, id).toContain(id);
  });
});

describe('the comparison catches drift', () => {
  const manifest: AppManifest = {
    schema: 1,
    release: { name: 'Release 8', date: '2026-11-30' },
    capabilities: [
      {
        id: 'chat.conversation',
        area: 'chat',
        name: 'Chat',
        status: 'live',
        verification: { state: 'verified-production', lastVerified: '2026-12-04' },
        since: null,
      },
      {
        id: 'builder.one-click-publish',
        area: 'builder',
        name: 'Publish',
        status: 'planned',
        verification: { state: 'unverified', lastVerified: null },
        since: null,
      },
      {
        id: 'chat.key-card',
        area: 'chat',
        name: 'Key card',
        status: 'preview',
        verification: { state: 'tests-only', lastVerified: null },
        since: 'Release 9',
      },
    ],
  };
  const line = (id: string, status: SiteCapability['status'], appIds: string[]) => ({
    id,
    name: id,
    status,
    appIds,
  });
  const releases = [{ where: 'site', name: 'Release 8' }];

  it('an older or newer release name on the site', () => {
    const errors = errorsIn(
      compareWithApp({ manifest, site: [], siteReleases: [{ where: 'site', name: 'Release 7' }] }),
    );
    expect(errors.map((e) => e.id)).toEqual(['site']);
  });

  it('a planned app capability shown as live or preview', () => {
    for (const status of ['live', 'preview'] as const) {
      const errors = errorsIn(
        compareWithApp({
          manifest,
          site: [line('builder-publish', status, ['builder.one-click-publish'])],
          siteReleases: releases,
        }),
      );
      expect(errors).toHaveLength(1);
    }
  });

  it('a capability from a release that is not live yet', () => {
    const live = manifestAt(manifest, 'Release 8');
    expect(live.capabilities.map((c) => c.id)).not.toContain('chat.key-card');
    const site = [line('models-paste-key', 'preview', ['chat.key-card'])];
    expect(errorsIn(compareWithApp({ manifest: live, site, siteReleases: releases }))).toHaveLength(
      1,
    );
    site[0] = line('models-paste-key', 'planned', ['chat.key-card']);
    expect(errorsIn(compareWithApp({ manifest: live, site, siteReleases: releases }))).toEqual([]);
  });

  it('a production-verified capability under-claimed; a careful preview is only a warning', () => {
    const findings = compareWithApp({
      manifest,
      site: [line('chat-conversations', 'preview', ['chat.conversation'])],
      siteReleases: releases,
    });
    expect(errorsIn(findings)).toHaveLength(1);
    const careful = compareWithApp({
      manifest: {
        ...manifest,
        capabilities: manifest.capabilities.map((c) =>
          c.id === 'chat.conversation'
            ? { ...c, verification: { state: 'tests-only' as const, lastVerified: null } }
            : c,
        ),
      },
      site: [line('chat-conversations', 'preview', ['chat.conversation'])],
      siteReleases: releases,
    });
    expect(errorsIn(careful)).toEqual([]);
    expect(careful.filter((f) => f.level === 'warning')).toHaveLength(1);
  });
});
