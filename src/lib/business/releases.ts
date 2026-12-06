// @polsia:user-owned — What's new: the Renor app's release notes, for /renor/whats-new.
//
// Shipped releases are copied word for word from the app's own What's new list
// (src/release/whatsNew.js at a6c6c8ce, the commit live on app.renor.app, read on 4 December 2026).
// Release 8 is live since 30 November 2026; the app itself shows it without a date, so the date
// here is the day it went live (version.json built 30 Nov, 23:33 UTC). Release 9, the app's next
// release, joins the top of the list only when its switch is on (release-9.ts).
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

/** Every release to show, newest first: Release 9 on top only once it is live. */
export function releasesFor(liveOn: string | null): Release[] {
  return liveOn ? [release9Entry(liveOn), ...SHIPPED_RELEASES] : [...SHIPPED_RELEASES];
}

export const RELEASES: readonly Release[] = releasesFor(RELEASE_9_LIVE_ON);

/** The release live on app.renor.app now. */
export const LATEST_RELEASE: Release = RELEASES[0] as Release;

/** Every note in a release, in order: for counts, search and tests. */
export function releaseNotes(release: Release): string[] {
  return release.groups.flatMap((group) => group.notes);
}
