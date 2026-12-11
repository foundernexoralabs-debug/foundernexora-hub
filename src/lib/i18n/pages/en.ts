// @polsia:user-owned — the English source for the translated product, plans and about pages.
//
// Every line here is the English site's own wording (src/app/(custom)/renor, renor/plans and
// company, and the business modules they read), so a translation can never claim more than the
// English page does. The other languages, one file each beside this one, were drafted by machine
// and have not been reviewed by a native speaker yet. Prices, plan names and product names stay
// exactly as they are. The English pages, and the English Billing and refunds terms, remain the
// reference: each translated page links to them.

export interface Pair {
  title: string;
  text: string;
}

export interface ProductMessages {
  metaTitle: string;
  metaDescription: string;
  badge: string;
  heroBefore: string;
  heroAccent: string;
  heroAfter: string;
  heroLede: string;
  becomeTester: string;
  freeNote: string;
  /** The Website Builder capture shows an invented business; said under it. */
  inventedExample: string;
  whoEyebrow: string;
  whoTitle: string;
  whoLede: string;
  audiences: readonly [Pair, Pair, Pair];
  howEyebrow: string;
  howTitle: string;
  howLede: string;
  featuresEyebrow: string;
  featuresTitle: string;
  featuresLede: string;
  featuresLink: string;
  limitsEyebrow: string;
  limitsTitle: string;
  limitsLede: string;
  /** Keyed by RENOR_AREAS id (src/lib/business/ecosystem.ts). */
  limits: Record<'chat' | 'code' | 'builder' | 'project-office', string>;
  testersEyebrow: string;
  testersTitle: string;
  testersLede: string;
  testerPoints: readonly [string, string, string];
  testerForm: string;
  openPreview: string;
}

export interface PlansMessages {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lede: string;
  signUp: string;
  signUpNote: string;
  nothingToBuy: string;
  /** Today's state of each way to use Renor. */
  stateOpen: string;
  stateNotOnSale: string;
  statePaused: string;
  freeTitle: string;
  freeIncludes: readonly [string, string, string];
  freeNote: string;
  lifetimeForWho: string;
  lifetimeHeadline: string;
  lifetimeSummary: string;
  /** "{price} one-time". */
  oneTime: string;
  lifetimeLine: string;
  refund: string;
  updates: string;
  notPaysTitle: string;
  notPays: readonly [string, string, string];
  managedHeading: string;
  managedSummary: string;
  tiers: Record<'pro' | 'plus' | 'max', string>;
  perMonth: string;
  pausedNotice: string;
  allowancesNote: string;
  fullPage: string;
  billingLink: string;
}

export interface AboutMessages {
  metaTitle: string;
  metaDescription: string;
  aboutKicker: string;
  aboutTitle: string;
  aboutLede: string;
  whatKicker: string;
  whatTitle: string;
  whatParagraphs: readonly [string, string];
  seeProjects: string;
  publicCode: string;
  quote: string;
  howKicker: string;
  howTitle: string;
  howLede: string;
  principles: readonly [Pair, Pair, Pair, Pair];
}

export interface PagesMessages {
  product: ProductMessages;
  plans: PlansMessages;
  about: AboutMessages;
}

