// @polsia:user-owned — Renor's plans: Free, Lifetime and the monthly Pro, Plus and Max. The
// single source for the plans page, the capabilities page and the Renor Guide.
//
// THE PRICING MODEL (approved by the founder on 28 November 2026; it replaces the 25 November
// wording, which limited Lifetime to local models and was wrong):
//   1. Free, always, for everyone: chat, conversation and live calls; your own API keys; local
//      models. No credits are used when the answer comes from your own key or a local model.
//   2. Lifetime: one payment, no renewal. It unlocks the heavier work: Code AI and the Website
//      Builder without the weekly limit, more projects, background jobs on your Mac, agents
//      working in parallel. Built in the app and not on sale; no price is published until it is.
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
  includes: [
    'Code AI and the Website Builder without the weekly limit',
    'More projects',
    'Background jobs on your Mac',
    'Agents working in parallel',
  ],
  hostedAi: HOSTED_AI_NOTICE,
  price: 'Price published when it goes on sale',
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
    a: `Yes. The prices were approved on ${PRICES_APPROVED_ON}: ${priceList()} a month, in pounds sterling. Pro, Plus and Max are paused and not on sale yet. If a price ever changes, you are emailed at least 30 days before it applies. The allowances are still planned until credit rates are published.`,
  },
  {
    q: 'What is Lifetime?',
    a: `${LIFETIME.summary} ${FREE_FOR_EVERYONE.summary} ${HOSTED_AI_NOTICE} Lifetime is not on sale yet, and its price is published when it is.`,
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
