// @polsia:user-owned — what Renor can do today, each with its honest status.
//
// The single source for /renor/capabilities and for the `featureList` in Renor's structured data
// (src/lib/business/search-identity.ts), so search engines read the same claims people do.
//
// Checked against production's own capability manifest (app.renor.app/capabilities.json, saved in
// app-capabilities.snapshot.json by `npm run sync:app-snapshot`) on 15 December 2026. Release 9's
// changes apply through release-9.ts. Every status here must agree with the snapshot:
// tests/unit/app-sync.test.ts fails on a contradiction (docs/release-sync.md). At request time the
// pages also cap each status at what production says now (live-release.ts), so a release that
// lowers a status shows lowered before this file is updated.
// Statuses:
//   live     in the app today, for everyone. How far it has been proven (a real run in production
//            or on a preview, a partial run, or automated tests) is read from the app's own
//            records and shown beside it (proof.ts). Until 16 December 2026 this said "has passed
//            a real run", which six live lines did not have (tests/unit/proof.test.tsx);
//   preview  in the app and usable, still being proven: new in this release, proven so far only
//            by scripted tests, or a real run that was partial;
//   planned  not in the app yet, whether designed or built and waiting for review.
// tests/unit/capabilities.test.ts fails the build if a status falls outside these three, a planned
// item reads as available, or a status here contradicts the /renor feature cards (launch.ts).
import { STATUS, type StatusKey } from '@/lib/business/ecosystem';
import { FREE_FOR_EVERYONE, LIFETIME_PRICE, PAID_PLANS_NOTICE, PLANS } from '@/lib/business/plans';
import { RELEASE_9_LIVE, withRelease9Capabilities } from '@/lib/business/release-9';

export type CapabilityStatus = Extract<StatusKey, 'live' | 'preview' | 'planned'>;

/** Display order, most available first. */
export const CAPABILITY_STATUS_ORDER: readonly CapabilityStatus[] = ['live', 'preview', 'planned'];

/** What each status means on this page. Labels and badge tones come from the site's STATUS. */
export const CAPABILITY_STATUS: Record<CapabilityStatus, { label: string; description: string }> = {
  live: {
    label: STATUS.live.label,
    description: 'In the Renor app today, for everyone. How far it is proven is shown beside it.',
  },
  preview: {
    label: STATUS.preview.label,
    description: 'In the app and usable, still being proven in daily use.',
  },
  planned: {
    label: STATUS.planned.label,
    description: 'Not in the app yet, so you cannot use it today.',
  },
};

/**
 * When, and against what, every status below was last checked: the committed snapshot's release
 * (tests/unit/app-sync.test.ts fails if the two differ). It records what the statuses were checked
 * against and is never shown as the release live now; pages read that from production
 * (live-release.ts). Kept as a literal so client bundles do not carry the whole snapshot.
 */
export const CAPABILITIES_CHECKED = {
  iso: '2026-12-22',
  label: '22 December 2026',
  release: 'Release 11',
} as const;

export type CapabilityAreaId =
  | 'chat'
  | 'code'
  | 'builder'
  | 'workspace'
  | 'voice'
  | 'youtube'
  | 'models'
  | 'computer'
  | 'access';

export type CapabilityIcon =
  | 'chat'
  | 'code'
  | 'globe'
  | 'folder'
  | 'mic'
  | 'video'
  | 'cpu'
  | 'laptop'
  | 'key';

export interface CapabilityArea {
  id: CapabilityAreaId;
  name: string;
  summary: string;
  icon: CapabilityIcon;
  /** The area's own address in the Renor app, opened at RENOR_APP_ADDRESS. */
  room: { path: string; label: string };
  /** The main known limit, said plainly. */
  limit: string;
}

export interface Capability {
  id: string;
  area: CapabilityAreaId;
  name: string;
  text: string;
  status: CapabilityStatus;
  /** The /renor feature card (launch.ts FEATURES) this belongs to; the tests keep them in step. */
  feature?: string;
  /**
   * The ids in the app's own capability manifest that this line stands for
   * (app-capabilities.snapshot.json). tests/unit/app-sync.test.ts compares statuses by these ids.
   * Absent: a site-only line the app manifest does not list.
   */
  appIds?: readonly string[];
}

const paidPlans = PLANS.filter((plan) => plan.state !== 'open');
const freePlan = PLANS.find((plan) => plan.state === 'open');
/** "proposed prices of " while any paid price still awaits approval; nothing once approved. */
const pricePrefix = paidPlans.some((plan) => (plan.price.status as string) === 'proposed')
  ? 'proposed prices of '
  : '';

