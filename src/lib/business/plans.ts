// @polsia:user-owned — Renor's plans: Free, Lifetime and the monthly Pro, Plus and Max. The
// single source for the plans page, the billing page, the capabilities page and the Renor Guide.
//
// THE COMMERCIAL MODEL (RENOR-OS-003 §7, approved by the founder on 4 December 2026):
//   - Free for everyone: chat, live calls, your own keys, local models.
//   - Renor Lifetime, one payment, unlocks the platform's heavier work (LIFETIME_UNLOCKS below
//     mirrors the app's api/_lib/plans.js). It does not include unlimited third-party AI, or cloud
//     computing, hosting or storage paid for by Renor: people pay providers directly for their
//     own keys and the services they connect (WHO_YOU_PAY).
//   - Renor Managed AI (Pro, Plus, Max): future monthly subscriptions, paused.
//
// LIFETIME'S PRICE (founder decision, 5 December 2026): £149, one payment (LIFETIME_PRICE). It is
// still NOT on sale: checkout opens only after payment-to-entitlement is verified end to end and
// the founder gives the final go-ahead. Until then there is no buy button, no checkout link and
// no schema.org Offer for it, not even PreOrder, because nothing can be ordered. Never write an
// on-sale date here. Lifetime is platform access: people bring their own AI keys, computing and
// storage where applicable; it adds no unlimited AI, hosting or computing paid for by Renor.
//
// THE PRICING MODEL (approved by the founder on 28 November 2026; it replaces the 25 November
// wording, which limited Lifetime to local models and was wrong):
//   1. Free, always, for everyone: chat, conversation and live calls; your own API keys; local
//      models. No credits are used when the answer comes from your own key or a local model.
//   2. Lifetime: one payment, no renewal. It unlocks the heavier work: Code AI and the Website
//      Builder without the weekly limit, more projects, background jobs on your Mac, agents
//      working in parallel. Built in the app and not on sale; its price, £149, was approved on
//      5 December 2026.
//   3. Hosted AI, Renor's own online providers, is a separate plan.
// Free is real: its button opens Renor, where you create an account.
// Monthly plans are PAUSED (founder directive, 7 November 2026: only Free and Lifetime for now),
// matching the app's "Monthly plans are paused for new purchases".
// Prices were APPROVED by the founder on 31 October 2026 (£0 / £12 / £29 / £79 a month). The
// allowances are still PLANNED: the credit unit is being set, so they are labelled as planned.
// Paid plans are NOT on sale: no checkout exists until it is verified end to end and the founder
// says go live, so Pro, Plus and Max only offer an early list by email. How billing, cancelling
// and refunds work is on /renor/billing (src/lib/business/billing.ts).
// tests/unit/plans.test.ts fails the build if a plan links to a checkout, a paid plan is offered
// for sale, or any plan promises unlimited use.
// The allowances themselves will be enforced by the Renor server, not by this page.
import { BILLING_PATH, BILLING_TITLE } from '@/lib/business/billing';
import { CONTACT_MAILTO, RENOR_APP_URL } from '@/lib/business/ecosystem';

/** What a plan's button does. There is deliberately no `checkout` kind until checkout goes live. */
export interface PlanAction {
  kind: 'signup' | 'early-list';
  label: string;
  href: string;
  /** One honest line under the button: what happens when you click. */
  note: string;
}

export interface PlanPrice {
  /** Whole pounds per month. */
  amount: number;
  /** How it reads, e.g. "£12". */
  label: string;
  period: 'per month';
  /** Approved by the founder on 31 October 2026. */
  status: 'approved';
}

/** Planned allowances: numbers, never "unlimited". Not final until credit rates are published. */
export interface PlanAllowances {
  creditsPerWeek: number;
  activeProjects: number;
  concurrentJobs: number;
  /** Which models the plan can use, in plain words. */
  models: string;
}

export interface Plan {
  id: 'free' | 'pro' | 'plus' | 'max';
  name: string;
  forWho: string;
  price: PlanPrice;
  /** Free can be used today; paid plans are not on sale until checkout goes live. */
  state: 'open' | 'not-on-sale';
  /** Shown as the recommended plan for most paying users. */
  highlight?: boolean;
  action: PlanAction;
  allowances: PlanAllowances;
}

/**
 * Free, always, for everyone, on every plan. The same words on the Free card, in the FAQ, in the
 * Renor Guide and on every page that names the plans. tests/unit/release-9.test.tsx holds them.
 */
