// @polsia:user-owned — the story the home page and /renor tell about Renor as one workspace:
// the approved positioning line, the loop every objective goes through, the outcome-led
// workflows, the receipts quoted from real screens, and what is direction rather than product.
//
// Rules this file keeps (tests/unit/workspace-story.test.tsx holds it to them):
//   - every status comes from the capability registry (capabilities.ts) by id, never from here;
//     an id the registry does not list (yet) is simply not shown;
//   - every picture is a real capture of app.renor.app, with its date on the page. The captions
//     name the capture date, not a release: a release name beside a picture read as "the release
//     live now" once the app moved on (founder, 15 December 2026);
//   - every receipt is quoted word for word from one of those captures;
//   - anything not in the app is labelled direction, never available.
import {
  CAPABILITIES,
  CAPABILITY_STATUS_ORDER,
  type Capability,
  type CapabilityStatus,
} from '@/lib/business/capabilities';

/* ── Positioning ───────────────────────────────────────────────────────────────────────────── */

/** The founder-approved line, shared by the site and the app. */
export const POSITIONING = 'Your intelligent workspace for building, managing and growing.';

/**
 * The operator story in one sentence (16 December 2026): Renor is a general-purpose AI operator.
 * It plans, acts through tools, asks first, verifies and shows its receipts. Every tool it names
 * is shown below the hero with its real status and proof (operator.ts), so the sentence never
 * claims more than the app does.
 */
export const POSITIONING_LEDE =
  'Tell Renor the outcome you want. It plans the steps, does them with the tools it has, asks before anything consequential, checks the result and shows you the receipts.';

/* ── The captures ──────────────────────────────────────────────────────────────────────────── */

/**
 * When the product captures on this page were taken. They are Release 8 screens (hence the
 * /assets/renor/r8/ folder); the release is deliberately not printed beside them, so a caption can
 * never be read as a claim about which release is live now.
 */
export const CAPTURE = {
  iso: '2026-12-04',
  label: '4 December 2026',
  host: 'app.renor.app',
} as const;

/** The invented business in the demo content. Never presented as a customer. */
export const INVENTED_EXAMPLES = {
  larkspur: 'Larkspur Cycles is an invented example, not a customer.',
  harbour: 'Harbour Lane Bikes is an invented example made for testing, not a customer.',
} as const;

/**
 * Whose work the receipts show: ours. Every project named beside a receipt is a build we made to
 * test Renor, so the label sits on each card, not only in the section's introduction (the audit of
 * 19 December 2026: "Verified results" beside business names read as customer cases).
 */
export const TEST_BUILD = {
  /** The chip on every receipt. */
  label: 'Our own test build',
  /** One sentence for the section's introduction. */
  line: 'Every project named here is one we built ourselves to test Renor. The businesses are invented, and none is a customer.',
  /** The same on one phone-width line. */
  lineShort: 'All from our own test builds. None is a customer.',
} as const;

export type CaptureFrame = 'desktop' | 'phone' | 'card';

export interface Capture {
  /** Basename under /assets/renor/r8/: `<file>-light.webp` and `<file>-dark.webp`. */
  file: string;
  frame: CaptureFrame;
  /** Where in the app the capture was taken, shown on the frame. */
  where: string;
  alt: string;
  width: number;
  height: number;
  /** One line under the picture: what to look at, and any invented example in it. */
  note: string;
}

export function captureSrc(capture: Pick<Capture, 'file'>, scheme: 'light' | 'dark'): string {
  return `/assets/renor/r8/${capture.file}-${scheme}.webp`;
}

/** "Real screen · app.renor.app · captured 4 December 2026". */
export const CAPTURE_LINE = `Real screen · ${CAPTURE.host} · captured ${CAPTURE.label}`;

/** The same line on one phone-width row: "Real screen · 4 December 2026". */
export const CAPTURE_LINE_SHORT = `Real screen · ${CAPTURE.label}`;

