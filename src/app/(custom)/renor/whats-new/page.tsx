// @polsia:user-owned — /renor/whats-new: the Renor app's release notes, newest first, in the words
// each release shipped with. The newest release is the one live on app.renor.app (Release 8, since
// 30 November 2026). The app's next release, Release 9, joins the top only when its switch is on
// (src/lib/business/release-9.ts); until then nothing from it shows. Content: releases.ts.
import { ArrowUpRight, FlaskConical } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { Button } from '@/components/ui/button';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import { FOUNDER } from '@/lib/business/founder';
import { LATEST_RELEASE, RELEASES, type Release, WHATS_NEW_PATH } from '@/lib/business/releases';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

const DESCRIPTION = `What changed in Renor, release by release, in plain words. ${LATEST_RELEASE.title} is the release live on app.renor.app now.`;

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

function ReleaseEntry({ release, latest }: { release: Release; latest: boolean }) {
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
          <time dateTime={release.date} className="type-mono">
            {formatDate(release.date)}
          </time>
          {latest ? (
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
          latest &&
            'whats-new-latest relative isolate overflow-hidden rounded-panel border border-border bg-card p-6 shadow-lg sm:p-9',
        )}
      >
        {latest ? (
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

export default function WhatsNewPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: WHATS_NEW_PATH,
          name: 'What’s new in Renor',
          description: DESCRIPTION,
          trail: [{ name: 'Renor AI', path: '/renor' }],
          dateModified: LATEST_RELEASE.date,
        }}
      />
      <PageHero
        eyebrow="What’s new"
        title="What changed in Renor, release by release."
        lede={
          <>
            Every release of the Renor app, in the words it shipped with. Only what is live is
            listed.{' '}
            <strong className="font-semibold text-foreground">
              {LATEST_RELEASE.title} is live now.
            </strong>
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
          <a href={`#${LATEST_RELEASE.id}`}>Read {LATEST_RELEASE.title}</a>
        </Button>
      </PageHero>

      <section aria-label="Releases" className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          {RELEASES.map((release, index) => (
            <ReleaseEntry key={release.id} release={release} latest={index === 0} />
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