export const FREE_FOR_EVERYONE = {
  title: 'Free for everyone, always',
  summary: 'Chat, live calls, your own keys and local models are free for everyone.',
  includes: [
    'Chat, conversation and live calls',
    'Your own API keys',
    'Local models, such as Ollama or LM Studio',
  ],
  note: 'No credits are used when the answer comes from your own key or a local model.',
} as const;

/** Renor's own online providers: a separate plan, never part of Lifetime. */
export const HOSTED_AI_NOTICE = 'Hosted AI, Renor’s own online providers, is a separate plan.';

/**
 * What one Lifetime payment unlocks, by the app's own ids: LIFETIME_UNLOCKS in the app's
 * api/_lib/plans.js (founder, 28 November 2026), in the same order. Each id is backed by an
 * entitlement there; the words are the site's. tests/unit/plans.test.ts pins the ids.
 */
export const LIFETIME_UNLOCKS = [
  { id: 'noWeeklyBuildLimit', line: 'Code AI and the Website Builder without the weekly limit' },
  { id: 'moreProjects', line: 'More projects' },
  { id: 'backgroundJobs', line: 'Background jobs on your Mac' },
  { id: 'parallelAgents', line: 'Agents working in parallel' },
] as const;

/**
 * What is free for everyone, by the app's own ids: FREE_FOR_EVERYONE in api/_lib/plans.js, in the
 * same order. The words are FREE_FOR_EVERYONE.includes below.
 */
export const FREE_FOR_EVERYONE_IDS = ['chat', 'liveCalls', 'ownKeys', 'localModels'] as const;

/**
 * Lifetime's price: £149, one payment, approved by the founder on 5 December 2026. Approved is
 * not on sale: LIFETIME.state stays 'not-on-sale' and nothing links to a checkout until it is
 * verified end to end and the founder switches it on. tests/unit/plans.test.ts pins every field.
 */
export const LIFETIME_PRICE = {
  /** Whole pounds, paid once. */
  amount: 149,
  currency: 'GBP',
  /** How it reads, e.g. "£149". */
  label: '£149',
  period: 'one-time',
  status: 'approved',
  approvedOn: '5 December 2026',
} as const;

/** Where Lifetime stands today: priced, and not on sale. Never an on-sale date. */
export const LIFETIME_STATUS = {
  label: 'Not on sale yet',
  price: `${LIFETIME_PRICE.label} one-time`,
  line: `Lifetime is ${LIFETIME_PRICE.label}, paid once. It is not on sale yet: nothing can be bought until checkout has been verified end to end.`,
} as const;

/**
 * Lifetime's refund window, as the Renor app's Terms state it ("One-time purchases and refunds":
 * a full refund within 14 days of a purchase, for any reason, from the account that paid).
 */
export const LIFETIME_REFUND =
  'Ask within 14 days of paying, from the account that paid, and you get a full refund.';

/** The founder's commitment of 5 December 2026: updates to what Lifetime unlocks come with it. */
export const LIFETIME_UPDATES =
  'Updates to the features Lifetime unlocks are included, at no extra cost.';

/**
 * What one Lifetime payment does not pay for (RENOR-OS-003 §7). Said next to what it unlocks, so
 * nobody reads "Lifetime" as "everything, for ever".
 */
export const LIFETIME_DOES_NOT_PAY_FOR = {
  title: 'What Lifetime does not pay for',
  lines: [
    'AI on your own keys: your provider bills you for it directly.',
    'More of Renor’s hosted AI than the weekly allowance Free already has.',
    'Cloud computing, hosting or storage paid for by Renor.',
  ],
} as const;

/** The future monthly subscriptions, Pro, Plus and Max, as the site names them. */
export const MANAGED_AI = {
  name: 'Renor Managed AI',
  heading: 'Renor Managed AI · future subscriptions, paused',
  summary:
    'Pro, Plus and Max are future monthly subscriptions for managed access to Renor’s hosted AI, with clear weekly allowances. They keep their approved prices and planned allowances, and they are paused: recurring billing is switched off.',
} as const;

/** Today's state of each way to use Renor, in one glance. */
export const COMMERCIAL_STATUS = [
  {
    id: 'free',
    name: 'Free',
    state: 'Open now',
    detail: 'Chat, live calls, your own keys and local models, for everyone.',
    tone: 'open',
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    state: LIFETIME_STATUS.label,
    detail: `${LIFETIME_PRICE.label}, paid once, for the heavier work. No renewal.`,
    tone: 'waiting',
  },
  {
    id: 'managed-ai',
    name: 'Managed AI',
    state: 'Paused',
    detail: 'Pro, Plus and Max: future monthly subscriptions.',
    tone: 'paused',
  },
] as const;

