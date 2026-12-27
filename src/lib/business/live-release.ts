// @polsia:user-owned — the release live on app.renor.app, read from production itself.
//
// Why: on 15 December 2026 the founder found renor.app naming "Release 8" 28 times while
// production was on Release 10. The site had typed the release into its pages, and nothing told it
// the app had moved on. Now the pages that name the current release ask production:
//
//   https://app.renor.app/capabilities.json  schema 1: release { name, date } and every capability
//                                             with its status (built from the app's
//                                             src/release/capabilities.js)
//   https://app.renor.app/version.json       { id, builtAt, release, date, notes }: the deployed
//                                             commit and the live release's own notes
//
// Both are static files with `access-control-allow-origin: *` (checked 15 December 2026).
//
// How it is cached: the read goes through Next's data cache with `revalidate: 21600`, and the
// pages that use it export the same `revalidate`, so a page is rendered at build time and
// refreshed at most once every six hours (ISR). The app is never asked on every visit.
// Why six hours, not one (16 December 2026): the free Vercel team ran out of Fluid CPU on
// 15 December. A regeneration runs a function; at one hour the three pages could regenerate up to
// 72 times a day, at six hours at most 12. A release ships about once a week, so the site names it
// within six hours of going live, and a redeploy of the site names it at once.
// Since 19 December 2026 /zero-to-proof reads it too (its build log adds production's release when
// the written log lacks it), so four pages: at most 16 regenerations a day, each only when visited.
//
// The honesty rule: if production cannot be read, the result is `unavailable` and the pages show
// NO release number, never the committed snapshot's. A snapshot is what the site was checked
// against, not what is live; showing its name as current is exactly the bug this file fixes
// (tests/unit/live-release.test.ts).
import { z } from 'zod';
import type { AppCapability, AppManifest, SyncStatus } from '@/lib/business/app-sync';
import { RENOR_WEB_PREVIEW_URL } from '@/lib/business/renor-links';

/** An app capability as production lists it, with its plain-words limits. */
export type LiveCapability = AppCapability & { limits: readonly string[] };

/** A manifest as this site reads it. */
export type LiveManifest = Omit<AppManifest, 'capabilities'> & {
  capabilities: readonly LiveCapability[];
};

/** The Renor app's origin (renor-links.ts, the one reviewed address). */
export const APP_ORIGIN = RENOR_WEB_PREVIEW_URL;

/** How often, in seconds, a page re-reads production (six hours). Pages export the same number. */
export const LIVE_RELEASE_REVALIDATE = 21600;

/** Give up on production after this long and render the honest fallback instead. */
export const LIVE_RELEASE_TIMEOUT_MS = 5000;

const STATUS = z.enum(['live', 'preview', 'planned']);
const STATE = z.enum([
  'verified-production',
  'verified-preview',
  'tests-only',
  'partial',
  'unverified',
]);
const RELEASE_NAME = z.string().regex(/^Release \d+$/);
const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** The parts of /capabilities.json this site reads. Unknown fields are allowed and ignored. */
const ManifestSchema = z.object({
  schema: z.literal(1),
  release: z.object({ name: RELEASE_NAME, date: z.union([ISO_DATE, z.literal('')]) }),
  generatedAt: z.string().optional(),
  capabilities: z.array(
    z.object({
      id: z.string().regex(/^[a-z]+\.[a-z0-9-]+$/),
      area: z.string(),
      name: z.string().min(1),
      status: STATUS,
      verification: z.object({ state: STATE, lastVerified: z.string().nullable() }),
      limits: z.array(z.string()).default([]),
      since: z.string().nullable(),
    }),
  ),
});

/** The parts of /version.json this site reads. */
const VersionSchema = z.object({
  id: z.string().min(1),
  builtAt: z.string().optional(),
  release: z.string(),
  date: z.string(),
  notes: z.array(z.string()),
});

export type LiveRelease =
  | {
      state: 'live';
      /** "Release 10". */
      name: string;
      /** ISO date the release went live, or null when production does not say. */
      date: string | null;
      /** The live release's notes in the app's own words; empty when not served. */
      notes: readonly string[];
      /** The deployed app commit, from /version.json. */
      appVersion: string | null;
      /** When that build was made (ISO), from /version.json; null when not served. */
      builtAt: string | null;
      /** Production's capability manifest; null when only /version.json could be read. */
      manifest: LiveManifest | null;
      /** When this site read it (ISO). */
      readAt: string;
    }
  | { state: 'unavailable'; reason: string };

/** The release name a page may print, or null. Only a production read ever gives a name. */
export function currentReleaseName(live: LiveRelease): string | null {
  return live.state === 'live' ? live.name : null;
}

/** "Release 10" → "release-10": the anchor each release has on /renor/whats-new. */
export function releaseAnchor(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}

/** Validates /capabilities.json; null when it is not a schema 1 manifest. */
export function parseManifest(body: unknown): LiveManifest | null {
  const parsed = ManifestSchema.safeParse(body);
  return parsed.success ? (parsed.data as LiveManifest) : null;
}

type FetchLike = (input: string, init?: RequestInit & { next?: unknown }) => Promise<Response>;

