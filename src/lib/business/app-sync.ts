// @polsia:user-owned — release sync: does the site's capability registry agree with the app?
//
// The app is the source of truth. It publishes its own capability manifest (schema 1, see
// docs/release-sync.md); the site keeps a committed snapshot of it in
// app-capabilities.snapshot.json. This module compares the two. It is pure: no file or network
// access, so the same rules run in the unit test (tests/unit/app-sync.test.ts) and, through the
// snapshot, in scripts/check-app-sync.mjs.
//
// Rules, by id (each site capability names the app ids it stands for in `appIds`):
//   error    the release names differ (site registry, What's new, snapshot);
//   error    the site claims more than the app: a higher status than every app id it maps to,
//            or a usable status for an id the app release does not have;
//   error    the site under-claims something the app has verified in production;
//   error    a site capability maps to an app id twice, or names an id that is not well formed;
//   warning  the site is more careful than the app (for example preview where the app says live
//            on tests alone): honest, but worth a look on the next release review;
//   note     an app capability the site does not mention, or a site line the app does not list.

export type SyncStatus = 'live' | 'preview' | 'planned';

export type VerificationState =
  | 'verified-production'
  | 'verified-preview'
  | 'tests-only'
  | 'partial'
  | 'unverified';

export interface AppCapability {
  id: string;
  area: string;
  name: string;
  status: SyncStatus;
  verification: { state: VerificationState; lastVerified: string | null };
  since: string | null;
}

export interface AppManifest {
  schema: number;
  release: { name: string; date: string };
  capabilities: readonly AppCapability[];
}

export interface SiteCapability {
  id: string;
  name: string;
  status: SyncStatus;
  /** The app manifest ids this site line stands for. Absent: a site-only line. */
  appIds?: readonly string[];
}

export interface SyncFinding {
  level: 'error' | 'warning' | 'note';
  id: string;
  message: string;
}

const RANK: Record<SyncStatus, number> = { planned: 0, preview: 1, live: 2 };
const APP_ID = /^[a-z]+\.[a-z0-9-]+$/;

/** "Release 8" → 8; anything else → null. */
export function releaseNumber(name: string | null | undefined): number | null {
  const match = /^Release (\d+)$/.exec(name ?? '');
  return match ? Number(match[1]) : null;
}

/**
 * The manifest as it stands at `release`: capabilities that arrive in a later release are left
 * out. Used to cut a manifest built from the next release's branch down to the live one.
 */
export function manifestAt(manifest: AppManifest, release: string): AppManifest {
  const at = releaseNumber(release);
  if (at === null) throw new Error(`Not a release name: "${release}"`);
  return {
    ...manifest,
    release: { ...manifest.release, name: release },
    capabilities: manifest.capabilities.filter((capability) => {
      const since = releaseNumber(capability.since);
      return since === null || since <= at;
    }),
  };
}

export interface SyncInput {
  manifest: AppManifest;
  site: readonly SiteCapability[];
  /** Every release name the site states (registry check, What's new), with where it is stated. */
  siteReleases: readonly { where: string; name: string }[];
}

/** Every disagreement between the site and the app manifest, errors first. */
export function compareWithApp({ manifest, site, siteReleases }: SyncInput): SyncFinding[] {
  const findings: SyncFinding[] = [];
  const app = new Map(manifest.capabilities.map((capability) => [capability.id, capability]));

  for (const { where, name } of siteReleases) {
    if (name !== manifest.release.name)
      findings.push({
        level: 'error',
        id: where,
        message: `${where} says "${name}", the app manifest says "${manifest.release.name}".`,
      });
  }

  const mapped = new Set<string>();
  for (const line of site) {
    const ids = line.appIds ?? [];
    if (ids.length === 0) {
      findings.push({ level: 'note', id: line.id, message: 'Site-only line: no app id.' });
      continue;
    }
    if (new Set(ids).size !== ids.length)
      findings.push({ level: 'error', id: line.id, message: 'Names the same app id twice.' });
    for (const appId of ids) {
      if (!APP_ID.test(appId))
        findings.push({ level: 'error', id: line.id, message: `"${appId}" is not an app id.` });
      mapped.add(appId);
    }
    const matches = ids.map((appId) => app.get(appId)).filter((c) => c !== undefined);
    if (matches.length === 0) {
      if (line.status !== 'planned')
        findings.push({
          level: 'error',
          id: line.id,
          message: `Shown as ${line.status}, but ${manifest.release.name} has none of ${ids.join(', ')}.`,
        });
      continue;
    }
    const best = Math.max(...matches.map((c) => RANK[c.status]));
    if (RANK[line.status] > best)
      findings.push({
        level: 'error',
        id: line.id,
        message: `Site says ${line.status}; the app says ${matches.map((c) => `${c.id} ${c.status}`).join(', ')}.`,
      });
    for (const match of matches) {
      if (RANK[line.status] >= RANK[match.status]) continue;
      const verifiedLive = match.verification.state === 'verified-production';
      findings.push({
        level: verifiedLive ? 'error' : 'warning',
        id: line.id,
        message: `Site says ${line.status}; the app says ${match.id} ${match.status} (${match.verification.state}).`,
      });
    }
  }

  for (const capability of manifest.capabilities) {
    if (!mapped.has(capability.id))
      findings.push({
        level: 'note',
        id: capability.id,
        message: `In the app (${capability.status}) and not on the site: ${capability.name}.`,
      });
  }

  const order = { error: 0, warning: 1, note: 2 } as const;
  return findings.sort((a, b) => order[a.level] - order[b.level]);
}

/** Only the findings that must stop a change. */
export function errorsIn(findings: readonly SyncFinding[]): SyncFinding[] {
  return findings.filter((finding) => finding.level === 'error');
}