/** The one line under the glance. True today: Free signs up with no card. */
export const NOTHING_TO_BUY = 'Nothing can be bought today, and no card is asked for.';

/** Who is paid for each part of using Renor. */
export type Payee = 'nobody' | 'provider' | 'renor-once' | 'allowance';

export interface PaymentRow {
  id: 'chat-and-calls' | 'own-keys' | 'local-models' | 'heavier-work' | 'hosted-ai' | 'services';
  /** What you are paying for, in a few words. */
  what: string;
  /** One line of examples or scope under it. */
  examples: string;
  payee: Payee;
  /** Who you pay, in two to four words. */
  payeeLabel: string;
  /** How it works, plainly. */
  detail: string;
}

/**
 * "What you pay for, and to whom" (RENOR-OS-003 §7 and §8: the distinction between lifetime
 * platform access and separately funded AI infrastructure, said plainly). Renor is paid for one
 * row only, and that row is not on sale. tests/unit/plans.test.ts holds every row to it.
 */
export const WHO_YOU_PAY = {
  title: 'What you pay for, and to whom',
  lede: `Renor charges nothing today. When paying opens, you pay Renor ${LIFETIME_PRICE.label}, once, for Lifetime. AI on your own keys, and any service you connect, is billed to you by that provider directly.`,
  boundary:
    'Lifetime does not include unlimited AI from other companies, or cloud computing, hosting or storage paid for by Renor.',
  rows: [
    {
      id: 'chat-and-calls',
      what: 'Chat and live calls',
      examples: 'Conversation, live voice calls and everyday questions.',
      payee: 'nobody',
      payeeLabel: 'Nobody',
      detail: 'Free on Renor for everyone, always.',
    },
    {
      id: 'own-keys',
      what: 'AI on your own keys',
      examples: 'An API key from the AI provider you choose.',
      payee: 'provider',
      payeeLabel: 'Your AI provider',
      detail:
        'The provider bills you directly, at its own prices. Renor never charges for that usage and adds no fee to it.',
    },
    {
      id: 'local-models',
      what: 'Local models',
      examples: 'Ollama, LM Studio and similar, on your own computer.',
      payee: 'nobody',
      payeeLabel: 'Nobody',
      detail: 'They run on your machine. Renor charges nothing, and no credits are used.',
    },
    {
      id: 'heavier-work',
      what: 'The heavier work',
      // "Code AI and …, more projects, …": only the first line starts with a product name.
      examples: `${LIFETIME_UNLOCKS.map((unlock, index) =>
        index === 0 ? unlock.line : unlock.line.charAt(0).toLowerCase() + unlock.line.slice(1),
      ).join(', ')}.`,
      payee: 'renor-once',
      payeeLabel: 'Renor, once',
      detail: `Lifetime: ${LIFETIME_PRICE.label}, one payment, no renewal. Not on sale yet: nothing can be bought.`,
    },
    {
      id: 'hosted-ai',
      what: 'Renor’s hosted AI',
      examples: 'Renor’s own online providers, for when you have no key or local model.',
      payee: 'allowance',
      payeeLabel: 'Nobody today',
      detail:
        'Free and Lifetime include the same weekly allowance, and no more. When it runs out, hosted AI pauses until the weekly reset. More will come with Renor Managed AI, which is paused.',
    },
    {
      id: 'services',
      what: 'Hosting, storage and cloud computing',
      examples: 'Services you connect, such as GitHub or Vercel.',
      payee: 'provider',
      payeeLabel: 'The service you use',
      detail:
        'Each service bills you directly, on your own account with it. Lifetime does not pay for them, and charges for hosting through Renor are not decided.',
    },
  ] as const satisfies readonly PaymentRow[],
} as const;

/** A mailto link to join the early list for a plan, with the subject filled in. */
export function earlyListHref(planName: string): string {
  return `${CONTACT_MAILTO}?subject=${encodeURIComponent(`Renor ${planName}: add me to the early list`)}`;
}

function earlyList(planName: string): PlanAction {
  return {
    kind: 'early-list',
    label: 'Join the early list',
    href: earlyListHref(planName),
    note: `Opens your email app. We write once ${planName} opens. No payment is taken.`,
  };
}

const APPROVED = 'approved' as const;

/** The day the founder approved the prices, as the site writes it. */
export const PRICES_APPROVED_ON = '31 October 2026';

/** Said plainly on the page: why Pro, Plus and Max cannot be bought yet. */
export const PAID_PLANS_NOTICE =
  'The monthly plans, Pro, Plus and Max, are paused while Free and Lifetime come first. Checkout is not live yet, so nothing can be bought and nothing is charged.';

