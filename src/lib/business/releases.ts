// @polsia:user-owned — What's new: the Renor app's release notes, for /renor/whats-new.
//
// Shipped releases are copied word for word from the app's own What's new list
// (src/release/whatsNew.js). Release 11 is copied from production's /version.json notes (read on 22 December
// 2026, app commit 8e348e69; its date is the app's own merge date, 20 December). Release 10 is checked against production's /version.json, which
// carries the live release's notes (read on 15 December 2026, app commit bbe05e4c). Release 9's
// notes live in release-9.ts behind its switch, which is on since 8 December 2026.
//
// This list is the record of what shipped. Which release is live NOW is never read from here: the
// pages ask production (live-release.ts) and show no release number at all when it cannot be
// read, so this list can fall behind without the site naming a stale release as current.
import { currentReleaseName, type LiveRelease, releaseAnchor } from '@/lib/business/live-release';
import { RELEASE_9_LIVE_ON, RELEASE_9_NOTES, RELEASE_9_TITLE } from '@/lib/business/release-9';

export const WHATS_NEW_PATH = '/renor/whats-new';

export interface ReleaseNoteGroup {
  title: string;
  notes: readonly string[];
}

export interface Release {
  id: string;
  title: string;
  /** ISO date it went live on app.renor.app. */
  date: string;
  /** The founder's note, when a release has one. */
  intro?: string;
  groups: readonly ReleaseNoteGroup[];
  /** Built and not yet proven with real providers. */
  stillProving?: readonly string[];
}

/** One untitled group: the app lists most releases as a single short list. */
const notes = (...items: string[]): readonly ReleaseNoteGroup[] => [{ title: '', notes: items }];

/** Every release that is live or was live on app.renor.app, newest first. */
export const SHIPPED_RELEASES: readonly Release[] = [
  {
    id: 'release-11',
    title: 'Release 11',
    date: '2026-12-20',
    groups: notes(
      'Chat turns a broad goal into a step-by-step plan from your project, and built-in specialists bring the right expertise to each request.',
      'Code AI keeps your app working: a change that would break it or wipe its look isn\'t kept, and an interrupted build resumes by itself on one of your devices.',
      'Checks tell the truth: no failed fix is shown as ready, past years and contradictions are flagged, and a false save claim from a local model on your Mac is corrected.',
      'Run now can run an automation on your Mac, and an open Automations page updates as runs finish.',
      'With Renor Bridge 1.12.1, your Mac runs your Shortcuts and works with your Safari and Chrome tabs, each only after you approve, and stays awake while it has work.',
      'A GitHub token that never reached GitHub no longer pauses GitHub for you, and new repositories keep your files on a renor/ branch for a draft pull request.',
    ),
  },
  {
    id: 'release-10',
    title: 'Release 10',
    date: '2026-12-11',
    groups: notes(
      'Use your own free AI keys, with a link to each provider’s key page. Your keys and connections stay on your account after a reinstall or on a new device.',
      'Ask Chat how a project is going and it answers from the project itself, then carries on the work when you say so.',
      'Your Mac answers with your project in mind and replies sooner. When you allow it, it can open apps and links and make reminders, notes and calendar events.',
      'A new Automations room runs your automations on a schedule, and your Mac can run them for you.',
      'Code AI shows only the buttons you need at each step, checks your app honestly, and keeps the preview’s data when you reload.',
      'Renor installs as one app called Renor and updates itself on every device, and answers arrive sooner when an AI provider is slow.',
    ),
  },
  {
    id: 'release-8',
    title: 'Release 8',
    date: '2026-11-30',
    groups: notes(
      'Your keys and your work are saved to your account, and you can export your whole workspace and bring it back in.',
      'Chat answers your first message right away, reads calmly on a phone, and can do things in the app for you. A live call carries on when an AI provider drops out.',
      'Code AI keeps a working app working: a change that breaks it is put back. Each room has a model picker, and several agents can work at once.',
      'Notes can summarise, tidy up, continue your writing and make tasks, each with Undo. Tasks turns a goal into dated steps.',
      'Pair a Mac in Settings and it works on long jobs in the background. Steps that need your yes wait for your approval on any device.',
      'Chat, live calls, your own keys and local models are free. When a free key reaches its limit, Renor waits for it instead of stopping.',
    ),
  },
  {
    id: 'release-7',
    title: 'Release 7',
    date: '2026-11-13',
    groups: notes(
      'Renor is quicker: rooms open faster, Chat opens without a jump, and the sky moves smoothly on phones.',
      'Chat is one continuous conversation that remembers what matters to you, and it can write a whole book for you.',
      'Your phone and computer stay in step: what you say in Chat on one shows on the other within seconds.',
      'Website Builder shows a proposed change for you to approve or discard, and Code AI starts each new project fresh, with one slide to pick Build, Fix, Improve or Tests.',
      'Each account’s work stays its own, signing in is safer, and Settings has Delete all my data, with Undo for anything you just deleted.',
    ),
  },
  {
    id: 'release-6',
    title: 'Release 6',
    date: '2026-11-12',
    groups: notes(
      'The living orb is now your browser tab icon and your avatar.',
      'Read aloud uses a natural voice by default.',
      'A task made in Chat is planned into steps, shown before it is saved.',
      'A full browser no longer stops your work saving: Renor makes room.',
      'Code AI repairs projects whose foundations broke, and every room fits wide monitors and big screens.',
    ),
  },
  {
    id: 'release-5',
    title: 'Release 5',
    date: '2026-11-11',
    groups: notes(
      'Renor opens on one question, what you want to accomplish, and shows the plan before anything starts.',
      'Apps and sites are checked and repaired before you see them, with one quiet line while Renor works.',
      'Open any app, game, site or document on the big screen, at phone, tablet or desktop size.',
      'Projects holds every website, app and document you make, kept with your account.',
      'A living sky sits behind Home and Chat, with the orb as its sun.',
    ),
  },
  {
    id: 'release-4',
    title: 'Release 4',
    date: '2026-11-10',
    groups: notes(
      'Settings is simpler: quick controls at the top, search, and one clear section at a time on your phone.',
      'Read aloud speaks your language in a natural voice, reads tables and lists properly, and one tap starts or stops it.',
      'Code AI builds real games and apps on proven foundations, and its checks test that they really play and save.',
      'Website Builder gives each business its own look, specific words and a working contact form.',
      'GitHub works safely: you see every change first, it goes on its own branch, and the receipt links the preview.',
    ),
  },
  {
    id: 'release-3',
    title: 'Release 3',
    date: '2026-11-09',
    groups: notes(
      'Renor tells you when it has been updated, and what the update brings.',
      'Run every room on your own computer with Ollama, with suggested models for each room.',
      'Project lists are calmer, phone screens stay steady, and Code AI checks menus and forms on a phone.',
      'Installing Renor from Samsung Internet now goes through Chrome, so Google Play Protect no longer blocks it.',
      'What’s new is always one tap away in Settings.',
    ),
  },
  {
    id: 'release-2',
    title: 'Release 2',
    date: '2026-11-07',
    groups: notes(
      'Code AI previews work across every page of a multi-page project, and a change reaches every page it touches.',
      'Code AI’s self-checks now test how your app behaves, not only that it loads.',
      'Chat keeps working in the background while you do something else, and you can search your chat history.',
      'Builder adds photos to your sites, with six new looks to choose from.',
      'Renor speaks 12 languages, and says when it is checking which AI providers can answer.',
    ),
  },
];

