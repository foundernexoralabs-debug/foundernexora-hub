// @polsia:user-owned — "Why Lifetime": what one £149 payment is for, outcome by outcome, for the
// plans page (full block) and the Renor page's plans teaser (short version).
//
// Founder decision, 5 December 2026: Lifetime is approved at £149, one payment, and it is still not
// on sale. The block keeps two things apart (coordinator correction, 5 December 2026):
//   - "Lifetime unlocks": only what the Renor app gates behind Lifetime, one outcome per id in
//     LIFETIME_UNLOCKS (the app's api/_lib/plans.js), in the app's order;
//   - "Included for everyone": outcomes people get on Free too, so nothing free reads as
//     Lifetime-only.
// Each outcome rests on capabilities in the site's registry (capabilities.ts), and the page shows
// them with the registry's status, so a preview feature can never read as live here.
// tests/unit/why-lifetime.test.tsx holds every rule below.
import {
  CAPABILITIES,
  CAPABILITY_STATUS_ORDER,
  type Capability,
  type CapabilityStatus,
} from '@/lib/business/capabilities';
import {
  LIFETIME_DOES_NOT_PAY_FOR,
  LIFETIME_PRICE,
  LIFETIME_REFUND,
  LIFETIME_STATUS,
  type LIFETIME_UNLOCKS,
  LIFETIME_UPDATES,
  PLANS,
} from '@/lib/business/plans';

export type LifetimeOutcomeIcon = 'build' | 'projects' | 'mac' | 'agents' | 'wallet' | 'github';

export interface LifetimeOutcome {
  id: string;
  /** The outcome, in the founder's words. */
  title: string;
  /** What it means in practice, with its limit said plainly. */
  text: string;
  icon: LifetimeOutcomeIcon;
  /** The registry entries (capabilities.ts ids) it rests on. Their statuses are shown with it. */
  capabilityIds: readonly string[];
}

/** A Lifetime unlock: the app entitlement (LIFETIME_UNLOCKS id) the outcome stands for. */
export interface LifetimeUnlockOutcome extends LifetimeOutcome {
  unlock: (typeof LIFETIME_UNLOCKS)[number]['id'];
}

/** Free's active projects, as the plans page shows them: the one number the unlocks compare to. */
const FREE_PROJECTS = PLANS.find((plan) => plan.id === 'free')?.allowances.activeProjects;

/** What the app gates behind Lifetime, in LIFETIME_UNLOCKS order. Nothing free for everyone. */
export const LIFETIME_UNLOCK_OUTCOMES: readonly LifetimeUnlockOutcome[] = [
  {
    id: 'no-weekly-limit',
    unlock: 'noWeeklyBuildLimit',
    title: 'Build apps and websites without a weekly limit',
    text: 'Code AI and the Website Builder with no weekly cap on builds, on your own keys or local models. Renor’s hosted AI keeps the same weekly allowance as Free.',
    icon: 'build',
    capabilityIds: ['code-build', 'builder-facts'],
  },
  {
    id: 'more-projects',
    unlock: 'moreProjects',
    title: 'More projects',
    text: `Room for more active projects than Free’s ${FREE_PROJECTS}, so finished work never has to make way for the next idea.`,
    icon: 'projects',
    capabilityIds: ['workspace-projects'],
  },
  {
    id: 'own-mac',
    unlock: 'backgroundJobs',
    title: 'Renor keeps your projects running on your own Mac',
    text: 'More background time on your own Mac than Free: pair it once and long jobs carry on with every tab closed. Your Mac needs to be switched on and online.',
    icon: 'mac',
    capabilityIds: ['code-computer-engine'],
  },
  {
    id: 'parallel-agents',
    unlock: 'parallelAgents',
    title: 'Agents working in parallel',
    text: 'More agent jobs at once on your own keys than Free allows: Code AI, the Website Builder and research split independent work, and Stop reaches every one.',
    icon: 'agents',
    capabilityIds: ['code-agents'],
  },
];

/** Included for everyone, Free too: shown so nobody pays for it thinking it is Lifetime-only. */
export const INCLUDED_FOR_EVERYONE_OUTCOMES: readonly LifetimeOutcome[] = [
  {
    id: 'no-monthly-bill',
    title: 'No monthly bill, ever, with your own AI keys or local models',
    text: 'Your AI provider bills you directly for what you use, and a local model costs nothing to run. Renor charges nothing for either.',
    icon: 'wallet',
    capabilityIds: ['models-choice', 'models-own-key'],
  },
  {
    id: 'own-github',
    title: 'Publish to your own GitHub',
    text: 'Put a finished app on GitHub Pages with your own GitHub account, after you confirm. Only the files that passed the checks are published.',
    icon: 'github',
    capabilityIds: ['code-publish'],
  },
];

