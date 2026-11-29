// @polsia:user-owned — Release 9, prepared ahead and held behind ONE switch.
//
// ─── THE SWITCH ───────────────────────────────────────────────────────────────────────────────
// `RELEASE_9_LIVE_ON` is `null` while Release 9 is not live on app.renor.app. The day it is,
// set it to that day as an ISO date (for example '2026-12-03'). That single edit turns on,
// together, everywhere on the site:
//   - the "Release 9" entry at the top of /renor/whats-new and the home page's release link;
//   - the Release 9 entry in the build log (home teaser and /zero-to-proof);
//   - the new and updated capabilities on /renor/capabilities (and in the structured data);
//   - the new feature cards on /renor;
//   - the Renor Guide's answers about Release 9.
// With it `null`, none of that renders: tests/unit/release-9.test.ts fails the build if a
// Release 9-only claim shows anywhere with the switch off.
//
// Before flipping it, confirm on production (PR 251 and 250 in the app repository):
//   1. PR 251 (launch-x/release-9) is merged to main and deployed to app.renor.app;
//   2. CONNECTOR_OAUTH_ENCRYPTION_KEY is set, so keys really are saved to the account;
//   3. the Supabase Site URL and redirect point at app.renor.app;
//   4. the two items in RELEASE_9_STILL_PROVING are still unproven (if one is now proven with a
//      real provider, move it into the notes in plain words).
//
// Source of truth: the app repository, branch launch-x/release-9 at dbfa6ed3 (draft PR 251),
// read on 28 November 2026. Every line below was checked against that code. Gmail and Calendar
// writes are deliberately absent: they need Google Cloud setup that is not done.
import type { Capability, CapabilityArea, CapabilityAreaId } from '@/lib/business/capabilities';
import type { Milestone, RenorArea } from '@/lib/business/ecosystem';
import type { Feature } from '@/lib/business/launch';

export const RELEASE_9_LIVE_ON: string | null = null;

/** True once Release 9 is live. Read the switch above; never set this directly. */
export const RELEASE_9_LIVE: boolean = RELEASE_9_LIVE_ON !== null;

export const RELEASE_9_TITLE = 'Release 9';

/* ── What's new in Release 9 ───────────────────────────────────────────────────────────────── */

export interface ReleaseNoteGroup {
  title: string;
  notes: readonly string[];
}

/** The founder's note at the top of the entry: what the release is for, in plain words. */
export const RELEASE_9_INTRO =
  'Release 9 is about Renor holding on to your things and carrying on when you are not watching. Your keys and your work now follow your account, a Mac you pair can keep working after you close the tab, and Chat can do things in the app instead of only describing them. Where something is not proven yet, it says so at the end.';

export const RELEASE_9_GROUPS: readonly ReleaseNoteGroup[] = [
  {
    title: 'Yours, on every device',
    notes: [
      'Provider keys, your GitHub token and connection settings are saved to your account, encrypted. A new device or a cleared browser no longer loses them.',
      'Export your whole workspace as one file, and import it again. Import shows what is new before it writes anything, and importing the same file twice adds nothing. Keys and tokens are never in the file.',
    ],
  },
  {
    title: 'Work that keeps going',
    notes: [
      'Pair a Mac from Settings and it runs the jobs Chat hands it, with every tab closed. Watch them or stop them from any device.',
      'Several agents work at once in the Website Builder, Code AI and research, and each room has its own model picker, including models on a local gateway such as OmniRoute.',
      'Everything Renor can connect to is in one list, including Composio with your own key, and Chat suggests the connection a request needs.',
    ],
  },
  {
    title: 'Renor knows more, and does more',
    notes: [
      'Tell Renor what you are focused on this week and Chat, live calls and Home lead with it.',
      'Questions about current events, such as results, who holds an office, release dates and prices, are searched without being asked. Without search set up, Renor says so instead of guessing.',
      'Live calls follow the language you speak, and the call card shows Renor’s whole answer.',
      'Ask Chat to open a room or a project, change the appearance, check whether a published site is up, or make a share link, and it does it.',
    ],
  },
  {
    title: 'Clearer and calmer',
    notes: [
      'On iPhone, the message box sits above the keyboard, you can type while Renor listens, messages are calmer, and the thread follows an answer as it streams.',
      'When something fails, Renor says what failed. Notifications sort into Needs you, Done for you and FYI.',
      'Notes, tasks and projects get tidy names, and each website’s card shows where it really stands.',
      'Code AI publishes only the exact files that passed its checks.',
      'app.renor.app is the one address. Older addresses now forward there.',
      'Lifetime says exactly what it is: one payment, no renewal, for Code AI and the Website Builder without the weekly limit, more projects, background jobs on your Mac and agents working in parallel.',
      'Chat, live calls, your own keys and local models are free for everyone.',
    ],
  },
];