export const CAPTURES = {
  dashboard: {
    file: 'dashboard',
    frame: 'desktop',
    where: 'Dashboard',
    alt: 'The Renor Dashboard on a computer: the orb above the question “What do you want to accomplish?”, a box to describe it, suggestions such as “A website for my business”, this week’s focus, and Next up: “Flowboard needs a look: a check did not pass.”',
    width: 1920,
    height: 1200,
    note: 'The Dashboard starts from the objective, and Next up says plainly when a check did not pass.',
  },
  code: {
    file: 'code',
    frame: 'desktop',
    where: 'Code AI',
    alt: 'Code AI with the Digital Bookshelf app open in a running preview. The Findings tab shows 2, and Fix Bug is filled in with the failed check: index.html scrolls sideways on a 390px phone because the page is 672px wide. A Run Fix Bug button waits below.',
    width: 1920,
    height: 1200,
    note: 'A check caught the app scrolling sideways on a phone; Fix Bug starts from that evidence.',
  },
  builder: {
    file: 'builder',
    frame: 'desktop',
    where: 'Website Builder',
    alt: 'The Website Builder with the Harbour Lane Bikes site in a live desktop preview. Above it: Site checks, all 7 checks passed, and Build receipt, 8 of 8 sections and 10 of 10 checks. Below it: a box to ask for a change, with suggestions such as “Make the header darker”.',
    width: 1920,
    height: 1200,
    note: INVENTED_EXAMPLES.harbour,
  },
  approval: {
    file: 'approval',
    frame: 'card',
    where: 'Approvals',
    alt: 'Renor’s Approvals panel: “Anything Renor paused to ask you, on any of your devices.” A request to save the note “Larkspur Cycles: spring service week” waits with Approve and Decline buttons.',
    width: 1120,
    height: 514,
    note: `Nothing was saved until it was approved. ${INVENTED_EXAMPLES.larkspur}`,
  },
  notes: {
    file: 'note-tasks',
    frame: 'desktop',
    where: 'Notes',
    alt: 'A Renor note titled “Larkspur Cycles: spring service week” with five points. After Make tasks, a banner reads “Tasks added from this note: 5.” with Open Tasks and Undo, and lists the five tasks.',
    width: 1440,
    height: 822,
    note: `Make tasks turned five lines of a note into five tasks, with Undo. ${INVENTED_EXAMPLES.larkspur}`,
  },
  projects: {
    file: 'projects',
    frame: 'desktop',
    where: 'Projects',
    alt: 'Renor Projects. At the top, Missions: “What should Renor achieve?” with the line “Renor plans it, builds drafts, checks them, and asks you before anything goes live.” and two finished missions, Crumb & Co (step 5 of 5, Done) and Spoke & Chain (step 7 of 7, Done). Below, a search for Harbour Lane shows two Harbour Lane Bikes websites, both Ready.',
    width: 1920,
    height: 920,
    note: `Missions and projects in one place, searchable, each with its real state. ${INVENTED_EXAMPLES.harbour}`,
  },
  phoneDashboard: {
    file: 'phone-dashboard',
    frame: 'phone',
    where: 'Dashboard on a phone',
    alt: 'The Renor Dashboard on a phone: “Good evening. Harbour Lane Bikes is in Website build. Here is the clearest move forward.”, Renor online, an Ask Renor button and the orb.',
    width: 780,
    height: 1688,
    note: 'The same workspace on a phone, picking up the active project.',
  },
  phone: {
    file: 'phone-tasks',
    frame: 'phone',
    where: 'Tasks on a phone',
    alt: 'Renor Tasks on a phone: the To Do column starts with “Open extra repair slots Tuesday to Thursday, 9:00-13:00” and “Order brake pads, inner tubes, and chain lube”, each linked to the note “Larkspur Cycles: spring service week”.',
    width: 780,
    height: 1688,
    note: `The tasks made from that note on the computer, opened on a phone. ${INVENTED_EXAMPLES.larkspur}`,
  },
} as const satisfies Record<string, Capture>;

/* ── The loop: how one objective moves through the workspace ───────────────────────────────── */

export interface LoopStage {
  id: 'understand' | 'coordinate' | 'execute' | 'verify' | 'continue';
  title: string;
  text: string;
}

export const LOOP: readonly LoopStage[] = [
  {
    id: 'understand',
    title: 'Plans the work',
    text: 'You say the outcome in your own words. Renor works out what it is (a question, a plan, a build or a change) and the steps it needs.',
  },
  {
    id: 'coordinate',
    title: 'Picks the right tool',
    text: 'Chat, Code AI, the Website Builder, Notes, Tasks, web research and your connections are one workspace, so each step goes to the tool that fits it.',
  },
  {
    id: 'execute',
    title: 'Acts, with your yes',
    text: 'It does the steps itself. Anything that changes your work, here or in an account you connected, waits for your approval, on any device.',
  },
  {
    id: 'verify',
    title: 'Verifies the outcome',
    text: 'Builds are checked against what you asked before they are called done, and a failed check is named, with the fix one click away.',
  },
  {
    id: 'continue',
    title: 'Shows the receipts',
    text: 'It says what it checked, what it did and what still waits on you. The work stays with your account, ready on every device.',
  },
];

