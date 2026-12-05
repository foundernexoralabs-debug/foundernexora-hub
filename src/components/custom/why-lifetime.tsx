// @polsia:user-owned — "Why Lifetime": the outcome-led case for one £149 payment, built from
// src/lib/business/why-lifetime.ts. The full block sits under the plan cards on /renor/plans; the
// teaser is the short version in the plans card on /renor. Every outcome shows the Renor features
// it rests on with their registry status, so a preview feature never reads as live, and the
// not-on-sale line travels with the price. Nothing here can take money: there is no buy button.
import {
  AppWindow,
  ArrowRight,
  Check,
  Github,
  Info,
  Laptop,
  type LucideIcon,
  Network,
  Scale,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { StatusBadge } from '@/components/custom/ecosystem';
import { CAPABILITY_STATUS } from '@/lib/business/capabilities';
import {
  LIFETIME_COMPARISON,
  LIFETIME_OUTCOMES,
  LIFETIME_PURCHASE_TERMS,
  LIFETIME_TEASER,
  type LifetimeOutcomeIcon,
  outcomeCapabilities,
  outcomeStatus,
  WHY_LIFETIME,
} from '@/lib/business/why-lifetime';
import { cn } from '@/lib/utils';

const OUTCOME_ICONS: Record<LifetimeOutcomeIcon, LucideIcon> = {
  wallet: Wallet,
  build: AppWindow,
  github: Github,
  mac: Laptop,
  agents: Network,
};

const LABEL = 'text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase';

/** The full block, under the plan cards. Its heading sits one level below `headingLevel`'s parent. */
export function WhyLifetime({
  className,
  headingLevel: Heading = 'h3',
}: {
  className?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const ItemHeading = Heading === 'h2' ? 'h3' : 'h4';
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

      <ul
        aria-label="What Lifetime is for"
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {LIFETIME_OUTCOMES.map((outcome) => {
          const Icon = OUTCOME_ICONS[outcome.icon];
          return (
            <li
              key={outcome.id}
              data-outcome={outcome.id}
              data-status={outcomeStatus(outcome)}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <span
                aria-hidden="true"
                className="grid size-10 place-items-center rounded-xl border border-brand-500/35 bg-brand-50 text-link dark:bg-brand-500/10"
              >
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <ItemHeading className="mt-5 text-lg leading-snug font-semibold tracking-tight text-balance">
                {outcome.title}
              </ItemHeading>
              <p className="mt-2 flex-1 type-meta text-pretty text-muted-foreground">
                {outcome.text}
              </p>
              <div className="mt-5 border-t border-border pt-4">
                <p className={LABEL}>In Renor today</p>
                <ul className="mt-3 grid gap-2.5">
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
                      <span className="text-sm leading-snug text-foreground">
                        {capability.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}

        <li
          data-lifetime-terms
          className="flex flex-col rounded-2xl border border-brand-500/50 bg-brand-500/[0.06] p-6 ring-1 ring-brand-500/15"
        >
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-xl border border-brand-500/45 bg-card text-link"
          >
            <ShieldCheck className="size-5" strokeWidth={1.75} />
          </span>
          <ul className="mt-5 grid gap-4">
            {LIFETIME_PURCHASE_TERMS.map((term) => (
              <li key={term.id} data-term={term.id}>
                <ItemHeading className="text-lg leading-snug font-semibold tracking-tight text-balance">
                  {term.title}
                </ItemHeading>
                <p className="mt-1.5 type-meta text-pretty text-muted-foreground">{term.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-5">
            <p
              data-lifetime-comparison
              className="flex gap-2.5 border-t border-brand-500/25 pt-4 text-[0.9375rem] leading-snug font-semibold text-foreground"
            >
              <Scale aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
              <span>{LIFETIME_COMPARISON.line}</span>
            </p>
            <p className="mt-1.5 pl-[1.625rem] text-sm leading-relaxed text-muted-foreground">
              {LIFETIME_COMPARISON.basis}
            </p>
          </div>
        </li>
      </ul>
      <p className="mt-5 type-meta text-muted-foreground">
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
