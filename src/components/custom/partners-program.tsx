// @polsia:user-owned — the Renor Partners program page (/partners).
//
// What the program is, who it is for, what a partner gets and what Renor asks, how it works, the
// approved partners (or an honest empty state) and the way to apply. All copy comes from
// src/lib/business/partner-program.ts; the partner list comes from partnerCards(), which only
// ever returns approved partners, so a draft can never be shown or linked here.
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Clapperboard,
  GraduationCap,
  type LucideIcon,
  Mail,
  Medal,
  PanelsTopLeft,
  PenLine,
  QrCode,
  Scale,
  ShieldCheck,
  Shapes,
  Sparkles,
  Store,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Eyebrow, HeroGrid, SectionHeading } from '@/components/custom/ecosystem';
import { FounderOrb } from '@/components/custom/founder-orb';
import { PartnerApplyForm } from '@/components/custom/partner-apply';
import { Button } from '@/components/ui/button';
import { APPLICATION_EMAIL, applicationMailto } from '@/lib/business/partner-application';
import {
  PROGRAM_ASKS,
  PROGRAM_AUDIENCE,
  PROGRAM_EMPTY_STATE,
  PROGRAM_GETS,
  PROGRAM_GOOD_TO_KNOW,
  PROGRAM_INTRO,
  PROGRAM_NAME,
  PROGRAM_STATUS,
  PROGRAM_STEPS,
  PROGRAM_TERMS_NOTE,
  type ProgramIcon,
  type ProgramPoint,
} from '@/lib/business/partner-program';
import { PARTNER_MESSAGE, type PartnerCard } from '@/lib/business/partners';

const SECTION = 'scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28';

const ICONS: Record<ProgramIcon, LucideIcon> = {
  athlete: Medal,
  creator: Clapperboard,
  business: Store,
  community: Users,
  student: GraduationCap,
  other: Sparkles,
  page: PanelsTopLeft,
  pack: QrCode,
  logo: Shapes,
  words: PenLine,
  approve: BadgeCheck,
  care: ShieldCheck,
  honest: Scale,
};

function IconTile({ icon }: { icon: ProgramIcon }) {
  const Icon = ICONS[icon];
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link"
    >
      <Icon className="size-5" strokeWidth={1.75} />
    </span>
  );
}

/** The program's honest status: a label in words, with what it means beside it. */
export function ProgramStatus({ className }: { className?: string }) {
  return (
    <span
      className={`status-badge ${className ?? ''}`}
      data-tone="preview"
      title={PROGRAM_STATUS.note}
    >
      <span aria-hidden="true" className="status-badge-dot" />
      {PROGRAM_STATUS.label}
    </span>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

export function ProgramHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24">
      <HeroGrid />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-14rem] left-1/2 -z-10 size-[44rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_24%,transparent),transparent_65%)] blur-2xl"
      />
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <FounderOrb state="active" className="size-20 sm:size-24" />
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold tracking-[0.08em] uppercase shadow-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-orb-2" />
            {PROGRAM_NAME}
          </p>
          <ProgramStatus />
        </div>
        <h1 className="mt-6 font-display type-title text-balance">
          {PARTNER_MESSAGE.lead} <span className="text-link">{PARTNER_MESSAGE.highlight}</span>
        </h1>
        <p className="mt-6 max-w-2xl type-lead text-pretty text-muted-foreground">
          {PROGRAM_INTRO}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild variant="brand" size="xl">
            <a href="#apply">
              Apply to partner <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <Button asChild variant="outline" size="xl">
            <a href="#how-it-works">How it works</a>
          </Button>
        </div>
        <p className="mt-5 max-w-xl type-meta text-pretty text-muted-foreground">
          {PROGRAM_STATUS.note}
        </p>
      </div>
    </section>
  );
}

/* ── Who it is for ────────────────────────────────────────────────────── */