/** One JSON file from the app: the parsed body, or a short reason it could not be read. */
async function readJson(
  fetchImpl: FetchLike,
  url: string,
  timeoutMs: number,
): Promise<{ body: unknown } | { error: string }> {
  try {
    const response = await fetchImpl(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: LIVE_RELEASE_REVALIDATE, tags: ['app-release'] },
    });
    if (!response.ok) return { error: `${url} answered ${response.status}` };
    return { body: await response.json() };
  } catch (error) {
    return { error: `${url}: ${error instanceof Error ? error.message : String(error)}` };
  }
}

export interface ReadOptions {
  fetchImpl?: FetchLike;
  origin?: string;
  timeoutMs?: number;
  now?: () => Date;
}

/**
 * Reads the live release from production. Never throws: any failure (paused deployment, timeout,
 * a body that is not what the app serves) gives `unavailable` with the reason.
 */
export async function readLiveRelease({
  fetchImpl = fetch as FetchLike,
  origin = APP_ORIGIN,
  timeoutMs = LIVE_RELEASE_TIMEOUT_MS,
  now = () => new Date(),
}: ReadOptions = {}): Promise<LiveRelease> {
  const base = origin.replace(/\/+$/, '');
  const [manifestRead, versionRead] = await Promise.all([
    readJson(fetchImpl, `${base}/capabilities.json`, timeoutMs),
    readJson(fetchImpl, `${base}/version.json`, timeoutMs),
  ]);
  const manifest = 'body' in manifestRead ? parseManifest(manifestRead.body) : null;
  const versionParsed = 'body' in versionRead ? VersionSchema.safeParse(versionRead.body) : null;
  const version = versionParsed?.success ? versionParsed.data : null;

  // The manifest names the release when it is served; otherwise /version.json does.
  const name = manifest?.release.name ?? (version && RELEASE_NAME.safeParse(version.release).data);
  if (!name) {
    const reasons = [manifestRead, versionRead].map((read) =>
      'error' in read ? read.error : 'not in the format the app serves',
    );
    return { state: 'unavailable', reason: reasons.join('; ') };
  }
  // Notes and the commit belong to this release only if /version.json names the same one (the two
  // files could come from different deploys for a moment).
  const sameRelease = version?.release === name;
  const date = manifest?.release.date || (sameRelease ? version?.date : '') || null;
  return {
    state: 'live',
    name,
    date: date && ISO_DATE.safeParse(date).success ? date : null,
    notes: sameRelease && version ? version.notes : [],
    appVersion: sameRelease && version ? version.id : null,
    builtAt:
      sameRelease && version?.builtAt && !Number.isNaN(Date.parse(version.builtAt))
        ? version.builtAt
        : null,
    manifest,
    readAt: now().toISOString(),
  };
}

/** The live release for a server-rendered page: cached for six hours, then read again. */
export function getLiveRelease(): Promise<LiveRelease> {
  return readLiveRelease();
}

/* ── Capabilities from data ────────────────────────────────────────────────────────────────── */

const RANK: Record<SyncStatus, number> = { planned: 0, preview: 1, live: 2 };
const BY_RANK: readonly SyncStatus[] = ['planned', 'preview', 'live'];

interface SiteLine {
  id: string;
  status: SyncStatus;
  appIds?: readonly string[];
}

/**
 * The site's lines with each status capped at what production says now: a line is never shown
 * higher than the best of the app ids it stands for, and a line whose ids production no longer has
 * shows as planned. Without a production manifest the lines are returned as committed (they agree
 * with the snapshot; tests/unit/app-sync.test.ts). Site-only lines (no app id) are unchanged.
 */
export function capWithProduction<T extends SiteLine>(
  lines: readonly T[],
  manifest: AppManifest | null,
): T[] {
  if (!manifest) return [...lines];
  const app = new Map(manifest.capabilities.map((capability) => [capability.id, capability]));
  return lines.map((line) => {
    const ids = line.appIds ?? [];
    if (ids.length === 0) return line;
    const matches = ids.map((id) => app.get(id)).filter((c): c is AppCapability => Boolean(c));
    const best = matches.length ? Math.max(...matches.map((c) => RANK[c.status])) : 0;
    if (RANK[line.status] <= best) return line;
    return { ...line, status: BY_RANK[best] as SyncStatus };
  });
}

/**
 * App capabilities the site deliberately does not announce yet, with the reason. Keep in step with
 * HELD_BACK in integrations.ts.
 */
export const NOT_ANNOUNCED: Readonly<Record<string, string>> = {
  'youtube.channel-connect':
    'Connecting your own channel needs Google setup that is not finished (integrations.ts).',
};

/**
 * What production lists that no line on the site stands for yet, in the app's own words: how a
 * capability that arrives in a new release shows on the site before anyone edits it.
 */
export function unlistedAppCapabilities(
  manifest: LiveManifest | null,
  lines: readonly SiteLine[],
): LiveCapability[] {
  if (!manifest) return [];
  const mapped = new Set(lines.flatMap((line) => line.appIds ?? []));
  return manifest.capabilities
    .filter((capability) => !mapped.has(capability.id) && !(capability.id in NOT_ANNOUNCED))
    .sort((a, b) => RANK[b.status] - RANK[a.status]);
}
