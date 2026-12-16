// @polsia:user-owned — /renor/whats-new: the Renor app's release notes, newest first, in the words
// each release shipped with. Content: releases.ts. Which release is live now is read from
// production (live-release.ts, refreshed at most hourly): that entry is marked "Live now", and a
// release production names that releases.ts does not list yet is shown on top in the app's own
// words. When production cannot be read, no release is called live.
import { ArrowUpRight, FlaskConical, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { PageHero } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { Button } from '@/components/ui/button';
import { CAPABILITIES_PATH, RENOR_APP_HOST } from '@/lib/business/capabilities';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import { FOUNDER } from '@/lib/business/founder';
import { currentReleaseName, getLiveRelease, type LiveRelease } from '@/lib/business/live-release';
import { proofSummary } from '@/lib/business/proof';
import { type Release, WHATS_NEW_PATH, whatsNewEntries } from '@/lib/business/releases';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

const DESCRIPTION =
  'What changed in Renor, release by release, in plain words, with the release live on app.renor.app marked.';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'What’s new in Renor',
  description: DESCRIPTION,
  path: WHATS_NEW_PATH,
});

const longDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const formatDate = (iso: string) => longDate.format(new Date(`${iso}T00:00:00Z`));

/** Where "Live now" comes from: production's own /version.json, as read for this page. */
interface LiveReceipt {
  build: string | null;
  builtAt: string | null;
  readAt: string;
}

