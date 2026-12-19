// @polsia:user-owned — the Renor introduction: one connected workspace, who it is for, the loop
// every objective moves through, outcome-led workflows on real, dated app screens (deep links such
// as /renor#code-ai still open the right one), every feature with its honest status, known
// limits, and the tester programme. Launch content lives in launch.ts; the workspace story and its
// captures in workspace-story.ts; area limits in ecosystem.ts.
import { ArrowDown, ArrowRight, ArrowUpRight, Info, Megaphone, ShoppingBag } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BetaInvite } from '@/components/custom/beta-invite';
import { Eyebrow, HeroGrid, SectionHeading } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { FounderOrb } from '@/components/custom/founder-orb';
import { FeatureGrid } from '@/components/custom/launch';
import { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } from '@/components/custom/phone-fold';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { LifetimeTeaser } from '@/components/custom/why-lifetime';
import {
  CaptureFrame,
  CaptureNote,
  ConnectedLoop,
  WorkflowShowcase,
} from '@/components/custom/workspace';
import { Button } from '@/components/ui/button';
import { CAPABILITIES, CAPABILITIES_PATH } from '@/lib/business/capabilities';
import { RENOR_APP_URL, RENOR_AREAS } from '@/lib/business/ecosystem';
import { AUDIENCES, BETA_EMAIL, LAUNCH_SOCIAL_IMAGE } from '@/lib/business/launch';
import { SEARCH_DESCRIPTIONS } from '@/lib/business/search-identity';
import { pageMetadata } from '@/lib/business/seo';
import { storeLink } from '@/lib/business/store';
import { CAPTURE, CAPTURES, INVENTED_EXAMPLES } from '@/lib/business/workspace-story';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Renor AI — one workspace, from objective to verified result',
  description: SEARCH_DESCRIPTIONS.renor,
  path: '/renor',
  socialTitle: 'Meet Renor by FounderLab: your intelligent workspace',
  image: LAUNCH_SOCIAL_IMAGE,
});

