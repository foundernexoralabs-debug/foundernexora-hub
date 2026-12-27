// @polsia:user-owned — Renor's plans, by the commercial model of RENOR-OS-003 §7: Free (open; chat,
// live calls, your own keys and local models are free for everyone), Lifetime (£149, one payment,
// no renewal, for the heavier work; price approved 5 December 2026, not on sale) and Renor Managed
// AI, the future monthly Pro, Plus and Max (prices approved 31 October 2026, paused). "Why
// Lifetime" makes the outcome-led case for the £149, with each outcome's registry status. "What you
// pay for, and to whom" says who is paid for what, including the providers people pay directly.
// Nothing can be bought, so paid buttons join an early list by email, and the structured data
// carries no Offer for Lifetime. How billing, cancelling and refunds work links to /renor/billing.
// Rules enforced by tests/unit/plans.test.ts and tests/unit/why-lifetime.test.tsx.
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  Cpu,
  Gauge,
  Info,
  Layers,
  Mail,
  Minus,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Eyebrow, PageHero, SectionHeading } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { FaqList } from '@/components/custom/faq-list';
import { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } from '@/components/custom/phone-fold';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { WhoYouPay } from '@/components/custom/who-you-pay';
import { WhyLifetime } from '@/components/custom/why-lifetime';
import { Button } from '@/components/ui/button';
import { BILLING_PATH, BILLING_TITLE } from '@/lib/business/billing';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import {
  ALLOWANCES_LABEL,
  ALLOWANCES_NOTE,
  allowanceLines,
  COMMERCIAL_STATUS,
  FREE_FOR_EVERYONE,
  LIFETIME,
  LIFETIME_DOES_NOT_PAY_FOR,
  LIFETIME_PRICE,
  LIFETIME_STATUS,
  MANAGED_AI,
  NOTHING_TO_BUY,
  PAID_PLANS_NOTICE,
  PLAN_FAQ,
  PLAN_PRINCIPLES,
  PLANS,
  type Plan,
  sharedEarlyListNote,
  WHO_YOU_PAY,
} from '@/lib/business/plans';
import { SEARCH_DESCRIPTIONS } from '@/lib/business/search-identity';
import { pageMetadata } from '@/lib/business/seo';
import { WHY_LIFETIME } from '@/lib/business/why-lifetime';
import { cn } from '@/lib/utils';

const PLANS_PATH = '/renor/plans';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Renor plans — Free, Lifetime and Managed AI',
  description: SEARCH_DESCRIPTIONS.plans,
  path: PLANS_PATH,
});

const ALLOWANCE_ICONS = { credits: Gauge, projects: Boxes, jobs: Layers, models: Cpu } as const;

const INLINE_LINK = 'font-medium text-foreground underline underline-offset-4';

const STATE_TONE: Record<(typeof COMMERCIAL_STATUS)[number]['tone'], string> = {
  open: 'border-emerald-600/35 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-200',
  waiting: 'border-brand-500/40 bg-brand-50 text-link dark:bg-brand-500/10',
  paused: 'border-border bg-muted text-muted-foreground',
};