function ReleaseEntry({
  release,
  featured,
  live,
  receipt,
}: {
  release: Release;
  featured: boolean;
  live: boolean;
  receipt?: LiveReceipt;
}) {
  const headingId = `${release.id}-title`;
  return (
    <article
      id={release.id}
      aria-labelledby={headingId}
      className="grid scroll-mt-24 gap-6 border-t border-border py-12 first:border-t-0 first:pt-0 sm:py-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12"
    >
      <header className="lg:sticky lg:top-28 lg:self-start">
        <h2 id={headingId} className="font-display type-heading whitespace-nowrap">
          {release.title}
        </h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 type-meta text-muted-foreground">
          {release.date ? (
            <time dateTime={release.date} className="type-mono">
              {formatDate(release.date)}
            </time>
          ) : null}
          {live ? (
            <span className="status-badge" data-tone="live">
              <span aria-hidden="true" className="status-badge-dot" />
              Live now
            </span>
          ) : null}
        </p>
      </header>

      <div
        className={cn(
          'min-w-0',
          featured &&
            'whats-new-latest relative isolate overflow-hidden rounded-panel border border-border bg-card p-6 shadow-lg sm:p-9',
        )}
      >
        {featured ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_22%,transparent),transparent_66%)]"
          />
        ) : null}

        {release.intro ? (
          <figure className="mb-9 border-l-2 border-brand-500 pl-5">
            <blockquote className="type-lead text-pretty">{release.intro}</blockquote>
            <figcaption className="mt-3 type-meta text-muted-foreground">
              {FOUNDER.byline}
            </figcaption>
          </figure>
        ) : null}

        <div className={cn('grid gap-x-10 gap-y-9', release.groups.length > 1 && 'md:grid-cols-2')}>
          {release.groups.map((group) => (
            <section key={group.title || release.id} aria-label={group.title || undefined}>
              {group.title ? (
                <h3 className="text-sm font-semibold tracking-[0.12em] text-link uppercase">
                  {group.title}
                </h3>
              ) : null}
              <ul className={cn('grid gap-3.5', group.title && 'mt-4')}>
                {group.notes.map((note) => (
                  <li key={note} className="flex gap-3 type-copy">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brand-500"
                    />
                    <span className="text-pretty">{note}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {live && receipt ? (
          <p
            data-live-receipt=""
            className="mt-9 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-5 type-meta text-muted-foreground"
          >
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-live" />
            <span>
              Live on {RENOR_APP_HOST}: read from its /version.json on{' '}
              <time dateTime={receipt.readAt}>{formatDate(receipt.readAt.slice(0, 10))}</time>
              {receipt.build ? (
                <>
                  , build <code className="type-mono text-foreground">{receipt.build}</code>
                </>
              ) : null}
              {receipt.builtAt ? (
                <>
                  , built{' '}
                  <time dateTime={receipt.builtAt}>{formatDate(receipt.builtAt.slice(0, 10))}</time>
                </>
              ) : null}
              .
            </span>
          </p>
        ) : null}

        {release.stillProving?.length ? (
          <section
            aria-labelledby={`${release.id}-proving`}
            className="mt-10 rounded-2xl border border-dashed border-border bg-band p-5 sm:p-6"
          >
            <h3
              id={`${release.id}-proving`}
              className="flex items-center gap-2 text-[0.9375rem] font-semibold"
            >
              <FlaskConical aria-hidden="true" className="size-4 text-link" />
              Still being proven with real AI providers
            </h3>
            <ul className="mt-3 grid gap-2.5 type-copy text-muted-foreground">
              {release.stillProving.map((item) => (
                <li key={item} className="text-pretty">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Beside the hero: what is on app.renor.app right now, read from its own files. When production
 * cannot be read it says so and names nothing (live-release.ts, the honesty rule).
 */
function OnTheAppNow({ live }: { live: LiveRelease }) {
  if (live.state !== 'live')
    return (
      <aside
        aria-labelledby="on-app-title"
        data-on-app="unavailable"
        className="rounded-3xl border border-dashed border-line-strong bg-card/70 p-6 sm:p-7"
      >
        <h2 id="on-app-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
          On {RENOR_APP_HOST} now
        </h2>
        <p className="mt-4 type-copy text-pretty text-muted-foreground">
          The live app could not be read just now, so no release is named here. The notes below are
          every release that has shipped.
        </p>
      </aside>
    );
  const summary = live.manifest ? proofSummary(live.manifest) : null;
  const facts: ({ term: string; detail: ReactNode } | null)[] = [
    live.date ? { term: 'Live since', detail: formatDate(live.date) } : null,
    live.appVersion
      ? {
          term: 'Build',
          detail: <code className="type-mono">{live.appVersion.slice(0, 7)}</code>,
        }
      : null,
    live.notes.length
      ? {
          term: 'In this release',
          detail: `${live.notes.length} ${live.notes.length === 1 ? 'note' : 'notes'}`,
        }
      : null,
    summary
      ? {
          term: 'Capabilities',
          detail: (
            <Link
              href={`${CAPABILITIES_PATH}#how-we-decide`}
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              {summary.total}, {summary.realRuns} through a real run
            </Link>
          ),
        }
      : null,
  ];
  return (
    <aside
      aria-labelledby="on-app-title"
      data-on-app={live.name}
      className="relative isolate overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--live)_18%,transparent),transparent_66%)]"
      />
      <div className="flex items-center justify-between gap-3">
        <h2 id="on-app-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
          On {RENOR_APP_HOST} now
        </h2>
        <span className="status-badge" data-tone="live">
          <span aria-hidden="true" className="status-badge-dot" />
          Live
        </span>
      </div>
      <p className="mt-5 font-display text-5xl leading-none font-semibold tracking-tight sm:text-6xl">
        {live.name}
      </p>
      <dl className="mt-6 grid gap-3 border-t border-border pt-5">
        {facts.map((fact) =>
          fact ? (
            <div key={fact.term} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
              <dt className="type-meta text-muted-foreground">{fact.term}</dt>
              <dd className="type-meta font-medium text-foreground">{fact.detail}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <p className="mt-5 type-meta text-pretty text-muted-foreground">
        Read from the app’s own /version.json and /capabilities.json on{' '}
        <time dateTime={live.readAt}>{formatDate(live.readAt.slice(0, 10))}</time>.
      </p>
    </aside>
  );
}

/** Re-read the live release at most once every six hours (ISR): LIVE_RELEASE_REVALIDATE. */
export const revalidate = 21600;

export default async function WhatsNewPage() {
  const live = await getLiveRelease();
  const liveName = currentReleaseName(live);
  const { entries, liveId } = whatsNewEntries(live);
  const newest = entries[0] as Release;
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: WHATS_NEW_PATH,
          name: 'What’s new in Renor',
          description: DESCRIPTION,
          trail: [{ name: 'Renor AI', path: '/renor' }],
          dateModified: entries.find((release) => release.date)?.date,
        }}
      />
      <PageHero
        eyebrow="What’s new"
        title="What changed in Renor, release by release."
        aside={<OnTheAppNow live={live} />}
        lede={
          <>
            Every release of the Renor app, in the words it shipped with. Only what has shipped is
            listed.
            {liveName ? (
              <>
                {' '}
                <strong className="font-semibold text-foreground">
                  {liveName} is live now
                  {live.state === 'live' && live.date ? `, since ${formatDate(live.date)}` : ''}.
                </strong>
              </>
            ) : null}
          </>
        }
      >
        <Button asChild variant="brand" size="xl">
          <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
            Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a href={`#${liveId ?? newest.id}`}>Read {liveId ? liveName : 'the newest notes'}</a>
        </Button>
      </PageHero>

      <section aria-label="Releases" className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          {entries.map((release, index) => (
            <ReleaseEntry
              key={release.id}
              release={release}
              featured={liveId ? release.id === liveId : index === 0}
              live={release.id === liveId}
              receipt={
                live.state === 'live'
                  ? {
                      build: live.appVersion ? live.appVersion.slice(0, 7) : null,
                      builtAt: live.builtAt,
                      readAt: live.readAt,
                    }
                  : undefined
              }
            />
          ))}
          <p className="mt-6 border-t border-border pt-8 type-meta text-muted-foreground">
            Before Release 2, Renor’s progress is in{' '}
            <Link
              href="/zero-to-proof#log"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              the build log on Zero to Proof
            </Link>
            .
          </p>
        </div>
      </section>
      <ExploreBand page="whats-new" />
    </main>
  );
}