export const pages: PagesMessages = {
  product: {
    metaTitle: 'Renor AI — one workspace, from objective to verified result',
    metaDescription:
      'Renor AI by FounderLab is one workspace for chat, code, websites, notes and tasks. It builds apps and sites, then checks them against your brief.',
    badge: 'Renor by FounderLab · In preview',
    heroBefore: 'One workspace, from objective to ',
    heroAccent: 'verified result.',
    heroAfter: '',
    heroLede:
      'Renor is your intelligent workspace for building, managing and growing. Chat, Code AI, the Website Builder, Projects, Notes and Tasks work as one: Renor understands the objective, does the work you allow, checks it, and keeps it ready to pick up again.',
    becomeTester: 'Become a tester',
    freeNote: 'Free to start while in preview. No card, no paid plan yet.',
    inventedExample: 'Harbour Lane Bikes is an invented example made for testing, not a customer.',
    whoEyebrow: 'Who it is for',
    whoTitle: 'For people who make things, and want to keep making them.',
    whoLede:
      'Renor suits work that starts as a conversation and turns into something real: an answer, an app, a website, a plan you come back to.',
    audiences: [
      {
        title: 'Founders and solo makers',
        text: 'Go from an idea to a working app or site, and keep the plan, the build and the notes together.',
      },
      {
        title: 'Small businesses',
        text: 'A site written from your real prices and hours, a tool for the job you do every day, and answers you can check.',
      },
      {
        title: 'Creators and learners',
        text: 'Research with sources, short clips from long videos, and code that is explained as it is written.',
      },
    ],
    howEyebrow: 'How it works',
    howTitle: 'One loop for every objective, with you in charge of what matters.',
    howLede:
      'Whether you ask a question, plan a launch or build an app, the work moves through the same five steps. Steps that need your yes wait for your approval.',
    featuresEyebrow: 'Everything in Renor',
    featuresTitle: 'What works today, what is in preview, what is next.',
    featuresLede:
      'Each feature carries its real status, checked against the app. Planned means not built yet, and we say so.',
    featuresLink: 'See every capability, room by room',
    limitsEyebrow: 'Known limits',
    limitsTitle: 'What it cannot do yet.',
    limitsLede: 'Said plainly, so you can decide what to rely on today.',
    limits: {
      chat: 'Answers depend on the provider you connect. The free models available by default handle files and tools well, but are not yet at the level of the strongest assistants on hard reasoning.',
      code: 'Proven on small and medium apps, not yet on large multi-feature projects. Python runs the standard library only. Publishing goes to GitHub Pages only.',
      builder:
        'Photos are the ones you add: there is no stock library. Export is a ZIP download; publishing to a public address is not set up. Check every detail before you publish: small invented phrases can still slip in.',
      'project-office':
        'Deadlines and memory are still being proven in daily use, and so are the Notes and Tasks actions added on 30 November. Background jobs need a paired Mac that is switched on.',
    },
    testersEyebrow: 'Testers',
    testersTitle: 'Help shape Renor before everyone else.',
    testersLede:
      'Testers try new parts of Renor before they reach everyone, and tell us what works and what does not.',
    testerPoints: [
      'The founder reads every request and replies by email.',
      'No payment: Renor is free while it is in preview.',
      'Want to start straight away? The web preview is open to everyone.',
    ],
    testerForm: 'Tell us what you want to build',
    openPreview: 'Open the web preview',
  },
  plans: {
    metaTitle: 'Renor plans — Free, Lifetime and Managed AI',
    metaDescription:
      'Renor AI plans: chat, live calls, your own keys and local models are free for everyone. Lifetime is £149, paid once, and not on sale yet.',
    eyebrow: 'Renor plans',
    title: 'Free for everyone. Pay once for the heavier work.',
    lede: 'Chat, live calls, your own keys and local models are free for everyone. Lifetime unlocks the heavier work, with no renewal and no monthly bill. AI on your own keys is billed by your provider, never by Renor.',
    signUp: 'Sign up free',
    signUpNote: 'Opens Renor, where you create your free account.',
    nothingToBuy: 'Nothing can be bought today, and no card is asked for.',
    stateOpen: 'Open now',
    stateNotOnSale: 'Not on sale yet',
    statePaused: 'Paused',
    freeTitle: 'Free for everyone, always',
    freeIncludes: [
      'Chat, conversation and live calls',
      'Your own API keys',
      'Local models, such as Ollama or LM Studio',
    ],
    freeNote: 'No credits are used when the answer comes from your own key or a local model.',
    lifetimeForWho: 'For people who build a lot and want to pay once.',
    lifetimeHeadline: 'One payment, no renewal. It unlocks the heavier work.',
    lifetimeSummary:
      'Code AI and the Website Builder without the weekly limit, more projects, background jobs on your Mac and agents working in parallel.',
    oneTime: '{price} one-time',
    lifetimeLine:
      'Lifetime is £149, paid once. It is not on sale yet: nothing can be bought until checkout has been verified end to end.',
    refund: 'Ask within 14 days of paying, from the account that paid, and you get a full refund.',
    updates: 'Updates to the features Lifetime unlocks are included, at no extra cost.',
    notPaysTitle: 'What Lifetime does not pay for',
    notPays: [
      'AI on your own keys: your provider bills you for it directly.',
      'More of Renor’s hosted AI than the weekly allowance Free already has.',
      'Cloud computing, hosting or storage paid for by Renor.',
    ],
    managedHeading: 'Renor Managed AI · future subscriptions, paused',
    managedSummary:
      'Pro, Plus and Max are future monthly subscriptions for managed access to Renor’s hosted AI, with clear weekly allowances. They keep their approved prices and planned allowances, and they are paused: recurring billing is switched off.',
    tiers: {
      pro: 'For regular creators and developers.',
      plus: 'For daily building and harder problems.',
      max: 'For heavy, multi-project work.',
    },
    perMonth: 'per month',
    pausedNotice:
      'The monthly plans, Pro, Plus and Max, are paused while Free and Lifetime come first. Checkout is not live yet, so nothing can be bought and nothing is charged.',
    allowancesNote:
      'Allowances are planned, not final: credit rates are published before billing opens.',
    fullPage: 'Allowances, limits and questions: the full plans page',
    billingLink: 'Billing and refunds',
  },
  about: {
    metaTitle: 'About FounderLab',
    metaDescription:
      'FounderLab is a technology company building Renor and practical AI-native tools, with honest status for everything it makes.',
    aboutKicker: 'About',
    aboutTitle: 'A small technology company that would rather prove than promise.',
    aboutLede:
      'FounderLab builds Renor, an AI workspace for people who make things, and a small family of related projects. Everything we publish says plainly what works today and what does not yet.',
    whatKicker: 'What we do',
    whatTitle: 'One company, a few focused projects.',
    whatParagraphs: [
      'Renor is the flagship: chat, coding, website building and project memory in one workspace, with results you can check. Around it sit the Plugin Store for the digital kits we make, and Zero to Proof, where the building happens in public.',
      'We are early. Renor is in preview, the Plugin Store’s first products are not on sale yet, and we say so. You can follow every public change to this website on GitHub.',
    ],
    seeProjects: 'See all projects',
    publicCode: 'Public code on GitHub',
    quote: 'Everything we publish says plainly what works today and what does not yet.',
    howKicker: 'How we work',
    howTitle: 'The rules behind everything we ship.',
    howLede:
      'Internally, an engineering system we call Company OS keeps tasks accountable, changes reviewable and knowledge durable. It is a tool for us, not a product for sale.',
    principles: [
      {
        title: 'Evidence before “done”',
        text: 'Work counts when it has been tested and checked, not when it has been written.',
      },
      {
        title: 'Truthful status',
        text: 'Every product and feature says whether it is live, in preview, experimental or planned.',
      },
      {
        title: 'Small, reviewable changes',
        text: 'We improve in coherent steps that can be reviewed and reverted, not risky rewrites.',
      },
      {
        title: 'Your work stays yours',
        text: 'Limits protect the service. They never lock you out of what you made.',
      },
    ],
  },
};