/** Where each way to use Renor stands today, beside the hero. Nothing in it can be bought. */
function TodayCard() {
  return (
    <aside
      aria-labelledby="today-title"
      className="rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-7 max-sm:p-5"
    >
      <h2 id="today-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
        Where things stand today
      </h2>
      <dl className="mt-5 grid gap-4 max-sm:mt-4 max-sm:gap-3">
        {COMMERCIAL_STATUS.map((entry) => (
          <div
            key={entry.id}
            data-commercial={entry.id}
            className="grid gap-1 border-b border-border pb-4 last:border-b-0 last:pb-0 max-sm:pb-3"
          >
            <dt className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <span className="font-display text-lg font-semibold tracking-tight">
                {entry.name}
              </span>
              <span
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-sm font-semibold',
                  STATE_TONE[entry.tone],
                )}
              >
                {entry.state}
              </span>
            </dt>
            <dd className="type-meta text-muted-foreground">{entry.detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 flex gap-3 rounded-2xl border border-border bg-band p-4 type-meta font-medium text-foreground">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
        <span>{NOTHING_TO_BUY}</span>
      </p>
    </aside>
  );
}

/** The FAQ as the list renders it: an answer that points to the full rules ends with that link. */
const FAQ_ITEMS = PLAN_FAQ.map((item) => ({
  q: item.q,
  a: item.link ? (
    <>
      {item.a} See{' '}
      <Link href={item.link.href} className={INLINE_LINK}>
        {item.link.label}
      </Link>
      .
    </>
  ) : (
    item.a
  ),
}));

function PlanButton({ plan }: { plan: Plan }) {
  const { action } = plan;
  if (action.kind === 'signup') {
    return (
      <Button asChild variant="brand" size="xl" className="w-full">
        <a href={action.href} target="_blank" rel="noopener noreferrer">
          {action.label} <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only"> (opens Renor in a new tab)</span>
        </a>
      </Button>
    );
  }
  return (
    <Button asChild variant="outline" size="xl" className="w-full">
      <a href={action.href}>
        <Mail aria-hidden="true" className="size-4" /> {action.label}
        <span className="sr-only"> for {plan.name}, by email</span>
      </a>
    </Button>
  );
}

const PAUSED_BADGE =
  'rounded-full border border-border bg-muted px-2.5 py-1 text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase';
const wholeNumber = new Intl.NumberFormat('en-GB');

/**
 * Phones only: Pro, Plus and Max compared in one compact table (price and the three numbered
 * allowances side by side), then one short row per plan with its models and its early-list
 * email, and the early-list note once. Larger screens show the three full cards instead. Every
 * figure comes from PLANS.
 */
function PausedPlansCompact({ plans }: { plans: readonly Plan[] }) {
  const figures = [
    {
      id: 'credits',
      label: 'AI credits a week',
      value: (plan: Plan) => plan.allowances.creditsPerWeek,
    },
    {
      id: 'projects',
      label: 'Active projects',
      value: (plan: Plan) => plan.allowances.activeProjects,
    },
    {
      id: 'jobs',
      label: 'Agent jobs at once',
      value: (plan: Plan) => plan.allowances.concurrentJobs,
    },
  ] as const;
  const cell = 'px-2 py-2.5 text-center align-top';
  const rowHead = 'py-2.5 pr-2 pl-4 text-left align-top text-sm font-medium text-muted-foreground';
  return (
    <div className="mt-6 sm:hidden" data-plans-compact>
      <div className="overflow-hidden rounded-2xl border border-border bg-card/60">
        <table className="w-full table-fixed border-collapse text-[0.9375rem]">
          <caption className="sr-only">
            Pro, Plus and Max compared: approved prices and {ALLOWANCES_LABEL.toLowerCase()}. All
            three are paused.
          </caption>
          <colgroup>
            <col className="w-[36%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-band">
              <td className="py-3 pr-2 pl-4 text-left text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Paused
              </td>
              {plans.map((plan) => (
                <th
                  key={plan.id}
                  scope="col"
                  className="px-2 py-3 font-display text-lg font-semibold tracking-tight"
                >
                  {plan.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <th scope="row" className={rowHead}>
                Price
              </th>
              {plans.map((plan) => (
                <td key={plan.id} className={cell}>
                  <span className="block font-display text-xl leading-tight font-semibold">
                    {plan.price.label}
                  </span>
                  <span className="block text-sm leading-tight text-muted-foreground">
                    {plan.price.period}
                  </span>
                </td>
              ))}
            </tr>
            {figures.map((figure) => (
              <tr key={figure.id} data-allowance={figure.id}>
                <th scope="row" className={rowHead}>
                  {figure.label}
                </th>
                {plans.map((plan) => (
                  <td key={plan.id} className={cn(cell, 'font-semibold tabular-nums')}>
                    {wholeNumber.format(figure.value(plan))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 type-meta text-muted-foreground">
        Prices are per month. Billed monthly. Cancel any time.
      </p>
      <ul className="mt-5 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card/60">
        {plans.map((plan) => (
          <li key={plan.id} data-plan-compact={plan.id} className="px-4 pt-4 pb-2">
            <div className="flex items-center justify-between gap-3">
              <h4
                id={`plan-${plan.id}-compact`}
                className="flex items-baseline gap-2 font-display text-xl font-semibold tracking-tight"
              >
                {plan.name}
                <span className="font-body text-[0.9375rem] font-medium tracking-normal text-muted-foreground">
                  {plan.price.label} {plan.price.period}
                </span>
              </h4>
              <span className={PAUSED_BADGE}>Paused</span>
            </div>
            <p className="mt-1 type-meta text-muted-foreground">{plan.forWho}</p>
            <p className="mt-2 text-[0.9375rem] leading-snug">
              <span className="text-muted-foreground">Models: </span>
              {plan.allowances.models}
            </p>
            <a
              href={plan.action.href}
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
            >
              <Mail aria-hidden="true" className="size-4" /> {plan.action.label}
              <span className="sr-only"> for {plan.name}, by email</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 type-meta text-muted-foreground">{sharedEarlyListNote(plans)}</p>
    </div>
  );
}

function PlanCard({ plan, headingLevel = 'h3' }: { plan: Plan; headingLevel?: 'h3' | 'h4' }) {
  const open = plan.state === 'open';
  const Heading = headingLevel;
  return (
    <article
      aria-labelledby={`plan-${plan.id}`}
      className={cn(
        'relative flex flex-col rounded-3xl border border-border p-6 shadow-xs sm:p-7 max-sm:p-5',
        open ? 'bg-card' : 'bg-card/60',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <Heading
          id={`plan-${plan.id}`}
          className="font-display text-2xl font-semibold tracking-tight"
        >
          {plan.name}
        </Heading>
        <span
          className={cn(
            'rounded-full border px-2.5 py-1 text-sm font-semibold tracking-[0.08em] uppercase',
            open
              ? 'border-emerald-600/35 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-200'
              : 'border-border bg-muted text-muted-foreground',
          )}
        >
          {open ? 'Open now' : 'Paused'}
        </span>
      </div>
      <p className="mt-2 type-meta text-muted-foreground xl:min-h-[2.8125rem]">{plan.forWho}</p>

      <div className="mt-6 max-sm:mt-4">
        <p className="flex items-baseline gap-1.5">
          <span className="font-display text-[2.75rem] leading-none font-semibold tracking-tight">
            {plan.price.label}
          </span>
          <span className="type-meta text-muted-foreground">{plan.price.period}</span>
        </p>
        <p className="mt-3 type-meta text-muted-foreground max-sm:mt-2">
          {plan.price.amount === 0 ? 'Nothing to pay.' : 'Billed monthly. Cancel any time.'}
        </p>
      </div>

      <div className="mt-6 max-sm:mt-5">
        <PlanButton plan={plan} />
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground xl:min-h-[4.3125rem]">
          {plan.action.note}
        </p>
      </div>

      {open ? (
        <div
          className="mt-7 border-t border-border pt-6 max-sm:mt-5 max-sm:pt-5"
          data-free-for-everyone
        >
          <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {FREE_FOR_EVERYONE.title}
          </p>
          <ul className="mt-4 grid gap-3 type-copy max-sm:mt-3 max-sm:gap-2">
            {FREE_FOR_EVERYONE.includes.map((line) => (
              <li key={line} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {FREE_FOR_EVERYONE.note}
          </p>
        </div>
      ) : null}

      <div className="mt-7 border-t border-border pt-6 max-sm:mt-5 max-sm:pt-5">
        <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {ALLOWANCES_LABEL}
        </p>
        {/* Phones: credits, projects and jobs side by side as figures, models across below. */}
        <dl className="mt-4 grid gap-4 max-sm:mt-3 max-sm:grid-cols-3 max-sm:gap-x-3 max-sm:gap-y-3">
          {allowanceLines(plan).map((line) => {
            const Icon = ALLOWANCE_ICONS[line.id as keyof typeof ALLOWANCE_ICONS];
            return (
              // dl > div > dt + dd only (valid definition list); the icon sits inside the dt.
              <div
                key={line.id}
                data-allowance={line.id}
                className={cn(
                  'relative min-w-0 pl-[1.875rem]',
                  line.id === 'models'
                    ? 'max-sm:col-span-3'
                    : 'max-sm:flex max-sm:flex-col-reverse max-sm:justify-end max-sm:gap-0.5 max-sm:rounded-xl max-sm:border max-sm:border-border max-sm:bg-band max-sm:px-3 max-sm:py-2.5',
                )}
              >
                <dt className="text-sm text-muted-foreground max-sm:leading-snug">
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'absolute top-0.5 left-0 size-[1.125rem] shrink-0 text-link',
                      line.id !== 'models' && 'max-sm:hidden',
                    )}
                  />
                  {line.label}
                </dt>
                <dd className="text-[0.9375rem] font-semibold leading-snug">{line.value}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </article>
  );
}

/** Lifetime: £149, one payment, no renewal, for the heavier work. Not on sale yet: no buy button. */
function LifetimeCard() {
  return (
    <article
      aria-labelledby="plan-lifetime"
      className="plan-lifetime relative isolate flex flex-col overflow-hidden rounded-3xl border border-brand-500/60 bg-card p-6 shadow-lg ring-1 ring-brand-500/20 sm:p-8 max-sm:p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_30%,transparent),transparent_68%)]"
      />
      <div className="flex items-center justify-between gap-3">
        <h3 id="plan-lifetime" className="font-display text-2xl font-semibold tracking-tight">
          {LIFETIME.name}
        </h3>
        <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {LIFETIME_STATUS.label}
        </span>
      </div>
      <p className="mt-2 type-meta text-muted-foreground">{LIFETIME.forWho}</p>

      <div className="mt-6 max-sm:mt-4" data-lifetime-price>
        <p className="flex items-baseline gap-2">
          <span className="font-display text-[2.75rem] leading-none font-semibold tracking-tight">
            {LIFETIME_PRICE.label}
          </span>
          <span className="type-meta text-muted-foreground">{LIFETIME_PRICE.period}</span>
        </p>
        <p className="mt-3 type-meta font-medium text-foreground">
          Paid once, never renewed. Not on sale yet: nothing can be bought.
        </p>
      </div>

      <ul aria-label="Lifetime terms" className="mt-6 flex flex-wrap gap-2 max-sm:mt-4">
        {LIFETIME.terms.map((term) => (
          <li
            key={term}
            className="rounded-full border border-brand-500/40 bg-brand-50 px-3 py-1 text-[0.9375rem] font-semibold text-link dark:bg-brand-500/10"
          >
            {term}
          </li>
        ))}
      </ul>
      <p className="mt-5 max-sm:mt-4 font-display text-[1.375rem] leading-snug font-semibold tracking-tight text-balance">
        {LIFETIME.headline}
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 sm:gap-8 max-sm:mt-5 max-sm:gap-5">
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            What it unlocks
          </p>
          <ul className="mt-4 grid gap-3 type-copy max-sm:mt-3 max-sm:gap-2" data-lifetime-unlocks>
            {LIFETIME.includes.map((line) => (
              <li key={line} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {LIFETIME_DOES_NOT_PAY_FOR.title}
          </p>
          <ul
            className="mt-4 grid gap-3 type-copy text-muted-foreground max-sm:mt-3 max-sm:gap-2"
            data-lifetime-excludes
          >
            {LIFETIME_DOES_NOT_PAY_FOR.lines.map((line) => (
              <li key={line} className="flex gap-3">
                <Minus aria-hidden="true" className="mt-1 size-4 shrink-0" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-6 flex gap-3 rounded-2xl border border-border bg-band p-4 type-copy max-sm:mt-5">
        <Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
        <span>
          {LIFETIME.hostedAi}{' '}
          <a
            href="#who-you-pay"
            className="font-semibold text-link underline-offset-4 hover:underline"
          >
            Who you pay, and for what
          </a>
        </span>
      </p>

      <div className="mt-auto pt-7 max-sm:pt-6">
        <Button asChild variant="brand" size="xl" className="w-full">
          <a href={LIFETIME.action.href}>
            <Mail aria-hidden="true" className="size-4" /> {LIFETIME.action.label}
            <span className="sr-only"> for Lifetime, by email</span>
          </a>
        </Button>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{LIFETIME.action.note}</p>
        <a
          href={`#${WHY_LIFETIME.id}`}
          className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
        >
          Why Lifetime is worth {LIFETIME_PRICE.label}{' '}
          <ArrowDown aria-hidden="true" className="size-4" />
        </a>
      </div>
    </article>
  );
}

export default function PlansPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: PLANS_PATH,
          name: 'Renor plans',
          description: SEARCH_DESCRIPTIONS.plans,
          trail: [{ name: 'Renor AI', path: '/renor' }],
        }}
      />
      <PageHero
        eyebrow="Renor plans"
        title="Free for everyone. Pay once for the heavier work."
        lede={
          <>
            {FREE_FOR_EVERYONE.summary} Lifetime unlocks the heavier work, with no renewal and no
            monthly bill. AI on your own keys is billed by your provider, never by Renor.{' '}
            <strong className="font-semibold text-foreground">{LIFETIME_STATUS.line}</strong>
          </>
        }
        aside={<TodayCard />}
      >
        <Button asChild variant="brand" size="xl">
          <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
            Sign up free <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens Renor in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a href="#who-you-pay">Who you pay</a>
        </Button>
      </PageHero>

      <section
        id="plans"
        aria-labelledby="plans-title"
        className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20 max-sm:py-10"
      >
        <div className="mx-auto max-w-screen-xl">
          <h2 id="plans-title" className="sr-only">
            Plans
          </h2>
          <div className="flex max-w-3xl gap-3 rounded-2xl border border-border bg-band p-4 type-copy sm:p-5">
            <Info aria-hidden="true" className="mt-1 size-5 shrink-0 text-link" />
            <div>
              <p>
                <span className="font-semibold">Paid plans are not on sale yet. </span>
                {PAID_PLANS_NOTICE} Monthly prices are in pounds sterling. {ALLOWANCES_NOTE}
              </p>
              <Link
                href={BILLING_PATH}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline"
              >
                {BILLING_TITLE} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch max-sm:mt-6 max-sm:gap-4">
            {PLANS.filter((plan) => plan.state === 'open').map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
            <LifetimeCard />
          </div>

          <WhyLifetime className="mt-20 border-t border-border pt-12 max-sm:mt-12 max-sm:pt-10" />

          <section
            id="who-you-pay"
            aria-labelledby="who-you-pay-title"
            className="mt-20 scroll-mt-20 border-t border-border pt-12 max-sm:mt-12 max-sm:pt-10"
          >
            <div className="max-w-3xl">
              <h3 id="who-you-pay-title" className="font-display type-subheading">
                {WHO_YOU_PAY.title}
              </h3>
              <p className="mt-3 type-copy text-pretty text-muted-foreground">{WHO_YOU_PAY.lede}</p>
            </div>
            <WhoYouPay className="mt-8 max-sm:mt-6" rowHeading="h4" />
          </section>

          <section
            aria-labelledby="monthly-title"
            className="mt-20 border-t border-border pt-10 max-sm:mt-12"
          >
            <div className="max-w-2xl">
              <h3 id="monthly-title" className="font-display type-subheading">
                {MANAGED_AI.heading}
              </h3>
              <p className="mt-3 type-copy text-muted-foreground">{MANAGED_AI.summary}</p>
            </div>
            {/* Phones: one compact comparison; from 640px up, the three full cards. */}
            <PausedPlansCompact plans={PLANS.filter((plan) => plan.state !== 'open')} />
            <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-5 max-sm:hidden">
              {PLANS.filter((plan) => plan.state !== 'open').map((plan) => (
                <PlanCard key={plan.id} plan={plan} headingLevel="h4" />
              ))}
            </div>
          </section>
        </div>
      </section>

      <section
        aria-labelledby="principles"
        className="border-y border-border bg-band px-5 py-20 sm:px-8 sm:py-24 max-sm:py-12"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="principles"
            eyebrow="How limits will work"
            title="Limits that protect the product, never your work."
            lede="Running AI models costs real money, so every plan has limits. These are the rules those limits are being built around."
          />
          {/* Phones: the rules read as one divided list, each folding to its title (the first
              open), like the questions below. From 640px: four cards, as before. */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 max-sm:mt-6 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:border-y max-sm:border-border">
            {PLAN_PRINCIPLES.map((principle, index) => (
              <article
                key={principle.title}
                className="rounded-2xl border border-border bg-card p-7 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-0"
              >
                <PhoneFold id={`limit-rule-${index + 1}`} initiallyOpen={index === 0}>
                  <div className="max-sm:relative max-sm:py-3.5">
                    <h3 className="text-xl font-semibold tracking-tight max-sm:text-lg">
                      <PhoneFoldToggle label={principle.title} />
                    </h3>
                  </div>
                  <PhoneFoldPanel className="max-sm:pb-4">
                    <p className="mt-3 type-copy text-muted-foreground max-sm:mt-0">
                      {principle.text}
                    </p>
                  </PhoneFoldPanel>
                </PhoneFold>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="plan-faq" className="px-5 py-20 sm:px-8 sm:py-24 max-sm:py-12">
        <div className="mx-auto grid max-w-screen-xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 max-sm:gap-6">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 id="plan-faq" className="mt-4 font-display type-heading">
              Credits, limits and billing.
            </h2>
            <p className="mt-5 max-w-md type-copy text-muted-foreground">
              The full rules for paying, cancelling and refunds are on{' '}
              <Link href={BILLING_PATH} className={INLINE_LINK}>
                {BILLING_TITLE}
              </Link>
              . Something not covered? Ask on the{' '}
              <Link href="/contact" className={INLINE_LINK}>
                contact page
              </Link>
              . A person reads every message.
            </p>
          </div>
          <FaqList items={FAQ_ITEMS} />
        </div>
      </section>
      <ExploreBand page="plans" />
    </main>
  );
}