/** Every outcome the block shows, unlocks first. */
export const LIFETIME_OUTCOMES: readonly LifetimeOutcome[] = [
  ...LIFETIME_UNLOCK_OUTCOMES,
  ...INCLUDED_FOR_EVERYONE_OUTCOMES,
];

/** The terms that come with the payment itself, not with a feature: no status applies to them. */
export const LIFETIME_PURCHASE_TERMS = [
  { id: 'refund', title: '14-day refund', text: LIFETIME_REFUND },
  { id: 'updates', title: 'Future updates to Lifetime features included', text: LIFETIME_UPDATES },
] as const;

/**
 * The price anchor, as an approximate comparison that names no other company. The founder's draft
 * was "about six months of a typical AI builder subscription"; that does not hold (£149 buys about
 * seven to ten months of a $20 to $25 plan), so the page says what does hold for every typical
 * plan. Basis, checked on 5 December 2026 on the builders' own pricing pages: the entry paid plans
 * of widely used AI app builders cost $20 to $25 a month before tax, so a year costs $240 to $300,
 * more than £149 at any recent exchange rate. Recheck the basis before changing either line.
 */
export const LIFETIME_COMPARISON = {
  line: `${LIFETIME_PRICE.label} once costs less than a year of a typical AI app builder subscription.`,
  basis:
    'Typical entry plans cost about $20 to $25 a month before tax, as checked on 5 December 2026.',
} as const;

/** The block on /renor/plans. */
export const WHY_LIFETIME = {
  id: 'why-lifetime',
  eyebrow: 'Why Lifetime',
  title: `${LIFETIME_PRICE.label} once. Then build on your own terms.`,
  lede: 'Lifetime is access to Renor’s platform, run on your own AI keys, local models, computer and storage. One payment, no renewal. Here is what it unlocks, what stays free for everyone, and what it does not include.',
  /** Said with the block, because nothing in it can be bought yet. */
  notice: LIFETIME_STATUS.line,
  unlocks: {
    title: 'Lifetime unlocks',
    note: 'What the Renor app opens up with Lifetime.',
  },
  everyone: {
    title: 'Included for everyone',
    note: 'On Free too, with or without Lifetime.',
  },
  notIncluded: {
    title: 'Not included',
    lines: LIFETIME_DOES_NOT_PAY_FOR.lines,
  },
  terms: { title: 'The payment', note: 'What comes with paying once.' },
  statusNote:
    'Each outcome shows the Renor features it rests on, with their status in the app today.',
} as const;

/** The short version, for the plans teaser on /renor. Only live unlocks, and the terms. */
export const LIFETIME_TEASER = {
  title: `Lifetime: ${LIFETIME_PRICE.label}, paid once`,
  status: LIFETIME_STATUS.label,
  points: [
    'One payment, never renewed.',
    'Build apps and websites without a weekly limit.',
    '14-day refund. Future updates to Lifetime features included.',
  ],
  /** The outcomes the points above repeat: the tests hold each one to a live Lifetime unlock. */
  outcomeIds: ['no-weekly-limit'],
  link: { href: `/renor/plans#${WHY_LIFETIME.id}`, label: 'Why Lifetime' },
} as const;

/** The registry entries an outcome rests on, in its order. Throws on an id the registry lacks. */
export function outcomeCapabilities(
  outcome: Pick<LifetimeOutcome, 'id' | 'capabilityIds'>,
  capabilities: readonly Capability[] = CAPABILITIES,
): Capability[] {
  return outcome.capabilityIds.map((id) => {
    const capability = capabilities.find((entry) => entry.id === id);
    if (!capability) throw new Error(`Why Lifetime: "${outcome.id}" rests on unknown "${id}"`);
    return capability;
  });
}

/** The least available status among an outcome's capabilities: never better than its weakest. */
export function outcomeStatus(
  outcome: Pick<LifetimeOutcome, 'id' | 'capabilityIds'>,
  capabilities: readonly Capability[] = CAPABILITIES,
): CapabilityStatus {
  const ranks = outcomeCapabilities(outcome, capabilities).map((capability) =>
    CAPABILITY_STATUS_ORDER.indexOf(capability.status),
  );
  return CAPABILITY_STATUS_ORDER[Math.max(...ranks)] ?? 'planned';
}