/** Shown under the release list once Release 9 is live: why there is no Release 8 entry. */
export const RELEASE_8_NOTE =
  'Release 8 did not ship on its own: its work shipped inside Release 9.';

/** Built, and not yet proven with real AI providers. Said plainly, never listed as done. */
export const RELEASE_9_STILL_PROVING: readonly string[] = [
  'Keeping a first message you send while Chat is still opening. The fix is in, and it has not yet been confirmed with real AI providers.',
  'Code AI repairing its own failed checks automatically. The loop is built, and it has not yet been confirmed with real AI providers.',
];

/** The one-line summary the build log and the Guide use. */
export const RELEASE_9_SUMMARY =
  'Keys and work saved to your account, a full export and import, a paired Mac that runs jobs with the tab closed, a model picker and several agents at once, one list of connections, and Chat that acts in the app.';

/** The build-log entry, dated the day the switch went on. */
export function release9Milestone(liveOn: string): Milestone {
  return {
    date: liveOn,
    title: 'Release 9: your things follow you, and work keeps going',
    detail: `${RELEASE_9_SUMMARY} Two fixes are still being proven with real AI providers, and the release notes say which.`,
    where: 'app',
    kind: 'shipped',
  };
}

/* ── Capabilities (/renor/capabilities and the structured data) ────────────────────────────── */

