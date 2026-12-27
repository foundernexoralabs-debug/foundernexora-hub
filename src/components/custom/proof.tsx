// @polsia:user-owned — proof beside a status: how far a capability has been proven, in the app's
// own records (src/lib/business/proof.ts). Server components, no client JavaScript.
//
//   <ProofChip>    one line's proof, quiet, under its status badge;
//   <ProofLedger>  every capability the app lists, counted by how it was proven, as one bar.
// Styles: the "Proof" block in src/app/custom-style.css.
import { CircleDashed, FlaskConical, ShieldCheck, ShieldHalf } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';
import type { AppManifest, VerificationState } from '@/lib/business/app-sync';
import { RENOR_APP_HOST } from '@/lib/business/capabilities';
import { PROOF, type Proof, proofDate, proofSummary } from '@/lib/business/proof';
import { cn } from '@/lib/utils';

const ICONS: Record<VerificationState, ComponentType<SVGProps<SVGSVGElement>>> = {
  'verified-production': ShieldCheck,
  'verified-preview': ShieldCheck,
  partial: ShieldHalf,
  'tests-only': FlaskConical,
  unverified: CircleDashed,
};

/** "Proven: in production · 4 Dec 2026", in the quiet meta style. */
export function ProofChip({ proof, className }: { proof: Proof; className?: string }) {
  const Icon = ICONS[proof.state];
  const entry = PROOF[proof.state];
  const date = proofDate(proof.lastVerified);
  return (
    <span
      className={cn('proof-chip', className)}
      data-proof={proof.state}
      title={entry.description}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>
        <span className="proof-chip-label">Proven </span>
        {entry.short.charAt(0).toLowerCase() + entry.short.slice(1)}
        {date ? (
          <>
            {' · '}
            <time dateTime={proof.lastVerified ?? undefined}>{date}</time>
          </>
        ) : null}
      </span>
    </span>
  );
}

const readAt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Every capability the app lists, counted by how it was proven. `source` says whose records these
 * are: production's, read at `readAtIso`, or the committed snapshot, as last checked on
 * `checkedLabel` (never presented as current).
 */
export function ProofLedger({
  manifest,
  source,
  readAtIso,
  checkedLabel,
  className,
  headingLevel = 'h3',
}: {
  manifest: AppManifest;
  source: 'production' | 'snapshot';
  readAtIso?: string;
  checkedLabel: string;
  className?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const summary = proofSummary(manifest);
  const Heading = headingLevel;
  const shown = summary.states.filter((entry) => entry.count > 0);
  return (
    <section
      aria-labelledby="proof-ledger-title"
      data-proof-ledger={source}
      className={cn(
        'proof-ledger rounded-panel border border-border bg-card p-5 sm:p-8',
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="max-w-2xl">
          <Heading id="proof-ledger-title" className="font-display type-subheading">
            How each capability is proven
          </Heading>
          <p className="mt-2 type-meta text-pretty text-muted-foreground">
            The app keeps a record of what checked each of its {summary.total} capabilities.{' '}
            {summary.realRuns} have been through at least one real run; the rest are covered by
            automated tests, or are not built yet.
          </p>
        </div>
        <p className="proof-ledger-figure" aria-hidden="true">
          <span className="font-display text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
            {summary.realRuns}
          </span>
          <span className="type-meta text-muted-foreground">/ {summary.total} in a real run</span>
        </p>
      </div>

      <div className="proof-bar mt-6" aria-hidden="true">
        {shown.map(({ state, count }) => (
          <span
            key={state}
            className="proof-bar-segment"
            data-proof={state}
            style={{ flexGrow: count }}
          />
        ))}
      </div>

      <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-5">
        {summary.states.map(({ state, count }) => (
          <li
            key={state}
            data-proof-count={`${state}:${count}`}
            className="flex items-start gap-2.5 lg:flex-col lg:gap-1.5"
          >
            <span aria-hidden="true" className="proof-dot mt-1.5 lg:mt-0" data-proof={state} />
            <span className="min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="font-display text-lg font-semibold tabular-nums">{count}</span>
                <span className="text-[0.9375rem] font-semibold leading-snug">
                  {PROOF[state].label}
                </span>
              </span>
              <span className="mt-0.5 block type-meta text-pretty text-muted-foreground max-sm:hidden">
                {PROOF[state].description}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-6 border-t border-border pt-4 type-meta text-pretty text-muted-foreground">
        {source === 'production' && readAtIso ? (
          <>
            Read from {RENOR_APP_HOST}/capabilities.json on{' '}
            <time dateTime={readAtIso}>{readAt.format(new Date(readAtIso))}</time>, the list the app
            publishes about itself.
          </>
        ) : (
          <>
            The live app could not be read just now, so these are its records as last checked on{' '}
            {checkedLabel}.
          </>
        )}
      </p>
    </section>
  );
}