/** Release 9 as a release entry, dated the day its switch went on. */
export function release9Entry(liveOn: string): Release {
  return {
    id: 'release-9',
    title: RELEASE_9_TITLE,
    date: liveOn,
    groups: notes(...RELEASE_9_NOTES),
  };
}

/** Every release to show, newest first by the day it went live; Release 9 only once it is live. */
export function releasesFor(liveOn: string | null): Release[] {
  const all = liveOn ? [release9Entry(liveOn), ...SHIPPED_RELEASES] : [...SHIPPED_RELEASES];
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export const RELEASES: readonly Release[] = releasesFor(RELEASE_9_LIVE_ON);

/**
 * The newest release this list records. Not necessarily the one live now: pages that name the
 * current release use the production read in live-release.ts instead.
 */
export const LATEST_RELEASE: Release = RELEASES[0] as Release;

/** Every note in a release, in order: for counts, search and tests. */
export function releaseNotes(release: Release): string[] {
  return release.groups.flatMap((group) => group.notes);
}

/**
 * What /renor/whats-new lists, given what production says now. A release production names that
 * this list does not have yet is added on top in the app's own words (its /version.json notes), so
 * a new release shows the hour it ships. `liveId` is the entry to mark "Live now": only ever the
 * release production names, and none when production could not be read.
 */
export function whatsNewEntries(
  live: LiveRelease,
  releases: readonly Release[] = RELEASES,
): { entries: Release[]; liveId: string | null } {
  const name = currentReleaseName(live);
  const entries = [...releases];
  if (name && live.state === 'live' && !entries.some((release) => release.title === name)) {
    if (live.notes.length > 0)
      entries.unshift({
        id: releaseAnchor(name),
        title: name,
        date: live.date ?? '',
        groups: notes(...live.notes),
      });
  }
  const liveEntry = name ? entries.find((release) => release.title === name) : undefined;
  return { entries, liveId: liveEntry?.id ?? null };
}
