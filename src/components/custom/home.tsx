// @polsia:user-owned — the home page's closing sections: a build-log teaser and the closing call
// to action. The workspace story above them (hero stage, loop, workflows, receipts, today and
// direction) lives in workspace.tsx. Server components; every claim and status comes from
// MILESTONES and NEEDS, never from this file. On phones both stay compact: the newest log entry
// with its detail clamped to three lines, and the two actions side by side.
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { BuildLogTimeline } from '@/components/custom/build-log';
import { Eyebrow } from '@/components/custom/ecosystem';
import { NeedActionButton } from '@/components/custom/need-guide';
import { Button } from '@/components/ui/button';
import type { BuildLogNotes } from '@/lib/business/build-log';
import { MILESTONES, type Milestone, RENOR_APP_URL } from '@/lib/business/ecosystem';
import { NEEDS } from '@/lib/business/guide';
import './home.css';

/* ── Build-log teaser ──────────────────────────────────────────────────── */

/**
 * The newest entries of the build log. The page passes the log joined to production's release
 * (buildLogFor in src/lib/business/build-log.ts) and each release entry's notes link; without
 * them it shows the written log as it is.
 */
export function BuildLogTeaser({
  count = 2,
  entries = MILESTONES,
  notes,
}: {
  count?: number;
  entries?: readonly Milestone[];
  notes?: BuildLogNotes;
}) {
  return (
    <section
      id="updates"
      aria-labelledby="updates-title"
      className="scroll-mt-20 border-t border-border px-5 py-9 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-4xl">
        <Eyebrow>Build log</Eyebrow>
        <h2 id="updates-title" className="mt-3 font-display type-heading sm:mt-4">
          Progress you can inspect.
        </h2>
        <p className="mt-5 hidden max-w-xl type-lead text-pretty text-muted-foreground sm:block">
          Each entry says where the work lives, so nothing unfinished is presented as shipped.
        </p>
        <BuildLogTimeline
          entries={entries.slice(0, count)}
          newest={entries[0]}
          notes={notes}
          className="mt-6 sm:mt-10 max-sm:[&>li]:pb-0! max-sm:[&>li]:before:content-none! max-sm:[&>li:nth-child(n+2)]:hidden! max-sm:[&_.build-log-body>p]:line-clamp-3"
        />
        <Link
          href="/zero-to-proof#log"
          className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline sm:mt-8 md:ml-[calc(7.5rem+1.5rem+1.125rem+1.5rem)]"
        >
          Full build log on Zero to Proof · {entries.length} entries
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}

/* ── Closing call to action ────────────────────────────────────────────── */

function CtaRow({
  title,
  benefit,
  children,
}: {
  title: string;
  benefit: string;
  children: ReactNode;
}) {
  return (
    <li className="grid gap-3 border-t border-border py-4 first:border-t-0 first:pt-2 last:pb-0">
      <div>
        <h3 className="text-[1.0625rem] font-semibold tracking-tight">{title}</h3>
        <p className="mt-0.5 hidden type-meta text-muted-foreground sm:block">{benefit}</p>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </li>
  );
}

/**
 * The page's closing focal point: one orb glow behind the main action, and every other reason
 * someone visits (the NEEDS guide) as a row with its own buttons. Keeps the `#guide` anchor.
 */
export function HomeCta() {
  const needs = NEEDS.filter((need) => need.id !== 'renor');
  return (
    <section
      id="guide"
      aria-labelledby="guide-title"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-border px-5 py-9 sm:px-8 sm:py-24"
    >
      <div aria-hidden="true" className="home-cta-glow" />
      <div className="mx-auto grid max-w-screen-xl gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
        <div>
          <Eyebrow>Start here</Eyebrow>
          <h2 id="guide-title" className="mt-3 font-display type-title text-balance sm:mt-4">
            Bring Renor an objective. <span className="text-link">Free in preview.</span>
          </h2>
          <p className="mt-4 max-w-xl type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem] sm:mt-6">
            Open Renor in the browser on your computer or your phone, or become a tester and try new
            parts first.
            <span className="hidden sm:inline">
              {' '}
              Every feature shows its status, so you know what is ready.
            </span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-9">
            <Button asChild variant="brand" size="xl" className="max-sm:px-4">
              <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
                Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
            <Button asChild variant="outline" size="xl" className="max-sm:px-4">
              <Link href="/renor#beta">Become a tester</Link>
            </Button>
          </div>
        </div>
        <div className="hidden rounded-panel border border-border bg-card/90 p-6 shadow-xl backdrop-blur-sm sm:block sm:p-8">
          <p className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Or pick what you came for
          </p>
          <ul className="mt-3">
            {needs.map((need) => (
              <CtaRow key={need.id} title={need.title} benefit={need.benefit}>
                {need.actions.map((action) => (
                  <NeedActionButton key={action.href} action={action} quiet />
                ))}
              </CtaRow>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