/** New in Release 9. All preview: in the app and usable, still being proven in daily use. */
export const RELEASE_9_CAPABILITIES: readonly Capability[] = [
  {
    id: 'chat-actions',
    area: 'chat',
    name: 'Renor acts in the app',
    text: 'Ask Chat to open a room or a project, change the appearance, check whether a published site is up or make a share link, and it does it. Anything that changes your work asks first.',
    status: 'preview',
    feature: 'actions',
  },
  {
    id: 'chat-focus',
    area: 'chat',
    name: 'Your focus, kept in mind',
    text: 'Tell Renor what matters this week and Chat, live calls and Home lead with it. Something Renor only guessed stays a suggestion until you confirm it.',
    status: 'preview',
  },
  {
    id: 'chat-connections',
    area: 'chat',
    name: 'One list of connections',
    text: 'Everything Renor can connect to, in one place, including Composio with your own key. When a request needs a connection, Chat suggests the right one.',
    status: 'preview',
    feature: 'connections',
  },
  {
    id: 'chat-phone',
    area: 'chat',
    name: 'Chat on iPhone',
    text: 'The message box sits above the keyboard, you can type while Renor listens, messages stay calm, and the thread follows an answer as it streams.',
    status: 'preview',
  },
  {
    id: 'code-agents',
    area: 'code',
    name: 'Several agents at once',
    text: 'Code AI, the Website Builder and research split independent work across up to four agents, and Stop reaches every one of them.',
    status: 'preview',
    feature: 'agents',
  },
  {
    id: 'models-picker',
    area: 'models',
    name: 'A model picker in every room',
    text: 'Choose the model for Code AI or the Website Builder, for that room or for every room, including models on a local gateway such as OmniRoute.',
    status: 'preview',
    feature: 'agents',
  },
  {
    id: 'models-saved-keys',
    area: 'models',
    name: 'Keys that follow your account',
    text: 'Provider keys, your GitHub token and connection settings are saved to your account, encrypted, so a new device or a cleared browser no longer loses them.',
    status: 'preview',
    feature: 'saved-keys',
  },
  {
    id: 'workspace-mac',
    area: 'workspace',
    name: 'Your Mac keeps working',
    text: 'Pair a Mac from Settings and it runs the jobs Chat hands it, even with every tab closed. Watch them or stop them from any device.',
    status: 'preview',
    feature: 'mac',
  },
  {
    id: 'workspace-export',
    area: 'workspace',
    name: 'Export and import everything',
    text: 'One file with your notes, tasks, chats, projects and memory. Import shows what is new before it writes anything. Keys and tokens are never in the file.',
    status: 'preview',
    feature: 'export',
  },
  {
    id: 'workspace-share',
    area: 'workspace',
    name: 'Share links',
    text: 'Share a site or a document as a read-only page. Turn the link off and it stops working straight away.',
    status: 'preview',
    feature: 'actions',
  },
  {
    id: 'workspace-notifications',
    area: 'workspace',
    name: 'Notifications that sort themselves',
    text: 'Needs you, Done for you and FYI, so what is waiting on you is never buried. A failure says what failed.',
    status: 'preview',
  },
  {
    id: 'workspace-names',
    area: 'workspace',
    name: 'Tidy names',
    text: 'Notes, tasks and projects name themselves from what they are, and a rename can be undone.',
    status: 'preview',
  },
  {
    id: 'builder-status',
    area: 'builder',
    name: 'Real website statuses',
    text: 'Each website’s card says where it really stands, and Chat can check whether a published site is up.',
    status: 'preview',
  },
];

/** Existing capabilities whose wording Release 9 changes. Status never moves here. */
export const RELEASE_9_CAPABILITY_TEXT: Readonly<Record<string, string>> = {
  'chat-research':
    'Ask about something current and Renor reads the web, then answers with the sources it used. Results, office holders, release dates and prices are checked without being asked; with no search set up, it says so instead of guessing.',
  'code-publish':
    'Put a finished app on GitHub Pages from Code AI with your GitHub account, after you confirm. Only the exact files that passed the checks are published.',
  'voice-call':
    'Talk it through out loud. Renor starts speaking from the first sentence of its answer, follows the language you speak, and shows its whole answer on the call card.',
  'access-browser':
    'Open Renor at app.renor.app on a computer or a phone. There is nothing to install, and older Renor addresses forward there.',
};

/** Room summaries and limits that Release 9 changes. */
export const RELEASE_9_AREA_TEXT: Readonly<
  Partial<Record<CapabilityAreaId, Partial<Pick<CapabilityArea, 'summary' | 'limit'>>>>
> = {
  chat: {
    summary:
      'Ask, research and plan in one conversation with the model you choose. Chat can act in the app for you, and when you ask it to build, it hands the work to the right room.',
  },
  workspace: {
    limit:
      'Background jobs need a paired Mac that is switched on and online. Reminders, names and notifications are still being proven in daily use.',
  },
  models: {
    limit:
      'Not every provider has been tested with a real key yet, and Composio has not yet been tested against the real service.',
  },
};

/* ── /renor feature cards ──────────────────────────────────────────────────────────────────── */