/** The heading over every plan's allowances, and the one honest line about why. */
export const ALLOWANCES_LABEL = 'Planned allowances';
export const ALLOWANCES_NOTE =
  'Allowances are planned, not final: credit rates are published before billing opens.';

export const PLANS: readonly Plan[] = [
  {
    id: 'free',
    name: 'Free',
    forWho: 'Try Renor properly, at no cost.',
    price: { amount: 0, label: '£0', period: 'per month', status: APPROVED },
    state: 'open',
    action: {
      kind: 'signup',
      label: 'Sign up free',
      href: RENOR_APP_URL,
      note: 'Opens Renor, where you create your free account.',
    },
    allowances: {
      creditsPerWeek: 100,
      activeProjects: 5,
      concurrentJobs: 1,
      models: 'Efficient models for everyday chat, code and websites',
    },
  },
  {
    id: 'pro',
    name: 'Pro',
    forWho: 'For regular creators and developers.',
    price: { amount: 12, label: '£12', period: 'per month', status: APPROVED },
    state: 'not-on-sale',
    action: earlyList('Pro'),
    allowances: {
      creditsPerWeek: 600,
      activeProjects: 10,
      concurrentJobs: 2,
      models: 'Everything in Free, plus stronger models',
    },
  },
  {
    id: 'plus',
    name: 'Plus',
    forWho: 'For daily building and harder problems.',
    price: { amount: 29, label: '£29', period: 'per month', status: APPROVED },
    state: 'not-on-sale',
    highlight: true,
    action: earlyList('Plus'),
    allowances: {
      creditsPerWeek: 1800,
      activeProjects: 30,
      concurrentJobs: 4,
      models: 'Everything in Pro, plus the strongest models for hard reasoning and coding',
    },
  },
  {
    id: 'max',
    name: 'Max',
    forWho: 'For heavy, multi-project work.',
    price: { amount: 79, label: '£79', period: 'per month', status: APPROVED },
    state: 'not-on-sale',
    action: earlyList('Max'),
    allowances: {
      creditsPerWeek: 6000,
      activeProjects: 100,
      concurrentJobs: 8,
      models: 'Everything in Plus, with the highest priority and background autonomous work',
    },
  },
];

/**
 * Lifetime: the one-payment plan. Its rule is fixed and said the same way everywhere:
 * one payment, no renewal, for the heavier work. What is free for everyone is not what it sells,
 * and hosted AI is a separate plan. tests/unit/release-9.test.tsx holds every line to it.
 */
export const LIFETIME = {
  id: 'lifetime',
  name: 'Lifetime',
  forWho: 'For people who build a lot and want to pay once.',
  /** The three terms, in the order they are shown. */
  terms: ['One payment', 'No renewal', 'Heavier work unlocked'],
  /** The card's own line. */
  headline: 'One payment, no renewal. It unlocks the heavier work.',
  /** The whole rule in one sentence, for every other place that names Lifetime. */
  summary:
    'One payment, no renewal: Code AI and the Website Builder without the weekly limit, more projects, background jobs on your Mac and agents working in parallel.',
  includes: LIFETIME_UNLOCKS.map((unlock) => unlock.line),
  hostedAi: HOSTED_AI_NOTICE,
  price: LIFETIME_STATUS.price,
  state: 'not-on-sale',
  action: earlyList('Lifetime'),
} as const satisfies {
  id: string;
  name: string;
  forWho: string;
  terms: readonly string[];
  headline: string;
  summary: string;
  includes: readonly string[];
  hostedAi: string;
  price: string;
  state: 'not-on-sale';
  action: PlanAction;
};

const numberFormat = new Intl.NumberFormat('en-GB');

/** The allowance lines a plan card shows, in order. */
export function allowanceLines(plan: Plan): { id: string; label: string; value: string }[] {
  const { allowances: a } = plan;
  return [
    {
      id: 'credits',
      label: 'AI credits',
      value: `${numberFormat.format(a.creditsPerWeek)} per week`,
    },
    {
      id: 'projects',
      label: 'Active projects',
      value: numberFormat.format(a.activeProjects),
    },
    {
      id: 'jobs',
      label: 'Agent jobs at once',
      value: numberFormat.format(a.concurrentJobs),
    },
    { id: 'models', label: 'Models', value: a.models },
  ];
}

/**
 * The early-list note is the same for every paused plan but for the plan's name ("We write once
 * Pro opens"), so a phone's compact plan comparison says it once, for all of them: "We write once
 * that plan opens." tests/unit/phone-layout.test.tsx checks it reads the same for every plan.
 */
