// @polsia:user-owned — the build log: every entry carries one honest kind tag, and the tags
// are only a reading of entries that already exist.
import { describe, expect, it } from 'vitest';
import {
  buildLogFor,
  liveReleaseMilestone,
  milestoneKey,
  milestoneNotes,
  notesByEntry,
  notesReleases,
  releaseNumbers,
} from '../../src/lib/business/build-log';
import { MILESTONE_KIND, MILESTONES, type Milestone } from '../../src/lib/business/ecosystem';
import type { LiveRelease } from '../../src/lib/business/live-release';
import { RELEASES, WHATS_NEW_PATH } from '../../src/lib/business/releases';

describe('build log', () => {
  it('tags every entry with a known kind', () => {
    for (const entry of MILESTONES) expect(Object.keys(MILESTONE_KIND)).toContain(entry.kind);
  });

  it('labels the kinds Shipped, Fix and Test', () => {
    expect(Object.values(MILESTONE_KIND).map((kind) => kind.label)).toEqual([
      'Shipped',
      'Fix',
      'Test',
    ]);
  });

  it('tags a fix only where the entry itself describes fixing or removing something', () => {
    for (const entry of MILESTONES.filter((item) => item.kind === 'fix'))
      expect(entry.detail, entry.title).toMatch(/fix|removed|rewritten/i);
  });

  it('tags a test only where the entry itself says it was tested', () => {
    for (const entry of MILESTONES.filter((item) => item.kind === 'test'))
      expect(`${entry.title} ${entry.detail}`, entry.title).toMatch(/tested|tests/i);
  });
});

// The build log joined to the release data the site already has (src/lib/business/build-log.ts):
// release entries link to their own notes, and a release production names that the written log
// has no entry for is added from production's own words. Nothing but a production read adds one.
describe('build log and release data', () => {
  const live = (name: string, overrides: Partial<Extract<LiveRelease, { state: 'live' }>> = {}) =>
    ({
      state: 'live',
      name,
      date: '2026-12-20',
      notes: ['The first note, in the app’s words.', 'The second note.', 'The third note.'],
      appVersion: 'abc1234',
      builtAt: null,
      manifest: null,
      readAt: '2026-12-20T09:00:00.000Z',
      ...overrides,
    }) satisfies LiveRelease;
  const down: LiveRelease = { state: 'unavailable', reason: 'paused' };

  it('reads the release an entry covers from its own title', () => {
    expect(releaseNumbers('Release 10: your own free keys, and an Automations room')).toEqual([10]);
    expect(releaseNumbers('Releases 2 to 6, in six days')).toEqual([2, 3, 4, 5, 6]);
    expect(releaseNumbers('Renor’s first full release, frozen and tested')).toEqual([]);
    expect(releaseNumbers('Python runs inside Code AI')).toEqual([]);
  });

  it('links every release entry to that release’s notes on What’s new, and nothing else', () => {
    const notes = notesByEntry(MILESTONES);
    const releaseEntries = MILESTONES.filter((entry) => releaseNumbers(entry.title).length > 0);
    expect(releaseEntries.length).toBeGreaterThan(0);
    expect(Object.keys(notes).sort()).toEqual(releaseEntries.map(milestoneKey).sort());
    for (const entry of releaseEntries) {
      const link = milestoneNotes(entry);
      const id = link?.href.split('#')[1];
      expect(link?.href.startsWith(`${WHATS_NEW_PATH}#release-`), entry.title).toBe(true);
      // The anchor exists: What's new renders one section per listed release, by id.
      expect(
        RELEASES.some((release) => release.id === id),
        entry.title,
      ).toBe(true);
    }
    expect(milestoneNotes({ title: 'Founder QA pass' })).toBeNull();
    // A release the notes do not list gets no link rather than a dead anchor.
    expect(milestoneNotes({ title: 'Release 99: not written yet' })).toBeNull();
  });

  it('dates each release entry the day its notes say it went live', () => {
    for (const entry of MILESTONES) {
      const numbers = releaseNumbers(entry.title);
      if (numbers.length !== 1) continue;
      const release = RELEASES.find((item) => item.id === `release-${numbers[0]}`);
      expect(release?.date, entry.title).toBe(entry.date);
    }
  });

  it('adds nothing while production runs a release the log already has', () => {
    const newest = RELEASES[0]?.title ?? '';
    expect(liveReleaseMilestone(live(newest), MILESTONES)).toBeNull();
    expect(buildLogFor(live(newest), MILESTONES)).toEqual([...MILESTONES]);
  });

  it('adds the release production names when the log has no entry for it, in the app’s words', () => {
    const added = liveReleaseMilestone(live('Release 12'), MILESTONES);
    expect(added).toEqual({
      date: '2026-12-20',
      title: 'Release 12: live on app.renor.app',
      detail: 'The first note, in the app’s words. The second note.',
      where: 'app',
      kind: 'shipped',
    } satisfies Milestone);
    const log = buildLogFor(live('Release 12'), MILESTONES);
    expect(log).toHaveLength(MILESTONES.length + 1);
    expect(log[0]).toEqual(added);
    // Its notes link points at the anchor What's new gives the live release.
    const notes = notesByEntry(log, notesReleases(live('Release 12')));
    expect(notes[milestoneKey(log[0] as Milestone)]).toEqual({
      href: `${WHATS_NEW_PATH}#release-12`,
      label: 'Release 12 notes',
    });
  });

  it('never names a release production did not: Release 12 is merged, not live', () => {
    // Production unreachable, or naming the release without a date or notes: nothing is added.
    expect(liveReleaseMilestone(down, MILESTONES)).toBeNull();
    expect(buildLogFor(down, MILESTONES)).toEqual([...MILESTONES]);
    expect(liveReleaseMilestone(live('Release 12', { date: null }), MILESTONES)).toBeNull();
    expect(liveReleaseMilestone(live('Release 12', { notes: [] }), MILESTONES)).toBeNull();
    // And the written log itself says nothing about a release that is not live yet.
    // Release 11 is live (22 December 2026); Release 12 is merged into its branch, not live.
    expect(JSON.stringify(MILESTONES)).not.toMatch(/Release 1[2-9]\b/);
    expect(JSON.stringify(RELEASES)).not.toMatch(/Release 1[2-9]\b/);
  });

  it('keeps the log newest first once an entry is added', () => {
    const log = buildLogFor(live('Release 12'), MILESTONES);
    const dates = log.map((entry) => entry.date);
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
  });
});