/* ── Workflows: outcomes, each shown in a real capture ─────────────────────────────────────── */

export interface Workflow {
  /** The deep link: /renor#build-app. */
  id: string;
  /** Older anchors that should land here (/renor#code-ai from the Guide and the old tour). */
  aliases: readonly string[];
  /** Short tab label. */
  label: string;
  /** The outcome, as the panel heading. */
  title: string;
  text: string;
  /** What happened in the capture, in order. */
  steps: readonly [string, string, string];
  /**
   * Registry ids, the core capability first: its status is the workflow's status. Ids the
   * registry does not list are skipped, so a capability appears the day the registry has it.
   */
  capabilities: readonly string[];
  capture: Capture;
  /** A second, smaller capture beside the first (the phone in the continuity workflow). */
  companion?: Capture;
}

export const WORKFLOWS: readonly Workflow[] = [
  {
    id: 'build-app',
    aliases: ['code-ai', 'code'],
    label: 'Build an app',
    title: 'Describe an app. Get one that runs, with its problems named.',
    text: 'Code AI writes the files, runs them in a live preview and checks the result against what you asked for. When a check fails, it says which one and why, and Fix Bug starts from that evidence instead of a guess.',
    steps: [
      'Built from a plain-language brief, across several files',
      'Checked in the running preview: a phone-width check failed',
      'Fix Bug opened with the failed check already filled in',
    ],
    capabilities: ['code-build', 'code-preview', 'code-verify', 'code-modes', 'code-computer'],
    capture: CAPTURES.code,
  },
  {
    id: 'website',
    aliases: ['website-builder', 'builder'],
    label: 'Create a website',
    title: 'A website written from your own facts, then improved by asking.',
    text: 'The Website Builder turns your real services, prices and hours into a responsive site, checks every section, and takes changes in plain words: “make the header darker”.',
    steps: [
      'Written from the business’s own details, nothing invented',
      'Site checks: all 7 passed, with a build receipt',
      'Changes asked for in plain words, one section at a time',
    ],
    capabilities: ['builder-facts', 'builder-preview', 'builder-export', 'builder-publish'],
    capture: CAPTURES.builder,
  },
  {
    id: 'workspace',
    aliases: ['project-office', 'projects'],
    label: 'Projects, notes, tasks',
    title: 'Your work stays together, and picks up where it stopped.',
    text: 'Every site and app you make lands in Projects with its real state, beside your notes and tasks. Nothing starts from zero: open a project and it reopens in the right place.',
    steps: [
      'Every website and app in one searchable place',
      'Each shows where it really stands: Ready, Done, Needs a look',
      'Notes and tasks sit in the same workspace as the builds',
    ],
    capabilities: [
      'workspace-projects',
      'workspace-notes',
      'workspace-tasks',
      'workspace-dashboard',
    ],
    capture: CAPTURES.projects,
  },
  {
    id: 'continuity',
    aliases: ['access', 'devices', 'notes-tasks'],
    label: 'Desk to phone',
    title: 'Write it at the desk. Act on it from your phone.',
    text: 'Renor runs in the browser on your computer and your phone, signed in to the same account. A note became five tasks at the desk, and the same tasks, linked to that note, were waiting when we opened Tasks on a phone.',
    steps: [
      'A plan written as a note on a computer',
      'Make tasks: five lines became five tasks, with Undo',
      'The same tasks on a phone, linked to the note',
    ],
    capabilities: ['access-browser', 'workspace-tasks', 'chat-phone', 'workspace-mac'],
    capture: CAPTURES.notes,
    companion: CAPTURES.phone,
  },
  {
    id: 'approvals',
    aliases: ['chat-ai', 'chat'],
    label: 'Approvals',
    title: 'It asks before it acts.',
    text: 'When a request would save, send, publish, delete or spend, Renor pauses and asks. Approvals wait in one place, on any of your devices, and nothing happens until you say yes.',
    steps: [
      'Asked in Chat to save a note',
      'Paused before saving anything, with Approve and Decline',
      'Approve or Decline, from any device',
    ],
    capabilities: ['chat-actions', 'chat-github', 'code-publish', 'chat-build'],
    capture: CAPTURES.approval,
  },
];