export function sharedEarlyListNote(plans: readonly Plan[]): string {
  const [first] = plans;
  return first ? first.action.note.replaceAll(first.name, 'that plan') : '';
}

/** "Free £0, Pro £12, Plus £29 and Max £79", read from the plans above. */
export function priceList(): string {
  const items = PLANS.map((plan) => `${plan.name} ${plan.price.label}`);
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** A page an FAQ answer points to for the full rules. */
export interface FaqLink {
  href: string;
  label: string;
}

/** Short answers to the questions people ask before choosing a plan. */
export const PLAN_FAQ: readonly { q: string; a: string; link?: FaqLink }[] = [
  {
    q: 'What is an AI credit?',
    a: 'Credits measure the hosted AI work Renor does for you on its own online providers. Harder tasks and stronger models use more of them. Your own key or a local model uses none. Exact rates are published before billing opens.',
  },
  {
    q: 'When do credits reset?',
    a: 'Every week. Renor will show what you have used, what is left and when your next reset is.',
  },
  {
    q: 'What happens when my credits run out?',
    a: 'Hosted AI work pauses until your credits reset or you upgrade, and nothing is lost. There are no overage charges. Your projects stay open: you can still view, edit and preview them. Chat on your own key or a local model carries on, with no credits used.',
  },
  {
    q: 'Can I upgrade, downgrade or cancel?',
    a: 'Yes. Cancel any time: paid features stay until the end of the month you paid for, then your account moves to Free with your work kept. Cancel within 14 days of first paying for a paid plan and we refund the unused days. Upgrades start straight away, with the difference charged pro rata for the rest of the month; downgrades start at your next renewal.',
    link: { href: BILLING_PATH, label: BILLING_TITLE },
  },
  {
    q: 'Is any plan unlimited?',
    a: 'No. Hosted AI costs real money to run, so every plan has clear weekly limits on it. Lifetime lifts the weekly limit on Code AI and the Website Builder; hosted AI stays a separate plan. Limits we publish are limits we can keep.',
  },
  {
    q: 'Are these prices final?',
    a: `Yes. The monthly prices were approved on ${PRICES_APPROVED_ON}: ${priceList()} a month, in pounds sterling. Pro, Plus and Max are paused and not on sale yet. If a price ever changes, you are emailed at least 30 days before it applies. The allowances are still planned until credit rates are published. Lifetime is ${LIFETIME_PRICE.label}, paid once, approved on ${LIFETIME_PRICE.approvedOn}; it is not on sale yet.`,
  },
  {
    q: 'What is Lifetime?',
    a: `${LIFETIME.summary} ${FREE_FOR_EVERYONE.summary} ${HOSTED_AI_NOTICE} ${LIFETIME_STATUS.line}`,
  },
  {
    q: 'Does Lifetime have a refund window?',
    a: `Yes. ${LIFETIME_REFUND} ${LIFETIME_UPDATES} Lifetime is not on sale yet, so nothing can be paid or refunded today.`,
  },
  {
    q: 'Does Lifetime pay for AI, hosting or storage?',
    a: 'No. Lifetime unlocks Renor’s heavier work; it adds no AI, computing, hosting or storage paid for by Renor. Renor’s hosted AI stays at the weekly allowance Free already has. AI on your own keys is billed by your provider, and hosting or storage you connect is billed by that service, each on your own account.',
  },
  {
    q: 'Who bills me for the AI I run through my own provider?',
    a: 'Your AI provider, directly, at its own prices and under its own terms. Renor never charges for that usage and adds no fee to it. Using your own key on Renor is free for everyone, and you can set spending limits in your account with the provider.',
  },
  {
    q: 'What is free for everyone?',
    a: `Chat, conversation and live calls; using your own API keys; and using local models, such as Ollama or LM Studio. This is free on every plan, always. ${FREE_FOR_EVERYONE.note}`,
  },
];

/** Commitments every plan is being designed around, including when credits run out. */
export const PLAN_PRINCIPLES = [
  {
    title: 'Your work is never held hostage',
    text: 'When credits run out, your projects stay open: you can still view, edit and preview them. Only new AI work waits for the reset.',
  },
  {
    title: 'Your own keys and local models are free',
    text: 'Chat, live calls, your own API keys and local models are free for everyone. Editing, previewing and running code in your own browser use no credits either. Only Renor’s hosted AI counts.',
  },
  {
    title: 'Limits, stated as numbers',
    text: 'AI models cost money to run. Allowances are set from measured costs, so the limits we publish are limits we can keep.',
  },
  {
    title: 'Limits you can see',
    text: 'Renor will show what you have used, what is left and when it resets, before you hit a limit rather than after.',
  },
] as const;