export function ProgramAudience() {
  return (
    <section id="who" aria-labelledby="who-title" className={SECTION}>
      <div className="mx-auto max-w-screen-xl">
        <SectionHeading
          id="who-title"
          eyebrow="Who it is for"
          title={
            <>
              Come with <span className="text-link">your own thing.</span>
            </>
          }
          lede="There is no single type of partner. If you are putting real work into something of your own, it counts."
        />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="partner-kinds">
          {PROGRAM_AUDIENCE.map((entry) => (
            <li
              key={entry.id}
              data-kind={entry.kind}
              className="flex gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
            >
              <IconTile icon={entry.icon} />
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight">{entry.title}</h3>
                <p className="mt-1.5 type-meta text-pretty text-muted-foreground">{entry.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── What you get, and what Renor asks ────────────────────────────────── */

function PointList({ points, label }: { points: readonly ProgramPoint[]; label: string }) {
  return (
    <ul aria-label={label} className="mt-7 grid gap-6">
      {points.map((point) => (
        <li key={point.id} className="flex gap-4">
          <IconTile icon={point.icon} />
          <div>
            <h4 className="font-semibold">{point.title}</h4>
            <p className="mt-1 type-meta text-pretty text-muted-foreground">{point.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProgramExchange() {
  return (
    <section
      id="what-you-get"
      aria-labelledby="exchange-title"
      className={`${SECTION} border-y border-border bg-band`}
    >
      <div className="mx-auto max-w-screen-xl">
        <SectionHeading
          id="exchange-title"
          eyebrow="The partnership"
          title={
            <>
              Renor does the work. <span className="text-link">You keep the say.</span>
            </>
          }
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <article
            data-testid="partner-gets"
            className="relative isolate overflow-hidden rounded-panel border border-border bg-card p-6 shadow-glow-sm sm:p-9"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 -right-24 -z-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_20%,transparent),transparent_65%)] blur-2xl"
            />
            <h3 className="font-display type-subheading">What a partner gets</h3>
            <PointList points={PROGRAM_GETS} label="What a partner gets" />
          </article>
          <article
            data-testid="partner-asks"
            className="rounded-panel border border-border bg-card p-6 sm:p-9"
          >
            <h3 className="font-display type-subheading">What Renor asks in return</h3>
            <PointList points={PROGRAM_ASKS} label="What Renor asks in return" />
          </article>
        </div>
        <p className="mt-6 max-w-3xl type-meta text-pretty text-muted-foreground">
          {PROGRAM_TERMS_NOTE}
        </p>
      </div>
    </section>
  );
}

/* ── How it works ─────────────────────────────────────────────────────── */

export function ProgramSteps() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className={SECTION}>
      <div className="mx-auto max-w-screen-xl">
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title={
            <>
              Three steps. <span className="text-link">You do the first.</span>
            </>
          }
        />
        <ol className="mt-12 grid gap-4 lg:grid-cols-3" data-testid="partner-steps">
          {PROGRAM_STEPS.map((step, index) => (
            <li
              key={step.id}
              className="relative rounded-2xl border border-border bg-card p-6 sm:p-7"
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full border border-brand-500/40 bg-brand-500/10 font-display text-base font-semibold text-link tabular-nums"
                >
                  {index + 1}
                </span>
                <span className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  {index === 0 ? 'You' : index === 1 ? 'Renor' : 'You and Renor'}
                </span>
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-tight text-balance">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-2.5 type-copy text-pretty text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Approved partners, or an honest empty state ──────────────────────── */

function PartnerTile({ card }: { card: PartnerCard }) {
  return (
    <Link
      href={card.href}
      data-testid="partner-card"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      {card.photo ? (
        <Image
          src={card.photo.src}
          alt={card.photo.alt}
          width={card.photo.width}
          height={card.photo.height}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] w-full border-b border-border object-cover"
        />
      ) : null}
      <span className="flex flex-1 flex-col p-5 sm:p-6">
        <span className="self-start rounded-full border border-border bg-background px-3 py-1 text-sm font-semibold">
          {card.chip}
        </span>
        <span className="mt-4 flex items-center gap-1.5 font-display text-xl font-semibold tracking-tight">
          {card.name}
          <ArrowRight
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-link"
          />
        </span>
        <span className="mt-1.5 type-meta text-muted-foreground">{card.line}</span>
      </span>
    </Link>
  );
}

export function ProgramPartners({ cards }: { cards: readonly PartnerCard[] }) {
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className={`${SECTION} border-y border-border bg-band`}
    >
      <div className="mx-auto max-w-screen-xl">
        <SectionHeading
          id="partners-title"
          eyebrow="Partners"
          title="Who Renor is partnered with"
          lede="Only partners who have approved their page are listed here."
        />
        {cards.length ? (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="partner-list">
            {cards.map((card) => (
              <li key={card.slug}>
                <PartnerTile card={card} />
              </li>
            ))}
          </ul>
        ) : (
          <div
            data-testid="partner-empty"
            className="mt-12 flex flex-col items-center rounded-panel border border-dashed border-line-strong px-6 py-14 text-center sm:py-16"
          >
            <FounderOrb state="idle" className="size-14" />
            <p className="mt-6 font-display type-subheading text-balance">
              {PROGRAM_EMPTY_STATE.title}
            </p>
            <p className="mt-2.5 max-w-lg type-copy text-pretty text-muted-foreground">
              {PROGRAM_EMPTY_STATE.text}
            </p>
            <a
              href="#apply"
              className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline"
            >
              Apply to partner <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

/* ── Apply ────────────────────────────────────────────────────────────── */

export function ProgramApply() {
  return (
    <section id="apply" aria-labelledby="apply-title" className={SECTION}>
      <div className="mx-auto grid max-w-screen-xl gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Eyebrow>Apply by email</Eyebrow>
          <h2 id="apply-title" className="mt-4 font-display type-heading text-balance">
            Tell us about <span className="text-link">your thing.</span>
          </h2>
          <p className="mt-5 type-lead text-pretty text-muted-foreground">
            Answer a few questions and this page writes the email for you. It opens in your own
            email app, addressed to Renor, and you press send.
          </p>
          <p
            data-testid="partner-apply-honesty"
            className="mt-5 rounded-2xl border border-border bg-card p-4 type-meta text-pretty"
          >
            <strong className="font-semibold">This is an email, not an upload.</strong>{' '}
            <span className="text-muted-foreground">
              Renor does not have an application inbox on this site yet, so your answers stay in
              your browser until you send the email yourself. A person reads every one.
            </span>
          </p>
          <ul className="mt-6 grid gap-3" aria-label="Good to know">
            {PROGRAM_GOOD_TO_KNOW.map((line) => (
              <li key={line} className="flex gap-3 type-meta text-pretty text-muted-foreground">
                <BadgeCheck aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-link" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="rounded-panel border border-border bg-card p-5 shadow-glow-sm sm:p-9">
            <PartnerApplyForm />
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 type-meta text-muted-foreground">
            <Mail aria-hidden="true" className="size-4 shrink-0" />
            Rather write it yourself?
            <a
              href={applicationMailto()}
              data-testid="partner-apply-template"
              className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline"
            >
              Open an email with just the questions
            </a>
            <span>
              or write to <span className="break-all text-foreground">{APPLICATION_EMAIL}</span>.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Closing ──────────────────────────────────────────────────────────── */

export function ProgramClosing() {
  return (
    <section
      aria-labelledby="program-cta-title"
      className="border-t border-border px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="relative isolate mx-auto max-w-screen-xl overflow-hidden rounded-panel border border-border bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 size-[30rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_22%,transparent),transparent_65%)] blur-2xl"
        />
        <h2
          id="program-cta-title"
          className="mx-auto max-w-2xl font-display type-heading text-balance"
        >
          New to Renor? <span className="text-link">See what it is first.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl type-lead text-pretty text-muted-foreground">
          Renor is the product behind the program. Have a look at what it does, or ask us anything
          before you apply.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild variant="brand" size="xl">
            <Link href="/renor">
              What Renor is <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="xl">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ── The whole page ───────────────────────────────────────────────────── */

export function PartnersProgramPage({ cards }: { cards: readonly PartnerCard[] }) {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <ProgramHero />
      <ProgramAudience />
      <ProgramExchange />
      <ProgramSteps />
      <ProgramPartners cards={cards} />
      <ProgramApply />
      <ProgramClosing />
    </main>
  );
}