/**
 * A workflow's text split after its first sentence. Phones show only the lead, because the
 * capture's own caption repeats the rest; larger screens show the whole text.
 */
export function leadSentence(text: string): { lead: string; rest: string } {
  const match = /^(.+?[.!?][”’"]?)\s+(\S[\s\S]*)$/.exec(text);
  return match?.[1] && match[2] ? { lead: match[1], rest: match[2] } : { lead: text, rest: '' };
}

/** The workflow a hash lands on (#build-app, or an older anchor like #code-ai), or null. */
export function workflowIndexFromHash(hash: string): number | null {
  const id = hash.replace(/^#/, '').trim().toLowerCase();
  if (!id) return null;
  const index = WORKFLOWS.findIndex(
    (workflow) => workflow.id === id || workflow.aliases.includes(id),
  );
  return index === -1 ? null : index;
}

/* ── Statuses, read from the registry ──────────────────────────────────────────────────────── */

/** The registry entries for these ids, in the order given; ids it does not list are skipped. */
export function registryCapabilities(ids: readonly string[]): Capability[] {
  return ids.flatMap((id) => CAPABILITIES.find((capability) => capability.id === id) ?? []);
}

/** A workflow's status: its first capability the registry lists (the core one). */
export function workflowStatus(workflow: Pick<Workflow, 'capabilities'>): CapabilityStatus {
  return registryCapabilities(workflow.capabilities)[0]?.status ?? 'planned';
}

/** Capabilities most available first, keeping the given order within a status. */
export function byAvailability(items: readonly Capability[]): Capability[] {
  return [...items].sort(
    (a, b) => CAPABILITY_STATUS_ORDER.indexOf(a.status) - CAPABILITY_STATUS_ORDER.indexOf(b.status),
  );
}

/* ── Receipts: quoted from the captures ────────────────────────────────────────────────────── */

export interface Receipt {
  /** The room of the app the words appear in. */
  room: string;
  /** The test project on that screen and what it is, in our words; null when none is named. */
  project: { name: string; what: string } | null;
  /** The words, exactly as they appear on screen. */
  quote: string;
  /** What it shows, in one line. */
  meaning: string;
  capture: Capture;
}

export const RECEIPTS: readonly Receipt[] = [
  {
    room: 'Website Builder',
    project: {
      name: 'Harbour Lane Bikes',
      what: 'an invented bike shop, built to test the Builder',
    },
    quote: 'All 7 checks passed · 8/8 sections · 10/10 checks',
    meaning: 'A site is checked section by section before it is offered for publishing.',
    capture: CAPTURES.builder,
  },
  {
    room: 'Code AI',
    project: { name: 'Digital Bookshelf', what: 'a small app we asked Code AI to build as a test' },
    quote: 'index.html scrolls sideways on a 390px phone: the page is 672px wide',
    meaning: 'Checks catch real problems in the running app, and say exactly where.',
    capture: CAPTURES.code,
  },
  {
    room: 'Notes',
    project: {
      name: 'Larkspur Cycles',
      what: 'an invented bike shop, used to test Notes and Tasks',
    },
    quote: 'Tasks added from this note: 5.',
    meaning: 'An action says what it did, and offers Undo beside it.',
    capture: CAPTURES.notes,
  },
  {
    room: 'Chat · Approvals',
    project: null,
    quote: 'Anything Renor paused to ask you, on any of your devices.',
    meaning: 'A consequential step waits in one place until you approve or decline it.',
    capture: CAPTURES.approval,
  },
];

/* ── Today, and direction ──────────────────────────────────────────────────────────────────── */

/** What the registry says is in the app today: live and preview, by count. */
export function todayCounts(capabilities: readonly Capability[] = CAPABILITIES): {
  live: number;
  preview: number;
  planned: number;
} {
  const counts = { live: 0, preview: 0, planned: 0 };
  for (const capability of capabilities) counts[capability.status] += 1;
  return counts;
}

/** Direction: everything the registry lists as planned. Never shown as available. */
export function direction(capabilities: readonly Capability[] = CAPABILITIES): Capability[] {
  return capabilities.filter((capability) => capability.status === 'planned');
}