export default function RenorPage() {
  // The Renor Labs shop is linked only while it is open (store.ts).
  const shop = storeLink();
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: '/renor',
          name: 'Renor AI',
          description: SEARCH_DESCRIPTIONS.renor,
          trail: [],
        }}
      />
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="renor-title"
        className="relative isolate overflow-hidden border-b border-border px-5 pt-8 pb-10 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24"
      >
        <HeroGrid />
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <FounderOrb state="active" className="ws-rise size-16 sm:size-24" />
          <p className="ws-rise mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold tracking-[0.08em] uppercase shadow-xs [animation-delay:60ms] sm:mt-7">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-live" />
            Renor by FounderLab · In preview
          </p>
          <h1
            id="renor-title"
            className="ws-rise ws-hero-title mt-5 font-display text-balance [animation-delay:120ms] sm:mt-6"
          >
            One workspace, from objective to <span className="ws-accent">verified result.</span>
          </h1>
          <p className="ws-rise mt-4 max-w-2xl type-lead text-pretty text-muted-foreground [animation-delay:180ms] max-sm:text-[1.0625rem] sm:mt-6">
            Renor is your intelligent workspace for building, managing and growing. Chat, Code AI,
            the Website Builder, Projects, Notes and Tasks work as one: Renor understands the
            objective, does the work you allow, checks it, and keeps it ready to pick up again.
          </p>
          <div className="ws-rise mt-7 flex flex-wrap justify-center gap-3 [animation-delay:240ms] sm:mt-9">
            <Button asChild variant="brand" size="xl">
              <a href="#beta">
                Become a tester <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </Button>
            <Button asChild variant="outline" size="xl">
              <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
                Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          </div>
          <p className="ws-rise mt-4 type-meta text-muted-foreground [animation-delay:300ms] sm:mt-5">
            Free to start while in preview. No card, no paid plan yet.
          </p>
        </div>
        <figure className="ws-rise relative mx-auto mt-9 max-w-6xl sm:mt-16 [animation-delay:360ms]">
          <div aria-hidden="true" className="ws-stage-glow" />
          <CaptureFrame
            capture={CAPTURES.builder}
            preload
            sizes="(min-width: 1200px) 72rem, 92vw"
          />
          <figcaption className="mt-5 text-center">
            <CaptureNote note={INVENTED_EXAMPLES.harbour} />
          </figcaption>
        </figure>
      </section>

      {/* ── Who it is for ────────────────────────────────────────────── */}
      <section aria-labelledby="who" className="px-5 py-10 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="who"
            eyebrow="Who it is for"
            title="For people who make things, and want to keep making them."
            lede="Renor suits work that starts as a conversation and turns into something real: an answer, an app, a website, a plan you come back to."
          />
          {/* Three cards from 640px; on a phone one card with three rows, so it reads as a list. */}
          <div className="mt-6 grid gap-5 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:overflow-hidden max-sm:rounded-panel max-sm:border max-sm:border-border max-sm:bg-card sm:mt-12 md:grid-cols-3">
            {AUDIENCES.map((audience) => (
              <article
                key={audience.title}
                className="rounded-panel border border-border bg-card p-6 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-4 sm:p-7"
              >
                <h3 className="text-xl font-semibold tracking-tight max-sm:text-[1.0625rem]">
                  {audience.title}
                </h3>
                <p className="mt-3 type-copy text-pretty text-muted-foreground max-sm:mt-1.5 max-sm:type-meta">
                  {audience.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────── */}
      <section
        aria-labelledby="how"
        className="border-y border-border bg-band px-5 py-10 sm:px-8 sm:py-24"
      >
        <div className="ws-reveal mx-auto max-w-screen-xl">
          <SectionHeading
            id="how"
            eyebrow="How it works"
            title="One loop for every objective, with you in charge of what matters."
            lede="Whether you ask a question, plan a launch or build an app, the work moves through the same five steps. Steps that need your yes wait for your approval."
          />
          <ConnectedLoop className="mt-6 sm:mt-12" />
        </div>
      </section>

      {/* ── Product tour ─────────────────────────────────────────────── */}
      <section
        id="tour"
        aria-labelledby="tour-title"
        className="scroll-mt-20 px-5 py-10 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="tour-title"
            eyebrow="Product tour"
            title="What it does, on real screens."
            lede={
              <>
                Every picture is the real Renor app, captured from {CAPTURE.host} on {CAPTURE.label}
                . To keep the story in one place we used invented businesses:{' '}
                <strong className="text-foreground">Larkspur Cycles</strong> and{' '}
                <strong className="text-foreground">Harbour Lane Bikes</strong>. Neither is a
                customer.
              </>
            }
          />
          <div className="mt-6 sm:mt-12">
            <WorkflowShowcase deepLinks />
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section
        id="features"
        aria-labelledby="features-title"
        className="scroll-mt-20 border-y border-border bg-band px-5 py-10 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="features-title"
            eyebrow="Everything in Renor"
            title="What works today, what is in preview, what is next."
            lede="Each feature carries its real status, checked against the app. Planned means not built yet, and we say so."
          />
          <div className="mt-6 sm:mt-14">
            <FeatureGrid />
          </div>
          <Link
            href={CAPABILITIES_PATH}
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline sm:mt-10"
          >
            See all {CAPABILITIES.length} capabilities, room by room{' '}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      {/* ── Known limits ─────────────────────────────────────────────── */}
      <section aria-labelledby="limits" className="px-5 py-10 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="limits"
            eyebrow="Known limits"
            title="What it cannot do yet."
            lede="Said plainly, so you can decide what to rely on today."
          />
          {/* Four cards from 640px. On a phone each area folds to its name and opens in place
              (PhoneFold), in one list, so the four limits take four rows, not four screens. */}
          <ul className="mt-6 grid gap-4 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:overflow-hidden max-sm:rounded-panel max-sm:border max-sm:border-border max-sm:bg-card sm:mt-10 md:grid-cols-2">
            {RENOR_AREAS.map((area) => (
              <li
                key={area.id}
                id={`limit-${area.id}`}
                className="scroll-mt-24 rounded-panel border border-border bg-card p-5 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:px-4 max-sm:py-0 sm:p-6"
              >
                <PhoneFold id={`limit-${area.id}`}>
                  <h3 className="relative font-semibold max-sm:py-3">
                    <PhoneFoldToggle label={area.name} />
                  </h3>
                  <PhoneFoldPanel className="max-sm:pb-4">
                    <p className="mt-2 flex gap-3 type-copy text-pretty text-muted-foreground max-sm:mt-0 max-sm:type-meta">
                      <Info aria-hidden="true" className="mt-1 size-4 shrink-0 max-sm:mt-0.5" />
                      <span>{area.limits}</span>
                    </p>
                  </PhoneFoldPanel>
                </PhoneFold>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Testers ──────────────────────────────────────────────────── */}
      <section
        id="beta"
        aria-labelledby="beta-title"
        className="relative isolate scroll-mt-20 overflow-hidden border-y border-border bg-band px-5 py-10 sm:px-8 sm:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -bottom-40 -z-10 size-[36rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_18%,transparent),transparent_65%)]"
        />
        <div className="mx-auto grid max-w-screen-xl items-start gap-7 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Eyebrow>Testers</Eyebrow>
            <h2 id="beta-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              Help shape Renor before everyone else.
            </h2>
            <p className="mt-3 type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem] sm:mt-5">
              Testers try new parts of Renor before they reach everyone, and tell us what works and
              what does not. Tell us a little about what you want to build.
            </p>
            <ul className="mt-5 grid gap-2.5 type-copy max-sm:type-meta sm:mt-8 sm:gap-3">
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500"
                />
                The founder reads every request and replies by email.
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500"
                />
                No payment: Renor is free while it is in preview.
              </li>
              <li className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500"
                />
                Want to start straight away? The web preview is open to everyone.
              </li>
            </ul>
            <a
              href={RENOR_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline sm:mt-6"
            >
              Open the web preview <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div>
            <BetaInvite />
            <p className="mt-4 type-meta text-muted-foreground">
              Prefer to write it yourself? Email{' '}
              <a
                href={`mailto:${BETA_EMAIL}`}
                className="font-semibold text-link underline-offset-4 hover:underline"
              >
                {BETA_EMAIL}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      {/* ── Plans, Plugin Store, launch kit ──────────────────────────── */}
      <section aria-labelledby="more" className="px-5 py-10 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <h2 id="more" className="sr-only">
            Plans, the Plugin Store and the launch kit
          </h2>
          <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
            <article className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-7">
              <p className="text-sm font-semibold">Plans</p>
              <p className="mt-3 type-copy text-muted-foreground">
                Free is open today: chat, live calls, your own keys and local models are free for
                everyone. The monthly plans are paused, and nothing is on sale yet.
              </p>
              <LifetimeTeaser className="mt-5 mb-auto" />
              <Link
                href="/renor/plans"
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
              >
                Compare the plans <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </article>
            <article className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-7">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ShoppingBag aria-hidden="true" className="size-4 text-link" /> Renor Plugin Store
              </p>
              <p className="mt-3 flex-1 type-copy text-muted-foreground">
                Ready-to-use digital kits, sold through our Renor Labs shop on Plug&amp;Pay once
                sales open. Renor Labs is the shop’s name; FounderLab makes the kits.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 sm:mt-5">
                <Link
                  href="/plugins"
                  className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
                >
                  Browse the Plugin Store <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                {shop ? (
                  <a
                    href={shop}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
                  >
                    Renor Labs shop <ArrowUpRight aria-hidden="true" className="size-4" />
                    <span className="sr-only"> (opens Plug&amp;Pay in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </article>
            <article className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-7">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Megaphone aria-hidden="true" className="size-4 text-link" /> Launch kit
              </p>
              <p className="mt-3 flex-1 type-copy text-muted-foreground">
                Graphics, short descriptions, the 60-second film storyboard and press contact, ready
                to share.
              </p>
              <Link
                href="/launch-kit"
                className="mt-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
              >
                Open the launch kit <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </article>
          </div>
        </div>
      </section>
      <ExploreBand page="renor" />
    </main>
  );
}
