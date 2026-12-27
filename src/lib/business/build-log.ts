// @polsia:user-owned — the build log, joined to the release data the site already has.
//
// The build log (MILESTONES in ecosystem.ts) is written by hand: what was built, what broke and
// what was proven. Its release entries, though, describe releases the site knows from two other
// places: the release notes (releases.ts, copied from the app) and production itself
// (live-release.ts, read from app.renor.app). This module joins them, so:
//
//   - every release entry links to that release's own notes on What's new (`milestoneNotes`);
//   - a release that production names and the log has no entry for yet is added on top, dated
//     and described in the app's own words from /version.json (`liveReleaseMilestone`). The log
//     can therefore never top out a release behind the app, which is what the audit of
//     19 December 2026 found on the live site: Release 8 on top while the app ran Release 10.
//
// The honesty rule is live-release.ts's: only a production read ever adds an entry. A release
// that is merged but not live (Release 11 today) appears nowhere until production names it.
import type { Milestone } from '@/lib/business/ecosystem';
import { currentReleaseName, type LiveRelease, releaseAnchor } from '@/lib/business/live-release';
import { RELEASES, type Release, WHATS_NEW_PATH } from '@/lib/business/releases';

/** The release numbers an entry's title covers: "Release 10: …" → [10]; "Releases 2 to 6, …" → 2…6. */
export function releaseNumbers(title: string): number[] {
  const range = /^Releases (\d+) to (\d+)\b/.exec(title);
  if (range) {
    const from = Number(range[1]);
    const to = Number(range[2]);
    return to >= from ? Array.from({ length: to - from + 1 }, (_, index) => from + index) : [];
  }
  const single = /^Release (\d+)\b/.exec(title);
  return single ? [Number(single[1])] : [];
}

/**
 * Where a release entry's notes are: the What's new anchor of the release it names (the newest,
 * for a range). Null for an entry that is not a release, or whose release has no notes listed.
 */
export function milestoneNotes(
  entry: Pick<Milestone, 'title'>,
  releases: readonly Pick<Release, 'id'>[] = RELEASES,
): { href: string; label: string } | null {
  const numbers = releaseNumbers(entry.title);
  const newest = numbers.at(-1);
  if (newest === undefined) return null;
  const id = `release-${newest}`;
  if (!releases.some((release) => release.id === id)) return null;
  return {
    href: `${WHATS_NEW_PATH}#${id}`,
    label: `Release ${newest} notes`,
  };
}

/** One entry's key: entries cross the server/client boundary as copies, so they match by this. */
export const milestoneKey = (entry: Pick<Milestone, 'date' | 'title'>) =>
  `${entry.date}-${entry.title}`;

/** Each release entry's notes link, by entry key: what <BuildLogTimeline notes> takes. */
export type BuildLogNotes = Readonly<Record<string, { href: string; label: string }>>;

export function notesByEntry(
  entries: readonly Milestone[],
  releases: readonly Pick<Release, 'id'>[] = RELEASES,
): BuildLogNotes {
  return Object.fromEntries(
    entries.flatMap((entry) => {
      const link = milestoneNotes(entry, releases);
      return link ? [[milestoneKey(entry), link]] : [];
    }),
  );
}

/** How much of the app's own notes the added entry quotes. */
const LIVE_NOTES_QUOTED = 2;

/**
 * The entry for the release production names, when the log has none for it: dated the day it
 * went live and described with the first of the app's own notes. Null when production could not
 * be read, gives no date or notes, or the log already covers that release.
 */
export function liveReleaseMilestone(
  live: LiveRelease,
  milestones: readonly Milestone[],
): Milestone | null {
  const name = currentReleaseName(live);
  if (!name || live.state !== 'live' || !live.date || live.notes.length === 0) return null;
  const number = Number(/^Release (\d+)$/.exec(name)?.[1]);
  if (!Number.isInteger(number)) return null;
  if (milestones.some((entry) => releaseNumbers(entry.title).includes(number))) return null;
  return {
    date: live.date,
    title: `${name}: live on app.renor.app`,
    detail: live.notes.slice(0, LIVE_NOTES_QUOTED).join(' '),
    where: 'app',
    kind: 'shipped',
  };
}

/** The log a page shows: the written entries, plus production's release when the log lacks it. */
export function buildLogFor(live: LiveRelease, milestones: readonly Milestone[]): Milestone[] {
  const added = liveReleaseMilestone(live, milestones);
  const all = added ? [added, ...milestones] : [...milestones];
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * The anchors every notes link may point at, given what What's new renders for this production
 * read: the listed releases, plus the live one (`releaseAnchor`) when it is added from production.
 */
export function notesReleases(live: LiveRelease): Pick<Release, 'id'>[] {
  const name = currentReleaseName(live);
  const listed = RELEASES.map((release) => ({ id: release.id }));
  if (name && live.state === 'live' && live.notes.length > 0) {
    const id = releaseAnchor(name);
    if (!listed.some((release) => release.id === id)) listed.unshift({ id });
  }
  return listed;
}
