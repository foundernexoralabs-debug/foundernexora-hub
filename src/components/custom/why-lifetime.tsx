// @polsia:user-owned — "Why Lifetime": the outcome-led case for one £149 payment, built from
// src/lib/business/why-lifetime.ts. The full block sits under the plan cards on /renor/plans; the
// teaser is the short version in the plans card on /renor. It keeps apart what Lifetime unlocks
// (only what the app gates) and what is included for everyone, says what is not included, and
// shows every outcome with the registry status of the features it rests on, so a preview feature
// never reads as live. The not-on-sale line travels with the price, and there is no buy button.
import {
  AppWindow,
  ArrowRight,
  Check,
  FolderKanban,
  Github,
  Info,
  Laptop,
  type LucideIcon,
  Minus,
  Network,
  Scale,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { StatusBadge } from '@/components/custom/ecosystem';
import { CAPABILITY_STATUS } from '@/lib/business/capabilities';
import {
  INCLUDED_FOR_EVERYONE_OUTCOMES,
  LIFETIME_COMPARISON,
  LIFETIME_PURCHASE_TERMS,
  LIFETIME_TEASER,
  LIFETIME_UNLOCK_OUTCOMES,
  type LifetimeOutcome,
  type LifetimeOutcomeIcon,
  outcomeCapabilities,
  outcomeStatus,
  WHY_LIFETIME,
} from '@/lib/business/why-lifetime';
import { cn } from '@/lib/utils';

const OUTCOME_ICONS: Record<LifetimeOutcomeIcon, LucideIcon> = {
  build: AppWindow,
  projects: FolderKanban,
  mac: Laptop,
  agents: Network,
  wallet: Wallet,
  github: Github,
};

const LABEL = 'text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase';

type Level = 'h3' | 'h4' | 'h5';
const BELOW: Record<'h2' | 'h3' | 'h4', Level> = { h2: 'h3', h3: 'h4', h4: 'h5' };

/** One outcome: icon, title, what it means, and the features it rests on with their status. */
function OutcomeCard({
  outcome,
  heading: Heading,
  tone = 'unlock',
}: {
  outcome: LifetimeOutcome;
  heading: Level;
  tone?: 'unlock' | 'everyone';
}) {
  const Icon = OUTCOME_ICONS[outcome.icon];
  return (
    <li
      data-outcome={outcome.id}
      data-status={outcomeStatus(outcome)}
      className={cn(
        'flex flex-col rounded-2xl border border-border p-5 sm:p-6 max-sm:p-4',
        tone === 'unlock' ? 'bg-card shadow-xs' : 'bg-band',
      )}
    >
      {/* Phones: the icon sits beside the title, so the cards stay short to scroll. */}
      <div className="flex items-center gap-3.5 sm:block">
        <span
          aria-hidden="true"
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl border text-link',
            tone === 'unlock'
              ? 'border-brand-500/35 bg-brand-50 dark:bg-brand-500/10'
              : 'border-border bg-card',
          )}
        >
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        <Heading className="text-lg leading-snug font-semibold tracking-tight text-balance sm:mt-5">
          {outcome.title}
        </Heading>
      </div>
      <p className="mt-2 flex-1 type-meta text-pretty text-muted-foreground">{outcome.text}</p>
      <div className="mt-4 border-t border-border pt-4 sm:mt-5 max-sm:mt-3 max-sm:pt-3">
        <p className={LABEL}>In Renor today</p>
        <ul className="mt-3 grid gap-2.5 max-sm:mt-2 max-sm:gap-2">
          {outcomeCapabilities(outcome).map((capability) => (
            <li
              key={capability.id}
              data-capability={capability.id}
              data-status={capability.status}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
            >
              <StatusBadge
                status={capability.status}
                description={CAPABILITY_STATUS[capability.status].description}
              />
              <span className="text-sm leading-snug text-foreground">{capability.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** A group's title and one-line note, above its cards. */
function GroupHeading({
  id,
  title,
  note,
  heading: Heading,
}: {
  id: string;
  title: string;
  note: string;
  heading: Level;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <Heading id={id} className="text-xl font-semibold tracking-tight">
        {title}
      </Heading>
      <p className="type-meta text-muted-foreground">{note}</p>
    </div>
  );
}

/** The full block, under the plan cards. `headingLevel` is the block's own heading. */
export function WhyLifetime({
  className,
  headingLevel: Heading = 'h3',
}: {
  className?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const groupLevel = BELOW[Heading];
  const itemLevel = BELOW[groupLevel === 'h5' ? 'h4' : groupLevel];
  const ItemHeading = itemLevel;
  return (
    <section
      id={WHY_LIFETIME.id}
      aria-labelledby="why-lifetime-title"
      className={cn('scroll-mt-20', className)}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold tracking-[0.12em] text-link uppercase">
            {WHY_LIFETIME.eyebrow}
          </p>
          <Heading
            id="why-lifetime-title"
            className="mt-4 font-display type-subheading text-balance"
          >
            {WHY_LIFETIME.title}
          </Heading>
          <p className="mt-3 type-copy text-pretty text-muted-foreground">{WHY_LIFETIME.lede}</p>
        </div>
        <p className="flex gap-3 rounded-2xl border border-border bg-band p-4 type-meta font-medium text-foreground">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
          <span data-why-lifetime-notice>{WHY_LIFETIME.notice}</span>
        </p>
      </div>

      {/* What Lifetime unlocks: only what the app gates behind it. */}
      <div className="mt-10 max-sm:mt-8" data-group="unlocks">
        <GroupHeading
          id="lifetime-unlocks"
          title={WHY_LIFETIME.unlocks.title}
          note={WHY_LIFETIME.unlocks.note}
          heading={groupLevel}
        />
        <ul
          aria-labelledby="lifetime-unlocks"
          className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 max-sm:mt-4 max-sm:gap-3"
        >
          {LIFETIME_UNLOCK_OUTCOMES.map((outcome) => (
            <OutcomeCard key={outcome.id} outcome={outcome} heading={itemLevel} />
          ))}
        </ul>
      </div>

      <div className="mt-10 grid gap-x-4 gap-y-10 lg:grid-cols-3 max-sm:mt-8 max-sm:gap-y-8">
        {/* Included for everyone: on Free too, so none of it reads as Lifetime-only. */}
        <div className="lg:col-span-2" data-group="everyone">
          <GroupHeading
            id="lifetime-everyone"
            title={WHY_LIFETIME.everyone.title}
            note={WHY_LIFETIME.everyone.note}
            heading={groupLevel}
          />
          <ul
            aria-labelledby="lifetime-everyone"
            className="mt-5 grid gap-4 sm:grid-cols-2 max-sm:mt-4 max-sm:gap-3"
          >
            {INCLUDED_FOR_EVERYONE_OUTCOMES.map((outcome) => (
              <OutcomeCard key={outcome.id} outcome={outcome} heading={itemLevel} tone="everyone" />
            ))}
          </ul>
        </div>

        {/* The payment: refund, updates, what is not included, and the price comparison. */}
        <div data-group="payment">
          <GroupHeading
            id="lifetime-payment"
            title={WHY_LIFETIME.terms.title}
            note={WHY_LIFETIME.terms.note}
            heading={groupLevel}
          />
          <div
            data-lifetime-terms
            className="mt-5 rounded-2xl border border-brand-500/50 bg-brand-500/[0.06] p-5 ring-1 ring-brand-500/15 sm:p-6 max-sm:mt-4 max-sm:p-4"
          >
            <ul className="grid gap-4">
              {LIFETIME_PURCHASE_TERMS.map((term) => (
                <li key={term.id} data-term={term.id} className="flex gap-3">
                  <ShieldCheck aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
                  <div>
                    <ItemHeading className="text-[1.0625rem] leading-snug font-semibold tracking-tight text-balance">
                      {term.title}
                    </ItemHeading>
                    <p className="mt-1 type-meta text-pretty text-muted-foreground">{term.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            {/* Phones: the Lifetime card above lists these same lines, so they show once there. */}
            <div
              className="mt-5 border-t border-brand-500/25 pt-4 max-sm:hidden"
              data-lifetime-not-included
            >
              <ItemHeading className={LABEL}>{WHY_LIFETIME.notIncluded.title}</ItemHeading>
              <ul className="mt-3 grid gap-2">
                {WHY_LIFETIME.notIncluded.lines.map((line) => (
                  <li key={line} className="flex gap-3 type-meta text-muted-foreground">
                    <Minus aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 border-t border-brand-500/25 pt-4">
              <p
                data-lifetime-comparison
                className="flex gap-2.5 text-[0.9375rem] leading-snug font-semibold text-foreground"
              >
                <Scale aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
                <span>{LIFETIME_COMPARISON.line}</span>
              </p>
              <p className="mt-1.5 pl-[1.625rem] text-sm leading-relaxed text-muted-foreground">
                {LIFETIME_COMPARISON.basis}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-6 type-meta text-muted-foreground">
        {WHY_LIFETIME.statusNote}{' '}
        <Link
          href="/renor/capabilities"
          className="font-semibold text-link underline-offset-4 hover:underline"
        >
          Every feature’s status
        </Link>
        .
      </p>
    </section>
  );
}

/** The short version, for a plans teaser: price, the not-on-sale state and three points. */
export function LifetimeTeaser({ className }: { className?: string }) {
  return (
    <div
      data-lifetime-teaser
      className={cn('rounded-xl border border-brand-500/35 bg-brand-500/[0.05] p-4', className)}
    >
      <p className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <span className="text-[0.9375rem] font-semibold text-foreground">
          {LIFETIME_TEASER.title}
        </span>
        <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground">
          {LIFETIME_TEASER.status}
        </span>
      </p>
      <ul className="mt-3 grid gap-2">
        {LIFETIME_TEASER.points.map((point) => (
          <li key={point} className="flex gap-2.5 text-[0.9375rem] leading-snug text-foreground">
            <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
      <Link
        href={LIFETIME_TEASER.link.href}
        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
      >
        {LIFETIME_TEASER.link.label} <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </div>
  );
}
