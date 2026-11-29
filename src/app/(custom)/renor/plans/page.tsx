// @polsia:user-owned — Renor's plans: Free (open; chat, live calls, your own keys and local models
// are free for everyone), Lifetime (one payment, no renewal, for the heavier work; not on sale
// yet) and the monthly Pro, Plus and Max (prices approved 31 October 2026, paused). Hosted AI is a
// separate plan. No paid plan can be bought until checkout goes live, so paid buttons join an early list
// by email. How billing, cancelling and refunds work links to /renor/billing. Rules enforced by
// tests/unit/plans.test.ts.
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Check,
  Cpu,
  Gauge,
  Info,
  Layers,
  Mail,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Eyebrow, PageHero, SectionHeading } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { FaqList } from '@/components/custom/faq-list';
import { Button } from '@/components/ui/button';
import { BILLING_PATH, BILLING_TITLE } from '@/lib/business/billing';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import {
  ALLOWANCES_LABEL,
  ALLOWANCES_NOTE,
  allowanceLines,
  FREE_FOR_EVERYONE,
  LIFETIME,
  PAID_PLANS_NOTICE,
  PLAN_FAQ,
  PLAN_PRINCIPLES,
  PLANS,
  type Plan,
} from '@/lib/business/plans';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

export const metadata: Metadata = pageMetadata({
  title: 'Renor plans — Free, Lifetime, Pro, Plus and Max',
  description:
    'Start Renor free today: chat, live calls, your own keys and local models are free for everyone. Lifetime is one payment with no renewal, for the heavier work. The monthly plans are paused.',
  path: '/renor/plans',
});

const ALLOWANCE_ICONS = { credits: Gauge, projects: Boxes, jobs: Layers, models: Cpu } as const;

const INLINE_LINK = 'font-medium text-foreground underline underline-offset-4';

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

