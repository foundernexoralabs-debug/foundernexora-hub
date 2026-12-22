// @polsia:user-owned — FounderLab's front door, led by Renor: one connected workspace that
// understands the objective, coordinates its parts, acts with your approval, verifies the outcome
// and keeps continuity. Every status comes from the capability registry (capabilities.ts) and
// every picture is a real, dated capture of app.renor.app (workspace-story.ts). The release named in
// the hero is read from production (live-release.ts), refreshed at most hourly; when production
// cannot be read the hero names no release at all.
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BrandMark } from '@/components/custom/brand-mark';
import { Eyebrow, HeroGrid } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { BuildLogTeaser, HomeCta } from '@/components/custom/home';
import { OperatorTools } from '@/components/custom/operator';
import { ProofLedger } from '@/components/custom/proof';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { WatchItWork } from '@/components/custom/watch';
import {
  ConnectedLoop,
  HeroStage,
  ResultReceipts,
  TodayAndDirection,
  WorkflowShowcase,
} from '@/components/custom/workspace';
import { Button } from '@/components/ui/button';
import appSnapshot from '@/lib/business/app-capabilities.snapshot.json';
import { buildLogFor, notesByEntry, notesReleases } from '@/lib/business/build-log';
import {
  CAPABILITIES,
  CAPABILITIES_CHECKED,
  CAPABILITIES_PATH,
  RENOR_APP_HOST,
} from '@/lib/business/capabilities';
import { MILESTONES, RENOR_APP_URL } from '@/lib/business/ecosystem';
import {
  capWithProduction,
  currentReleaseName,
  getLiveRelease,
  parseManifest,
  releaseAnchor,
} from '@/lib/business/live-release';
import { WHATS_NEW_PATH } from '@/lib/business/releases';
import { SEARCH_DESCRIPTIONS } from '@/lib/business/search-identity';
import { pageMetadata } from '@/lib/business/seo';
import { CAPTURE, POSITIONING_LEDE, TEST_BUILD } from '@/lib/business/workspace-story';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Renor by FounderLab — your intelligent workspace for building, managing and growing',
  description: SEARCH_DESCRIPTIONS.home,
  path: '/',
  absolute: true,
});

/** Re-read the live release at most once every six hours (ISR): LIVE_RELEASE_REVALIDATE. */
export const revalidate = 21600;

const readAtFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export default async function HomePage() {
  const live = await getLiveRelease();
  const releaseName = currentReleaseName(live);
  // Statuses capped at what production says now; proof from production's records, or the
  // committed snapshot's (said as such) when production cannot be read.
  const manifest = live.state === 'live' ? live.manifest : null;
  const lines = capWithProduction(CAPABILITIES, manifest);
  const proofManifest = manifest ?? parseManifest(appSnapshot);
  // The build log, with production's release on top when the written log has no entry for it.
  const buildLog = buildLogFor(live, MILESTONES);
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-hidden border-b border-border px-5 pt-8 pb-9 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24"
      >
        <HeroGrid />
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="ws-rise flex flex-wrap items-center justify-center gap-2.5">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold tracking-[0.1em] uppercase shadow-xs">
              <BrandMark className="size-4" animate={false} />
              Renor
              <span className="text-muted-foreground">by FounderLab</span>
            </p>
            <Link
              href={
                releaseName ? `${WHATS_NEW_PATH}#${releaseAnchor(releaseName)}` : WHATS_NEW_PATH
              }
              data-release={releaseName ?? undefined}
              className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-brand-500/35 bg-brand-50 px-4 py-1.5 text-sm font-semibold text-link transition-colors hover:border-brand-500/60 lg:min-h-9 lg:px-3.5 dark:bg-brand-500/10"
            >
              {releaseName ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-live shadow-[0_0_0_3px_color-mix(in_oklch,var(--live)_28%,transparent)]"
                  />
                  {releaseName} is live · What’s new
                </>
              ) : (
                'What’s new in Renor'
              )}
              <ArrowRight
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
          <h1
            id="hero-title"
            className="ws-rise ws-hero-title mt-5 font-display text-balance [animation-delay:80ms] sm:mt-7"
          >
            Your intelligent workspace for{' '}
            <span className="ws-accent">building, managing and growing.</span>
          </h1>
          <p className="ws-rise mt-4 max-w-2xl type-lead text-pretty text-muted-foreground [animation-delay:160ms] max-sm:text-[1.0625rem] sm:mt-6">
            {POSITIONING_LEDE}
          </p>
          <div className="ws-rise mt-7 flex flex-wrap justify-center gap-3 [animation-delay:240ms] sm:mt-9">
            <Button asChild variant="brand" size="xl">
              <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
                Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <Button asChild variant="outline" size="xl">
              <a href="#work">
                See it work <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </Button>
          </div>
          <p className="ws-rise mt-4 type-meta text-muted-foreground [animation-delay:300ms] sm:mt-5">
            Free to start, in your browser. Renor is in preview, with{' '}
            <Link
              href={CAPABILITIES_PATH}
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              every feature’s status shown
            </Link>
            .
          </p>
        </div>
        <div className="ws-rise [animation-delay:360ms]">
          <HeroStage />
        </div>
      </section>

      {/* ── One connected workspace ──────────────────────────────────── */}
      <section
        id="workspace"
        aria-labelledby="workspace-title"
        className="scroll-mt-20 px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="ws-reveal mx-auto max-w-screen-xl">
          <div className="max-w-3xl">
            <Eyebrow>One connected workspace</Eyebrow>
            <h2
              id="workspace-title"
              className="mt-3 font-display type-heading text-balance sm:mt-4"
            >
              Not a set of tools. One workspace that carries the work through.
            </h2>
            <p className="mt-5 hidden type-lead text-pretty text-muted-foreground sm:block">
              Every objective moves through the same five steps
              <span className="hidden sm:inline">, whichever part of Renor does the work</span>.
              Steps that need your yes wait for your approval
              <span className="hidden sm:inline">, on any device</span>.
            </p>
          </div>
          <ConnectedLoop className="mt-6 sm:mt-12" />
        </div>
      </section>

      {/* ── The tools it acts through ────────────────────────────────── */}
      <section
        id="tools"
        aria-labelledby="tools-title"
        className="scroll-mt-20 px-5 pb-9 sm:px-8 sm:pb-24"
      >
        <div className="ws-reveal mx-auto max-w-screen-xl">
          <div className="grid gap-4 sm:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
            <div>
              <Eyebrow>Tools and connections</Eyebrow>
              <h2 id="tools-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
                It does the work through real tools.
              </h2>
            </div>
            <p className="type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem]">
              Each step goes to the tool that fits it. Every tile shows its real status and what
              proved it, from the app’s own records, so you know which ones to lean on today.
            </p>
          </div>
          <div className="mt-6 sm:mt-12">
            <OperatorTools lines={lines} proofManifest={proofManifest} />
          </div>
          <p className="mt-4 type-meta text-muted-foreground">
            <Link
              href={CAPABILITIES_PATH}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline"
            >
              Every capability, with its status and proof
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </p>
        </div>
      </section>

      {/* ── Outcomes, on real screens ────────────────────────────────── */}
      <section
        id="work"
        aria-labelledby="work-title"
        className="scroll-mt-20 border-y border-border bg-band px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>What it does today</Eyebrow>
            <h2 id="work-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              Outcomes, shown on real screens.
            </h2>
            <p className="mt-5 hidden type-lead text-pretty text-muted-foreground sm:block">
              Each one captured from {CAPTURE.host} on {CAPTURE.label}, with its status taken from
              the capability list.
            </p>
          </div>
          <div className="mt-5 sm:mt-12">
            <WorkflowShowcase />
          </div>
        </div>
      </section>

      {/* ── Receipts, from our own test builds ───────────────────────── */}
      <section
        id="proof"
        aria-labelledby="proof-title"
        className="scroll-mt-20 px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="ws-reveal mx-auto grid max-w-screen-xl gap-6 sm:gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <Eyebrow>Receipts from our own test builds</Eyebrow>
            <h2 id="proof-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              Results you can check, not claims to trust.
            </h2>
            <p className="mt-3 type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem] sm:mt-5">
              <span className="hidden sm:inline">
                Renor says what it checked, what it did and what is still waiting on you. These are
                its own words, quoted from the screens above.
              </span>
              <span className="sm:hidden">
                What it checked, what it did and what waits on you, quoted from the screens above.
              </span>
            </p>
            <p
              data-test-builds
              className="mt-3 type-meta text-pretty text-muted-foreground sm:mt-4"
            >
              <span className="hidden sm:inline">{TEST_BUILD.line}</span>
              <span className="sm:hidden">{TEST_BUILD.lineShort}</span>
            </p>
          </div>
          <ResultReceipts />
        </div>
      </section>

      {/* ── Today and direction ──────────────────────────────────────── */}
      <section
        id="status"
        aria-labelledby="status-title"
        className="scroll-mt-20 border-y border-border bg-band px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="ws-reveal mx-auto max-w-screen-xl">
          <div className="max-w-3xl">
            <Eyebrow>Honest status</Eyebrow>
            <h2 id="status-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              What works today, and what is direction.
            </h2>
          </div>
          <div className="mt-6 sm:mt-10">
            <TodayAndDirection
              capabilities={lines}
              source={
                manifest && live.state === 'live' ? (
                  <>
                    Statuses read from {RENOR_APP_HOST} on{' '}
                    <time dateTime={live.readAt}>{readAtFormat.format(new Date(live.readAt))}</time>
                    .
                  </>
                ) : (
                  <>Statuses as last checked on {CAPABILITIES_CHECKED.label}.</>
                )
              }
            />
            {proofManifest ? (
              <ProofLedger
                className="mt-3 sm:mt-5"
                manifest={proofManifest}
                source={manifest ? 'production' : 'snapshot'}
                readAtIso={live.state === 'live' ? live.readAt : undefined}
                checkedLabel={CAPABILITIES_CHECKED.label}
              />
            ) : null}
          </div>
        </div>
      </section>

      <WatchItWork />
      <BuildLogTeaser entries={buildLog} notes={notesByEntry(buildLog, notesReleases(live))} />
      <HomeCta />
      <ExploreBand page="home" />
    </main>
  );
}