/** "Pro, Plus and Max", from the plans list. */
function listOf(items: readonly string[]): string {
  return items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/**
 * The Renor app's own address: what this page links to and what search engines are told.
 * Checked on 31 October 2026: it serves the app (every room's address answers) and Google sign-in
 * returns there. The rest of the site's "Open Renor" links follow RENOR_APP_URL, which PR #17
 * moves to this same address; until then they open the older founderlab-ai01.vercel.app, which
 * serves the same app. tests/unit/capabilities.test.ts keeps the two in step.
 */
export const RENOR_APP_ADDRESS = 'https://app.renor.app';

/** The Renor app's host as people type it: "app.renor.app". */
export const RENOR_APP_HOST = new URL(RENOR_APP_ADDRESS).host;

const BASE_CAPABILITY_AREAS: readonly CapabilityArea[] = [
  {
    id: 'chat',
    name: 'Chat',
    summary:
      'Ask, research and plan in one conversation with the model you choose. Chat can act in the app for you, and when you ask it to build, it hands the work to the right room.',
    icon: 'chat',
    room: { path: '/chat', label: 'Open Chat' },
    limit:
      'Answers are only as strong as the model behind them. The free models available by default handle files and tools well, but are not yet at the level of the strongest assistants on hard reasoning.',
  },
  {
    id: 'code',
    name: 'Code AI',
    summary:
      'Describe an app or a game, or paste code. Code AI writes the files, runs them in a live preview and checks the result against your brief.',
    icon: 'code',
    room: { path: '/code', label: 'Open Code AI' },
    limit:
      'Proven on small and medium apps, not yet on large multi-feature projects. Python runs the standard library only, and publishing goes to GitHub Pages only.',
  },
  {
    id: 'builder',
    name: 'Website Builder',
    summary:
      'Turn a clear brief into a responsive website, written from your own facts, that you can preview, edit and export.',
    icon: 'globe',
    room: { path: '/builder', label: 'Open the Website Builder' },
    limit:
      'Photos are the ones you add: there is no stock library. Publishing to a public address is not set up yet, and every detail is worth checking before you publish.',
  },
  {
    id: 'workspace',
    name: 'Projects, notes and tasks',
    summary:
      'What you make stays together, so work never starts from zero: every site and app, your notes and your tasks, one click from the Dashboard.',
    icon: 'folder',
    room: { path: '/projects', label: 'Open Projects' },
    limit:
      'Reminders, remembered facts, tidy names, notifications and the Notes and Tasks actions are still being proven in daily use.',
  },
  {
    id: 'voice',
    name: 'Voice',
    summary:
      'Talk to Renor and hear it answer. One voice setting covers read-aloud, live calls and the wake word.',
    icon: 'mic',
    room: { path: '/chat', label: 'Try it in Chat' },
    limit:
      'The free voices download once (about 90 MB) and run on your device. On a slow device, its own system voice reads instead, and the free male voices are less natural than the female ones. On Safari, read aloud is not reliable in the current release.',
  },
  {
    id: 'youtube',
    name: 'YouTube Studio',
    summary: 'Turn a long video into short clips that are ready to post.',
    icon: 'video',
    room: { path: '/youtube', label: 'Open YouTube Studio' },
    limit:
      'Still being proven on real channels: check every clip, caption and title before you post.',
  },
  {
    id: 'models',
    name: 'Models and keys',
    summary:
      'Use the models available in Renor, or connect your own provider and key. You choose per conversation.',
    icon: 'cpu',
    room: { path: '/settings/ai', label: 'Open AI settings' },
    limit:
      'Not every provider has been tested with a real key yet, Composio has not yet been tested against the real service, and choosing an OmniRoute model from the picker is not reliable in the current release.',
  },
  {
    id: 'computer',
    name: 'Your Mac and agents',
    summary:
      'Hand Renor long jobs and let them keep going: a paired Mac works in the background, several agents split the work, and a step that needs your yes waits for you on any device.',
    icon: 'laptop',
    room: { path: '/settings/ai', label: 'Pair a Mac in Settings' },
    limit:
      'Background jobs need a paired Mac that is switched on and online; no other computer can be paired yet. Pairing and keeping phone and Mac in step are still being proven: some Macs have needed pairing again.',
  },
  {
    id: 'access',
    name: 'Access and plans',
    summary:
      'Renor runs in your browser. Start free with email, Google or GitHub, and always see where your AI credits stand.',
    icon: 'key',
    room: { path: '/plans', label: 'See your plan' },
    limit: PAID_PLANS_NOTICE,
  },
];

/** Every room. */
export const CAPABILITY_AREAS: readonly CapabilityArea[] = BASE_CAPABILITY_AREAS;

const BASE_CAPABILITIES: readonly Capability[] = [
  /* ── Chat ─────────────────────────────────────────────────────────── */
  {
    id: 'chat-conversations',
    area: 'chat',
    name: 'Conversations with the model you choose',
    text: 'Ask, plan and decide in one thread. Every reply is labelled with the model that answered it.',
    status: 'live',
    appIds: ['chat.conversation'],
    feature: 'chat',
  },
  {
    id: 'chat-files',
    area: 'chat',
    name: 'Files, images and PDFs',
    text: 'Attach images, PDFs, Word documents and long text, then keep asking about them later in the conversation.',
    status: 'live',
    appIds: ['chat.files'],
    feature: 'chat',
  },
  {
    id: 'chat-research',
    area: 'chat',
    name: 'Web research with sources',
    text: 'Ask about something current and Renor reads the web, then answers with the sources it used. Results, office holders, release dates and prices are checked without being asked; with no search set up, it says so instead of guessing.',
    status: 'preview',
    appIds: ['chat.web-research'],
    feature: 'research',
  },
  {
    id: 'chat-build',
    area: 'chat',
    name: 'From conversation to build',
    text: '“Build me a website for my bakery” starts the Website Builder with your brief. “Test my app” opens it in Code AI’s preview.',
    status: 'preview',
  },
  {
    id: 'chat-memory',
    area: 'chat',
    name: 'Memory you control',
    text: 'Ask Renor to remember a fact about you or your work, and to forget it again.',
    status: 'preview',
    appIds: ['chat.memory'],
    feature: 'chat',
  },
  {
    id: 'chat-actions',
    area: 'chat',
    name: 'Renor acts in the app',
    text: 'Ask Chat to open a room or a project, change the appearance, check whether a published site is up or make a share link, and it does it. Anything that changes your work asks first.',
    status: 'preview',
    appIds: ['chat.app-actions'],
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
    id: 'chat-github',
    area: 'chat',
    name: 'GitHub pull requests from Chat',
    text: 'Inspect a repository and open a pull request from a conversation. Nothing changes until you approve it.',
    status: 'preview',
    feature: 'github',
  },

  /* ── Code AI ──────────────────────────────────────────────────────── */
  {
    id: 'code-build',
    area: 'code',
    name: 'Multi-file apps and games',
    text: 'Builds web apps and games across several files from a plain-language brief, and picks a build back up when a provider limit pauses it.',
    status: 'live',
    appIds: ['code.multi-file'],
    feature: 'code',
  },
  {
    id: 'code-preview',
    area: 'code',
    name: 'Live preview',
    text: 'The app runs as it is written, in an isolated preview with its console beside it.',
    status: 'live',
    feature: 'code',
  },
  {
    id: 'code-verify',
    area: 'code',
    name: 'Checked against your brief',
    text: 'A build is checked against what you asked for before it is called done. A failed check says which one, with Fix it one click away.',
    status: 'live',
    appIds: ['code.brief-check'],
    feature: 'code',
  },
  {
    id: 'code-keep-working',
    area: 'code',
    name: 'A working app stays working',
    text: 'A change that breaks an app that was working is put back, so you never lose the version that ran.',
    status: 'preview',
    appIds: ['code.keeps-working'],
  },
  {
    id: 'code-python',
    area: 'code',
    name: 'Python in your browser',
    text: 'Runs Python inside Code AI: sandboxed, with no network access, a time limit and a Stop button.',
    status: 'live',
    feature: 'code',
  },
  {
    id: 'code-modes',
    area: 'code',
    name: 'Fix Bug, Truth Audit, Improve, Explain and Tests',
    text: 'One click to repair a bug, audit what the code really does, improve its design, features or speed, explain it, or write its tests.',
    status: 'preview',
    appIds: ['code.repair'],
    feature: 'code',
  },
  {
    id: 'code-computer',
    area: 'code',
    name: 'Renor Computer in the preview',
    text: 'Say what to check (“play a round and tell me if scoring works”) and Renor clicks, types and tests the running app, step by step. Take control or stop at any moment; it never types passwords or payment details.',
    status: 'preview',
    appIds: ['computer.in-app'],
  },
  {
    id: 'code-projects',
    area: 'code',
    name: 'Projects with their own link',
    text: 'Every Code AI project has its own address, versions you can go back to, and a backup to your account.',
    status: 'preview',
  },
  {
    id: 'code-publish',
    area: 'code',
    name: 'Publish to GitHub Pages',
    text: 'Put a finished app on GitHub Pages from Code AI with your GitHub account, after you confirm. Only the exact files that passed the checks are published.',
    status: 'preview',
  },

  /* ── Website Builder ──────────────────────────────────────────────── */
  {
    id: 'builder-facts',
    area: 'builder',
    name: 'Websites from your own facts',
    text: 'Puts your real prices, opening hours, address and services on the page. Anything you leave out stays general rather than invented.',
    status: 'live',
    appIds: ['builder.site-from-facts'],
    feature: 'builder',
  },
  {
    id: 'builder-preview',
    area: 'builder',
    name: 'Live preview and section edits',
    text: 'Watch the site fill in as each file arrives, preview it at desktop, tablet and phone sizes, and change one section at a time.',
    status: 'live',
    feature: 'builder',
  },
  {
    id: 'builder-export',
    area: 'builder',
    name: 'Export as a ZIP',
    text: 'Download the finished site as plain files you can host anywhere.',
    status: 'live',
    appIds: ['builder.export-zip'],
    feature: 'builder',
  },
  {
    id: 'builder-forms',
    area: 'builder',
    name: 'Forms that work',
    text: 'Booking, sign-up and order forms that open your visitor’s email app, addressed to you, with every field filled in. Order forms add up a live total from your own prices.',
    status: 'preview',
    appIds: ['builder.forms'],
  },
  {
    id: 'builder-design',
    area: 'builder',
    name: 'A look that fits the brief',
    text: 'Takes its design direction from the tone of your brief, in your colours, with your own photos where you add them, never stock photos.',
    status: 'preview',
    feature: 'builder',
  },
  {
    id: 'builder-status',
    area: 'builder',
    name: 'Real website statuses',
    text: 'Each website’s card says where it really stands, and Chat can check whether a published site is up.',
    status: 'preview',
  },
  {
    id: 'builder-publish',
    area: 'builder',
    name: 'One-click publishing',
    text: 'Put a site on a public address straight from the Builder. Today you export a ZIP and host it yourself.',
    status: 'planned',
    appIds: ['builder.one-click-publish'],
    feature: 'publishing',
  },

  /* ── Projects, notes and tasks ────────────────────────────────────── */
  {
    id: 'workspace-projects',
    area: 'workspace',
    name: 'Projects room',
    text: 'Every site and app you make, in one place. Search, filter, rename, reopen in the right room, or delete with a confirmation.',
    status: 'live',
    appIds: ['workspace.projects-notes-tasks'],
    feature: 'projects',
  },
  {
    id: 'workspace-dashboard',
    area: 'workspace',
    name: 'Dashboard',
    text: 'Your active project one click away, with today’s focus, what is next and recent activity.',
    status: 'live',
  },
  {
    id: 'workspace-notes',
    area: 'workspace',
    name: 'Notes',
    text: 'Notes with titles, tags and search, kept beside the work they belong to.',
    status: 'live',
    appIds: ['workspace.projects-notes-tasks'],
    feature: 'notes-tasks',
  },
  {
    id: 'workspace-tasks',
    area: 'workspace',
    name: 'Tasks with real deadlines',
    text: 'Tasks with a due date and time, added by you or created from a reminder in Chat.',
    status: 'live',
    appIds: ['workspace.projects-notes-tasks'],
    feature: 'notes-tasks',
  },
  {
    id: 'workspace-notes-ai',
    area: 'workspace',
    name: 'Notes that act',
    text: 'Summarise a note, tidy it up, continue your writing or make tasks from it, each with Undo.',
    status: 'preview',
    appIds: ['workspace.notes-ai'],
    feature: 'notes-tasks',
  },
  {
    id: 'workspace-tasks-plan',
    area: 'workspace',
    name: 'Goals into dated steps',
    text: 'Give Tasks a goal and it turns it into dated steps you can work through.',
    status: 'preview',
    appIds: ['workspace.goal-steps'],
    feature: 'notes-tasks',
  },
  {
    id: 'workspace-reminders',
    area: 'workspace',
    name: 'Reminders from Chat',
    text: '“Remind me to call Sam tomorrow at 5” becomes a task due at 17:00.',
    status: 'preview',
    appIds: ['workspace.reminders'],
    feature: 'notes-tasks',
  },

  {
    id: 'workspace-export',
    area: 'workspace',
    name: 'Export and import everything',
    text: 'One file with your notes, tasks, chats, projects and memory. Import shows what is new before it writes anything. Keys and tokens are never in the file.',
    status: 'preview',
    appIds: ['workspace.export-import'],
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

  /* ── Voice ────────────────────────────────────────────────────────── */
  {
    id: 'voice-read-aloud',
    area: 'voice',
    name: 'Six free voices',
    text: 'Answers read aloud in three female and three male natural voices, American and British. They run on your device, with no usage limit, and each has its own preview.',
    status: 'live',
    appIds: ['voice.read-aloud'],
    feature: 'voice',
  },
  {
    id: 'voice-dictation',
    area: 'voice',
    name: 'Dictation',
    text: 'Speak instead of typing. Renor waits for you to finish a thought.',
    status: 'preview',
    appIds: ['voice.dictation'],
    feature: 'voice',
  },
  {
    id: 'voice-call',
    area: 'voice',
    name: 'Live call',
    text: 'Talk it through out loud. Renor starts speaking from the first sentence of its answer, follows the language you speak, shows its whole answer on the call card, and carries on when an AI provider drops out.',
    status: 'preview',
    appIds: ['voice.live-call'],
    feature: 'voice',
  },
  {
    id: 'voice-wake',
    area: 'voice',
    name: '“Hey Renor”',
    text: 'Say “Hey Renor” to start talking without touching the screen.',
    status: 'preview',
    appIds: ['voice.wake-phrase'],
    feature: 'voice',
  },

  /* ── YouTube Studio ───────────────────────────────────────────────── */
  {
    id: 'youtube-clips',
    area: 'youtube',
    name: 'Short clips from long videos',
    text: 'Finds strong moments in a video and turns them into short clips with captions, titles and hashtags.',
    status: 'preview',
    appIds: ['youtube.short-clips'],
    feature: 'youtube',
  },

  /* ── Models and keys ──────────────────────────────────────────────── */
  {
    id: 'models-choice',
    area: 'models',
    name: 'Your choice of model',
    text: 'Gemini, Groq, OpenRouter, Claude, OpenAI, xAI Grok, a local Ollama, OmniRoute or any OpenAI-compatible endpoint.',
    status: 'live',
    appIds: ['models.local'],
    feature: 'models',
  },
  {
    id: 'models-picker',
    area: 'models',
    name: 'A model picker in every room',
    text: 'Choose the model for Code AI or the Website Builder, for that room or for every room.',
    status: 'live',
    appIds: ['models.room-picker'],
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
    id: 'models-own-key',
    area: 'models',
    name: 'Bring your own key',
    text: 'Add your own key for OpenAI, Anthropic, Gemini, Groq, OpenRouter or xAI, and Renor uses it for your requests. Free for everyone: an answer from your own key uses no credits.',
    status: 'preview',
    appIds: ['models.own-keys'],
    feature: 'models',
  },
  {
    id: 'models-paste-key',
    area: 'models',
    name: 'Paste any key',
    text: 'Paste a key from a supported provider and Renor recognises which one it is, checks it without spending anything, and keeps it only if it works. Built and in review, not in the app yet.',
    status: 'planned',
    appIds: ['chat.key-card'],
  },

  /* ── Your Mac and agents ──────────────────────────────────────────── */
  {
    id: 'code-computer-engine',
    area: 'computer',
    name: 'Renor Computer on your Mac',
    text: 'Pair a Mac in Settings with a one-time code and it works on long jobs in the background, even with every tab closed. A full Chrome on your own machine that you can watch and take over is still in development.',
    status: 'preview',
    appIds: ['computer.own-mac', 'continuity.mac-pairing', 'agents.background'],
    feature: 'mac',
  },
  {
    id: 'code-agents',
    area: 'computer',
    name: 'Several agents at once',
    text: 'Code AI, the Website Builder and research split independent work across up to four agents, and Stop reaches every one of them.',
    status: 'preview',
    appIds: ['agents.parallel'],
    feature: 'agents',
  },
  {
    id: 'computer-approvals',
    area: 'computer',
    name: 'Approvals on any device',
    text: 'A step that needs your yes waits for your approval, and you can give it from any device you are signed in on.',
    status: 'preview',
    appIds: ['access.approvals-any-device'],
    feature: 'mac',
  },
  {
    id: 'computer-continuity',
    area: 'computer',
    name: 'Phone and computer in step',
    text: 'What you say in Chat on your phone shows on your computer within seconds, and the other way round.',
    status: 'preview',
    appIds: ['continuity.live-sync'],
  },

  /* ── Access and plans ─────────────────────────────────────────────── */
  {
    id: 'access-browser',
    area: 'access',
    name: 'Runs in your browser',
    text: `Open Renor at ${RENOR_APP_HOST} on a computer or a phone. There is nothing to install, and older Renor addresses forward there.`,
    status: 'live',
  },
  {
    id: 'access-account',
    area: 'access',
    name: 'Free account',
    text: `Sign up with your email and a password, or continue with Google or GitHub. ${freePlan?.name ?? 'Free'} is ${freePlan?.price.label ?? '£0'} a month, with no card. ${FREE_FOR_EVERYONE.summary}`,
    status: 'live',
  },
  {
    id: 'access-free-core',
    area: 'access',
    name: 'Free for everyone',
    text: `${FREE_FOR_EVERYONE.summary} ${FREE_FOR_EVERYONE.note} When a free key reaches its limit, Renor waits for it instead of stopping.`,
    status: 'live',
    appIds: ['billing.free'],
  },
  {
    id: 'access-guides',
    area: 'access',
    name: 'Step-by-step guides',
    text: 'Short guides from a new account to your first build, choosing a model and keeping API keys safe. Readable without an account.',
    status: 'live',
  },
  {
    id: 'access-usage',
    area: 'access',
    name: 'Plan and usage',
    text: 'Settings shows your weekly AI credits, when they reset and where they went.',
    status: 'preview',
    feature: 'usage',
  },
  {
    id: 'access-paid-plans',
    area: 'access',
    name: 'Paid plans',
    text: `Lifetime, one payment of ${LIFETIME_PRICE.label} with no renewal for Code AI and the Website Builder without the weekly limit, more projects, background jobs on your Mac and agents working in parallel, and the monthly plans ${listOf(paidPlans.map((plan) => plan.name))} at ${pricePrefix}${listOf(paidPlans.map((plan) => plan.price.label))} a month, which are paused. Not on sale yet: there is no checkout, and nothing can be bought or charged.`,
    status: 'planned',
    appIds: ['billing.paid-plans'],
    feature: 'billing',
  },
  {
    id: 'access-desktop',
    area: 'access',
    name: 'Renor for desktop',
    text: 'A desktop build exists in development. A download appears only after verified release files and a security review.',
    status: 'planned',
    appIds: ['computer.desktop-app'],
    feature: 'desktop',
  },
  {
    id: 'access-extensions',
    area: 'access',
    name: 'Plugin Store extensions',
    text: 'Add-ons for Renor, sold through the Renor Plugin Store once it opens.',
    status: 'planned',
    feature: 'extensions',
  },
];

/** Every capability, with Release 9's changes once its switch is on. */
export const CAPABILITIES: readonly Capability[] = withRelease9Capabilities(
  BASE_CAPABILITIES,
  RELEASE_9_LIVE,
);

/** The capabilities in one area, most available first. */
export function capabilitiesIn(area: CapabilityAreaId): Capability[] {
  return CAPABILITIES.filter((capability) => capability.area === area).sort(
    (a, b) => CAPABILITY_STATUS_ORDER.indexOf(a.status) - CAPABILITY_STATUS_ORDER.indexOf(b.status),
  );
}

/** How many capabilities carry each status. */
export function statusCounts(
  items: readonly Capability[] = CAPABILITIES,
): Record<CapabilityStatus, number> {
  const counts: Record<CapabilityStatus, number> = { live: 0, preview: 0, planned: 0 };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

/** What people can use today (live and preview), by name: never anything planned. */
export function usableCapabilityNames(): string[] {
  return CAPABILITIES.filter((capability) => capability.status !== 'planned').map(
    (capability) => capability.name,
  );
}

/** An area's room in the Renor app, as a full URL. */
export function roomUrl(area: Pick<CapabilityArea, 'room'>): string {
  return `${RENOR_APP_ADDRESS}${area.room.path}`;
}

/** The public page that lists every capability. */
export const CAPABILITIES_PATH = '/renor/capabilities';