function PlanCard({ plan, headingLevel = 'h3' }: { plan: Plan; headingLevel?: 'h3' | 'h4' }) {
  const open = plan.state === 'open';
  const Heading = headingLevel;
  return (
    <article
      aria-labelledby={`plan-${plan.id}`}
      className={cn(
        'relative flex flex-col rounded-3xl border border-border p-6 shadow-xs sm:p-7',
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

      <div className="mt-6">
        <p className="flex items-baseline gap-1.5">
          <span className="font-display text-[2.75rem] leading-none font-semibold tracking-tight">
            {plan.price.label}
          </span>
          <span className="type-meta text-muted-foreground">{plan.price.period}</span>
        </p>
        <p className="mt-3 type-meta text-muted-foreground">
          {plan.price.amount === 0 ? 'Nothing to pay.' : 'Billed monthly. Cancel any time.'}
        </p>
      </div>

      <div className="mt-6">
        <PlanButton plan={plan} />
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground xl:min-h-[4.3125rem]">
          {plan.action.note}
        </p>
      </div>

      {open ? (
        <div className="mt-7 border-t border-border pt-6" data-free-for-everyone>
          <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {FREE_FOR_EVERYONE.title}
          </p>
          <ul className="mt-4 grid gap-3 type-copy">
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

      <div className="mt-7 border-t border-border pt-6">
        <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {ALLOWANCES_LABEL}
        </p>
        <dl className="mt-4 grid gap-4">
          {allowanceLines(plan).map((line) => {
            const Icon = ALLOWANCE_ICONS[line.id as keyof typeof ALLOWANCE_ICONS];
            return (
              // dl > div > dt + dd only (valid definition list); the icon sits inside the dt.
              <div key={line.id} className="relative min-w-0 pl-[1.875rem]">
                <dt className="text-sm text-muted-foreground">
                  <Icon
                    aria-hidden="true"
                    className="absolute top-0.5 left-0 size-[1.125rem] shrink-0 text-link"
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

/** Lifetime: one payment, no renewal, for the heavier work. Not on sale yet, and no price. */
function LifetimeCard() {
  return (
    <article
      aria-labelledby="plan-lifetime"
      className="plan-lifetime relative isolate flex flex-col overflow-hidden rounded-3xl border border-brand-500/60 bg-card p-6 shadow-lg ring-1 ring-brand-500/20 sm:p-8"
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
          Not on sale yet
        </span>
      </div>
      <p className="mt-2 type-meta text-muted-foreground">{LIFETIME.forWho}</p>

      <ul aria-label="Lifetime terms" className="mt-6 flex flex-wrap gap-2">
        {LIFETIME.terms.map((term) => (
          <li
            key={term}
            className="rounded-full border border-brand-500/40 bg-brand-50 px-3 py-1 text-[0.9375rem] font-semibold text-link dark:bg-brand-500/10"
          >
            {term}
          </li>
        ))}
      </ul>
      <p className="mt-5 font-display text-[1.375rem] leading-snug font-semibold tracking-tight text-balance">
        {LIFETIME.headline}
      </p>
      <p className="mt-2 type-meta text-muted-foreground">{LIFETIME.price}.</p>

      <ul className="mt-6 grid gap-3 type-copy">
        {LIFETIME.includes.map((line) => (
          <li key={line} className="flex gap-3">
            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex gap-3 rounded-2xl border border-border bg-band p-4 type-copy">
        <Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
        <span>{LIFETIME.hostedAi}</span>
      </p>

      <div className="mt-auto pt-7">
        <Button asChild variant="brand" size="xl" className="w-full">
          <a href={LIFETIME.action.href}>
            <Mail aria-hidden="true" className="size-4" /> {LIFETIME.action.label}
            <span className="sr-only"> for Lifetime, by email</span>
          </a>
        </Button>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{LIFETIME.action.note}</p>
      </div>
    </article>
  );
}

export default function PlansPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <PageHero
        eyebrow="Renor plans"
        title="Free to start. Fair as you grow."
        lede={
          <>
            Sign up for Free today and use Renor in your browser. {FREE_FOR_EVERYONE.summary}{' '}
            Lifetime is one payment, with no renewal, for the heavier work.{' '}
            <strong className="font-semibold text-foreground">
              The monthly plans are paused, and nothing is on sale yet.
            </strong>
          </>
        }
      >
        <Button asChild variant="brand" size="xl">
          <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
            Sign up free <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens Renor in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a href="#plans">Compare plans</a>
        </Button>
      </PageHero>

      <section
        id="plans"
        aria-labelledby="plans-title"
        className="scroll-mt-20 px-5 py-16 sm:px-8 sm:py-20"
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
                {PAID_PLANS_NOTICE} Prices are in pounds sterling per month. {ALLOWANCES_NOTE}
              </p>
              <Link
                href={BILLING_PATH}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline"
              >
                {BILLING_TITLE} <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-stretch">
            {PLANS.filter((plan) => plan.state === 'open').map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
            <LifetimeCard />
          </div>

          <section aria-labelledby="monthly-title" className="mt-20 border-t border-border pt-10">
            <div className="max-w-2xl">
              <h3 id="monthly-title" className="font-display type-subheading">
                Monthly plans · paused
              </h3>
              <p className="mt-3 type-copy text-muted-foreground">
                Pro, Plus and Max keep their approved prices and planned allowances of hosted AI,
                Renor’s own online providers. They are paused while Free and Lifetime come first.
              </p>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-5">
              {PLANS.filter((plan) => plan.state !== 'open').map((plan) => (
                <PlanCard key={plan.id} plan={plan} headingLevel="h4" />
              ))}
            </div>
          </section>
        </div>
      </section>

      <section
        aria-labelledby="principles"
        className="border-y border-border bg-band px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="principles"
            eyebrow="How limits will work"
            title="Limits that protect the product, never your work."
            lede="Running AI models costs real money, so every plan has limits. These are the rules those limits are being built around."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {PLAN_PRINCIPLES.map((principle) => (
              <article
                key={principle.title}
                className="rounded-2xl border border-border bg-card p-7"
              >
                <h3 className="text-xl font-semibold tracking-tight">{principle.title}</h3>
                <p className="mt-3 type-copy text-muted-foreground">{principle.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="plan-faq" className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-screen-xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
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