export const RELEASE_9_FEATURES: readonly Feature[] = [
  {
    id: 'saved-keys',
    title: 'Keys that follow you',
    text: 'Provider keys, your GitHub token and connection settings are saved to your account, encrypted, on every device you sign in on.',
    status: 'beta',
    icon: 'key',
  },
  {
    id: 'mac',
    title: 'Your Mac keeps working',
    text: 'Pair a Mac and it runs the jobs Chat hands it with the tab closed. Watch or stop them from your phone.',
    status: 'beta',
    icon: 'laptop',
  },
  {
    id: 'agents',
    title: 'Agents and a model picker',
    text: 'Several agents at once in Code AI, the Website Builder and research, with a model picker in each room.',
    status: 'beta',
    icon: 'agents',
  },
  {
    id: 'actions',
    title: 'Renor does it for you',
    text: 'Ask Chat to open a project, change the appearance, check a site’s status or make a share link, and it does it.',
    status: 'beta',
    icon: 'wand',
  },
  {
    id: 'connections',
    title: 'One list of connections',
    text: 'Everything Renor connects to in one place, Composio included, with the right one suggested when a request needs it.',
    status: 'beta',
    icon: 'puzzle',
  },
  {
    id: 'export',
    title: 'Export and import',
    text: 'Your whole workspace in one file, and back again, with a preview before anything is written.',
    status: 'beta',
    icon: 'archive',
  },
];

/* ── Renor areas (/renor "Known limits" and the tour) ──────────────────────────────────────── */

/** Lines Release 9 adds to an area's `does` list (appended, so the tour's picks stay put). */
export const RELEASE_9_AREA_DOES: Readonly<Record<string, readonly string[]>> = {
  chat: ['Opens rooms and projects, checks a site’s status and makes share links when you ask'],
  'project-office': [
    'Export your whole workspace and import it again, with a preview first',
    'A paired Mac runs jobs with the tab closed',
  ],
};

/* ── Applying the release ──────────────────────────────────────────────────────────────────── */

/** The capability list with Release 9 applied, or the list as it is. */
export function withRelease9Capabilities(base: readonly Capability[], live: boolean): Capability[] {
  if (!live) return [...base];
  const updated = base.map((capability) => {
    const text = RELEASE_9_CAPABILITY_TEXT[capability.id];
    return text ? { ...capability, text } : capability;
  });
  return [...updated, ...RELEASE_9_CAPABILITIES];
}

export function withRelease9Areas(
  base: readonly CapabilityArea[],
  live: boolean,
): CapabilityArea[] {
  if (!live) return [...base];
  return base.map((area) => ({ ...area, ...RELEASE_9_AREA_TEXT[area.id] }));
}

/** Release 9 features go in after the last available-or-beta feature, before anything planned. */
export function withRelease9Features(base: readonly Feature[], live: boolean): Feature[] {
  if (!live) return [...base];
  const firstPlanned = base.findIndex((feature) => feature.status === 'planned');
  const at = firstPlanned === -1 ? base.length : firstPlanned;
  return [...base.slice(0, at), ...RELEASE_9_FEATURES, ...base.slice(at)];
}

export function withRelease9RenorAreas(base: readonly RenorArea[], live: boolean): RenorArea[] {
  if (!live) return [...base];
  return base.map((area) => {
    const more = RELEASE_9_AREA_DOES[area.id];
    return more ? { ...area, does: [...area.does, ...more] } : area;
  });
}

export function withRelease9Milestone(
  base: readonly Milestone[],
  liveOn: string | null,
): Milestone[] {
  return liveOn ? [release9Milestone(liveOn), ...base] : [...base];
}

/**
 * Phrases that exist only because of Release 9. With the switch off, none of them may appear on
 * any page, in the structured data or in the Guide's answers (tests/unit/release-9.test.ts).
 */
export const RELEASE_9_ONLY_PHRASES: readonly string[] = [
  RELEASE_9_TITLE,
  'every tab closed',
  'with the tab closed',
  'Pair a Mac',
  'saved to your account, encrypted',
  'Composio',
  'model picker',
  'agents at once',
  'share link',
  'Needs you, Done for you',
  'Export your whole workspace',
  'Older addresses now forward',
  'older Renor addresses forward',
  'follows the language you speak',
  'whole answer',
];
