// @polsia:user-owned — the English source for every translated string on the site.
//
// English is the source text. The other languages (one file each beside this one) were
// drafted by machine from it and have not been reviewed by a native speaker yet; docs/i18n.md
// says so, and the translated pages say so too. Product names are never translated: Renor,
// FounderLab, Code AI, Website Builder, Plugin Store, Renor Labs, Zero to Proof.
//
// `chrome` is the header, footer and language switcher (a client bundle, kept small).
// `home` is the translated home page (server only).

/** Navigation labels by their English label in src/lib/nav.ts. A missing label stays English. */
export type NavLabels = Partial<Record<string, string>>;

export interface ChromeMessages {
  skipToContent: string;
  /** Accessible name of the brand link: "Renor home". */
  homeLabel: string;
  openMenu: string;
  /** Screen-reader suffix on links that open a new tab. */
  newTab: string;
  more: string;
  /** The switcher's accessible name and heading. */
  language: string;
  /** Under the list: what is translated so far. */
  scope: string;
  /** On a page that has no translation yet. */
  englishOnly: string;
  footerBlurb: string;
  followAndShop: string;
  inPreview: string;
  byCompany: string;
  email: string;
  nav: NavLabels;
}

export interface HomeMessages {
  metaTitle: string;
  metaDescription: string;
  /** The positioning line, split so the accent can sit anywhere in the sentence. */
  heroBefore: string;
  heroAccent: string;
  heroAfter: string;
  heroLede: string;
  openRenor: string;
  seeHow: string;
  startNote: string;
  statusLink: string;
  /** After a link to a page that is only in English. */
  inEnglish: string;
  stageCaption: string;
  /** Captures show the app's English interface. */
  screensNote: string;
  loopEyebrow: string;
  loopTitle: string;
  loopLede: string;
  loop: Record<'understand' | 'coordinate' | 'execute' | 'verify' | 'continue', LoopCopy>;
  workEyebrow: string;
  workTitle: string;
  /** {host}, {release} and {date} are filled in. */
  workLede: string;
  workflows: Record<
    'build-app' | 'website' | 'workspace' | 'continuity' | 'approvals',
    WorkflowCopy
  >;
  status: Record<'live' | 'preview' | 'planned', string>;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaAccent: string;
  ctaLede: string;
  becomeTester: string;
  machineNote: string;
}

export interface LoopCopy {
  title: string;
  text: string;
}

export interface WorkflowCopy {
  label: string;
  title: string;
  text: string;
}

export const chrome: ChromeMessages = {
  skipToContent: 'Skip to content',
  homeLabel: 'Renor home',
  openMenu: 'Open menu',
  newTab: '(opens in a new tab)',
  more: 'More',
  language: 'Language',
  scope:
    'The home, product, plans and about pages and the menus are translated. Other pages are in English for now.',
  englishOnly: 'This page is in English only. Another language opens its translated home page.',
  footerBlurb:
    'FounderLab builds Renor, the AI workspace for chat, code, websites and projects, alongside the Renor Plugin Store and Zero to Proof, our build in public. Every product shows its real status.',
  followAndShop: 'Follow and shop',
  inPreview: 'Renor is in preview.',
  byCompany: 'by FounderLab',
  email: 'Email',
  nav: {},
};

export const home: HomeMessages = {
  metaTitle: 'Renor by FounderLab — your intelligent workspace for building, managing and growing',
  metaDescription:
    'Renor is an AI workspace by FounderLab. Tell it what you want done: it plans the work, asks before anything consequential, checks the result, and keeps it ready on your computer and your phone.',
  heroBefore: 'Your intelligent workspace for ',
  heroAccent: 'building, managing and growing.',
  heroAfter: '',
  heroLede:
    'Tell Renor what you want done. It plans the work, asks before anything consequential, checks the result, and keeps it ready on your computer and your phone.',
  openRenor: 'Open Renor',
  seeHow: 'See how it works',
  startNote: 'Free to start, in your browser. Renor is in preview.',
  statusLink: 'Every feature’s status',
  inEnglish: 'in English',
  stageCaption: 'The Dashboard on a computer and on a phone, one account.',
  screensNote: 'Screens show the app in English.',
  loopEyebrow: 'One connected workspace',
  loopTitle: 'Not a set of tools. One workspace that carries the work through.',
  loopLede:
    'Every objective moves through the same five steps, whichever part of Renor does the work. Steps that need your yes wait for your approval, on any device.',
  loop: {
    understand: {
      title: 'Understands the objective',
      text: 'You say what you want in your own words. Renor works out whether it is a question, a plan, a build or a change.',
    },
    coordinate: {
      title: 'Coordinates the work',
      text: 'Chat, Code AI, the Website Builder, Notes and Tasks are parts of one workspace, so the right one takes the next step.',
    },
    execute: {
      title: 'Acts with your authority',
      text: 'It does the work you asked for. Steps that need your yes wait for your approval first.',
    },
    verify: {
      title: 'Verifies the outcome',
      text: 'Builds are checked before they are called done, and a failed check is named, with the fix one click away.',
    },
    continue: {
      title: 'Keeps continuity',
      text: 'Projects, notes and tasks stay with your account, so you pick the work up where it stopped, on any device.',
    },
  },
  workEyebrow: 'What it does today',
  workTitle: 'Outcomes, shown on real screens.',
  workLede: 'Each one captured from {host} ({release}) on {date}.',
  workflows: {
    'build-app': {
      label: 'Build an app',
      title: 'Describe an app. Get one that runs, with its problems named.',
      text: 'Code AI writes the files, runs them in a live preview and checks the result against what you asked for. When a check fails, it says which one and why.',
    },
    website: {
      label: 'Create a website',
      title: 'A website written from your own facts, then improved by asking.',
      text: 'The Website Builder turns your real services, prices and hours into a responsive site, checks every section, and takes changes in plain words.',
    },
    workspace: {
      label: 'Projects, notes, tasks',
      title: 'Your work stays together, and picks up where it stopped.',
      text: 'Every site and app you make lands in Projects with its real state, beside your notes and tasks.',
    },
    continuity: {
      label: 'Desk to phone',
      title: 'Write it at the desk. Act on it from your phone.',
      text: 'Renor runs in the browser on your computer and your phone, signed in to the same account.',
    },
    approvals: {
      label: 'Approvals',
      title: 'It asks before it acts.',
      text: 'When a request would save, send, publish, delete or spend, Renor pauses and asks. Nothing happens until you say yes.',
    },
  },
  status: { live: 'Live', preview: 'Preview', planned: 'Planned' },
  ctaEyebrow: 'Start here',
  ctaTitle: 'Bring Renor an objective.',
  ctaAccent: 'Free in preview.',
  ctaLede:
    'Open Renor in the browser on your computer or your phone, or become a tester and try new parts first. Every feature shows its status, so you know what is ready.',
  becomeTester: 'Become a tester',
  machineNote:
    'This page was translated from English by machine and has not yet been reviewed by a native speaker. Product names are kept as they are.',
};
