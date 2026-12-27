// @polsia:user-owned — the sections of a Renor partner page (/partners/<slug>).
//
// Every section is driven by the partner's content file through partnerView(): a section whose
// data is missing returns null, so an unfilled page shows only what is true today, never a
// placeholder. What Renor is comes from the site's approved copy (src/lib/business/partners.ts).
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Globe,
  HeartHandshake,
  Instagram,
  MapPin,
  Ticket,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Eyebrow, HeroGrid, SectionHeading } from '@/components/custom/ecosystem';
import { FounderOrb } from '@/components/custom/founder-orb';
import { FEATURE_ICONS, FeatureStatusBadge } from '@/components/custom/launch';
import { Button } from '@/components/ui/button';
import {
  displayUrl,
  formatPartnerDate,
  isDraft,
  missingFields,
  PARTNER_MESSAGE,
  PARTNERS_BASE_PATH,
  type PartnerProfile,
  type PartnerView,
  partnerSentence,
  partnerView,
  RENOR_APP,
  RENOR_INTRO,
  RENOR_LIVE_FEATURES,
  RENOR_STATUS_LINE,
  RENOR_SUMMARY,
} from '@/lib/business/partners';

const SECTION = 'scroll-mt-20 px-5 py-20 sm:px-8 sm:py-28';
const TEXT_LINK =
  'inline-flex min-h-11 items-center gap-1.5 font-semibold text-link underline-offset-4 hover:underline';

/** An external link that says, to screen readers too, that it opens a new tab. */
function NewTab({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function ExploreRenorButton() {
  return (
    <Button asChild variant="brand" size="xl">
      <NewTab href={RENOR_APP.url}>
        Explore Renor <ArrowUpRight aria-hidden="true" className="size-4" />
      </NewTab>
    </Button>
  );
}

/* ── Draft banner ─────────────────────────────────────────────────────── */

/** Shown only while the partner is a draft: what the page is, and what is still missing. */
export function PartnerDraftBanner({ partner }: { partner: PartnerProfile }) {
  if (!isDraft(partner)) return null;
  const missing = missingFields(partner);
  return (
    <aside
      aria-label="Draft status"
      data-testid="partner-draft-banner"
      className="border-b border-preview/40 bg-preview/10 px-5 sm:px-8"
    >
      <div className="mx-auto max-w-screen-xl py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="status-badge" data-tone="preview">
            <span aria-hidden="true" className="status-badge-dot" />
            Draft — awaiting approval
          </span>
          <p className="type-meta text-foreground">
            Not public yet: hidden from search engines and from the site’s navigation until Renor
            and {partner.workingName} approve it.
          </p>
        </div>
        {missing.length ? (
          <details className="group mt-2 type-meta">
            <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-foreground underline-offset-4 hover:underline">
              {missing.length} details still needed from {partner.workingName}
              <ArrowDown
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <ul className="mt-2 mb-2 grid gap-x-8 gap-y-1.5 text-muted-foreground sm:grid-cols-2 lg:grid-cols-3">
              {missing.map((field) => (
                <li key={field.key} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-preview"
                  />
                  {field.label}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
    </aside>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

export function PartnerHero({
  view,
  sentence,
  fallbackLabel = 'Renor partnerships',
}: {
  view: PartnerView;
  /** One sentence introducing the partnership (partnerSentence). */
  sentence: string;
  /** The pill's text while there is no public name. */
  fallbackLabel?: string;
}) {
  const name = view.profile?.name;
  return (
    <section className="relative isolate overflow-hidden border-b border-border px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24">
      <HeroGrid />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-14rem] left-1/2 -z-10 size-[44rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_24%,transparent),transparent_65%)] blur-2xl"
      />
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <FounderOrb state="active" className="size-20 sm:size-24" />
        <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold tracking-[0.08em] uppercase shadow-xs">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-orb-2" />
          {name ? `Renor × ${name}` : fallbackLabel}
        </p>
        <h1 className="mt-6 font-display type-title text-balance">
          {PARTNER_MESSAGE.lead} <span className="text-link">{PARTNER_MESSAGE.highlight}</span>
        </h1>
        <p className="mt-6 max-w-2xl type-lead text-pretty text-muted-foreground">
          {sentence} {RENOR_SUMMARY}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ExploreRenorButton />
          <Button asChild variant="outline" size="xl">
            <a href="#about-renor">
              What Renor does <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </Button>
        </div>
        <p className="mt-5 type-meta text-muted-foreground">
          {RENOR_STATUS_LINE} Opens {RENOR_APP.display}.
        </p>
      </div>
    </section>
  );
}

/* ── What Renor is ────────────────────────────────────────────────────── */

export function AboutRenor() {
  return (
    <section
      id="about-renor"
      aria-labelledby="about-renor-title"
      className={`${SECTION} border-b border-border bg-band`}
    >
      <div className="mx-auto grid max-w-screen-xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SectionHeading
            id="about-renor-title"
            eyebrow="What Renor is"
            title={
              <>
                Think it. Build it. <span className="text-link">Keep it.</span>
              </>
            }
            lede={RENOR_INTRO}
          />
          <div className="mt-9 flex flex-wrap gap-3">
            <ExploreRenorButton />
            <Button asChild variant="outline" size="xl">
              <Link href="/renor">More about Renor</Link>
            </Button>
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Available in Renor today">
          {RENOR_LIVE_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.icon];
            return (
              <li
                key={feature.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6 sm:last:odd:col-span-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link"
                  >
                    <Icon className="size-5" />
                  </span>
                  <FeatureStatusBadge status="available" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 type-copy text-pretty text-muted-foreground">{feature.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ── The partner ──────────────────────────────────────────────────────── */

function EventDetails({ event }: { event: NonNullable<PartnerView['event']> }) {
  const rows = [
    { icon: CalendarDays, term: 'Date', detail: event.date ? formatPartnerDate(event.date) : null },
    { icon: Ticket, term: 'Event', detail: event.name },
    { icon: MapPin, term: 'Venue', detail: event.venue },
  ].filter((row) => row.detail);
  return (
    <div data-testid="partner-event" className="mt-10 rounded-2xl border border-border bg-card">
      <h3 className="border-b border-border px-5 py-4 font-display text-lg font-semibold tracking-tight sm:px-6">
        {event.heading}
      </h3>
      {rows.length ? (
        <dl className="divide-y divide-border">
          {rows.map(({ icon: Icon, term, detail }) => (
            <div key={term} className="flex items-start gap-4 px-5 py-4 sm:px-6">
              <Icon aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
              <dt className="w-16 shrink-0 text-sm font-semibold">{term}</dt>
              <dd className="type-copy text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {event.officialUrl ? (
        <div className="border-t border-border px-5 py-3 sm:px-6">
          <NewTab href={event.officialUrl} className={TEXT_LINK}>
            Official event page <ArrowUpRight aria-hidden="true" className="size-4" />
          </NewTab>
        </div>
      ) : null}
    </div>
  );
}

/** The partner's named projects: what they have made or are building, each with its own link. */
function ProjectList({ projects }: { projects: PartnerView['projects'] }) {
  if (!projects.length) return null;
  return (
    <div data-testid="partner-projects" className="mt-10">
      <h3 className="font-display text-lg font-semibold tracking-tight">Projects</h3>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {projects.map((project) => (
          <li key={project.name} className="rounded-2xl border border-border bg-card p-5">
            <p className="font-semibold">{project.name}</p>
            {project.description ? (
              <p className="mt-1.5 type-meta text-pretty text-muted-foreground">
                {project.description}
              </p>
            ) : null}
            {project.url ? (
              <NewTab href={project.url} className={`${TEXT_LINK} mt-1 break-all`}>
                {displayUrl(project.url)}
                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </NewTab>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PartnerSection({ view }: { view: PartnerView }) {
  const profile = view.profile;
  if (!profile) return null;
  const photo = profile.photo;
  return (
    <section
      id="partnership"
      aria-labelledby="partnership-title"
      data-testid="partner-profile"
      className={SECTION}
    >
      <div
        className={
          photo
            ? 'mx-auto grid max-w-screen-xl items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16'
            : 'mx-auto max-w-3xl'
        }
      >
        {photo ? (
          <figure className="overflow-hidden rounded-panel border border-border bg-card shadow-glow-sm">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(min-width: 1024px) 32rem, 100vw"
              className="h-auto w-full"
            />
          </figure>
        ) : null}
        <div>
          <Eyebrow>The partnership</Eyebrow>
          <h2 id="partnership-title" className="mt-4 font-display type-heading text-balance">
            Meet {profile.name}
          </h2>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 type-meta text-muted-foreground">
            <span className="rounded-full border border-border bg-card px-3 py-1 font-semibold text-foreground">
              {profile.chip}
            </span>
            {profile.line}
          </p>
          {profile.organisation ? (
            <p
              data-testid="partner-organisation"
              className="mt-3 flex items-center gap-2 type-meta text-muted-foreground"
            >
              <Building2 aria-hidden="true" className="size-4 shrink-0" />
              {profile.organisation}
            </p>
          ) : null}
          {view.partnershipSummary ? (
            <p data-testid="partner-summary" className="mt-6 type-lead text-pretty">
              {view.partnershipSummary}
            </p>
          ) : null}
          {profile.intro ? (
            <figure data-testid="partner-intro" className="mt-8 border-l-2 border-orb-2 pl-5">
              <blockquote className="type-lead text-pretty">{profile.intro}</blockquote>
              <figcaption className="mt-3 type-meta text-muted-foreground">
                {profile.name}, in their own words
              </figcaption>
            </figure>
          ) : null}
          {profile.website || profile.instagram ? (
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1">
              {profile.website ? (
                <NewTab href={profile.website.url} className={`${TEXT_LINK} break-all`}>
                  <Globe aria-hidden="true" className="size-4 shrink-0" />
                  {profile.website.display}
                </NewTab>
              ) : null}
              {profile.instagram ? (
                <NewTab href={profile.instagram.url} className={TEXT_LINK}>
                  <Instagram aria-hidden="true" className="size-4" />@{profile.instagram.handle} on
                  Instagram
                </NewTab>
              ) : null}
            </p>
          ) : null}
          {view.event ? <EventDetails event={view.event} /> : null}
          <ProjectList projects={view.projects} />
          <p className="mt-8 type-meta text-pretty text-muted-foreground">
            Renor supports {profile.name}’s ambition. This is a partnership, not a product review:
            it does not mean {profile.name} uses or endorses any particular Renor feature.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── The optional charity link ────────────────────────────────────────── */

export function CharitySection({ view }: { view: PartnerView }) {
  const charity = view.charity;
  if (!charity) return null;
  return (
    <section
      id="charity"
      aria-labelledby="charity-title"
      data-testid="partner-charity"
      className="border-t border-border px-5 py-16 sm:px-8 sm:py-20"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-6 rounded-panel border border-dashed border-line-strong p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            <HeartHandshake aria-hidden="true" className="size-4" /> Optional · Charity
          </p>
          <h2 id="charity-title" className="mt-3 font-display type-subheading">
            Support {charity.name}
          </h2>
          <p className="mt-2 type-meta text-pretty text-muted-foreground">
            Separate from the partnership. Giving is entirely optional and happens on {charity.name}
            ’s own website; Renor does not receive or handle any of it.
          </p>
        </div>
        <Button asChild variant="outline" size="xl" className="shrink-0">
          <NewTab href={charity.url}>
            Visit {charity.name} <ArrowUpRight aria-hidden="true" className="size-4" />
          </NewTab>
        </Button>
      </div>
    </section>
  );
}

/* ── Closing call to action ───────────────────────────────────────────── */

export function PartnerClosing() {
  return (
    <section
      aria-labelledby="partner-cta-title"
      className="border-t border-border px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="relative isolate mx-auto max-w-screen-xl overflow-hidden rounded-panel border border-border bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 size-[30rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--brand-500)_22%,transparent),transparent_65%)] blur-2xl"
        />
        <h2
          id="partner-cta-title"
          className="mx-auto max-w-2xl font-display type-heading text-balance"
        >
          Your ambition, <span className="text-link">put to work.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl type-lead text-pretty text-muted-foreground">
          Plan it in Chat, build it with Code AI or the Website Builder, and keep it in Projects.{' '}
          {RENOR_STATUS_LINE}
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ExploreRenorButton />
          <Button asChild variant="outline" size="xl">
            <Link href={PARTNERS_BASE_PATH}>
              About Renor Partners <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ── The whole page ───────────────────────────────────────────────────── */

/** The partner page body. Sections without data render nothing. */
export function PartnerPage({ partner }: { partner: PartnerProfile }) {
  const view = partnerView(partner);
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <PartnerDraftBanner partner={partner} />
      <PartnerHero view={view} sentence={partnerSentence(partner)} />
      <AboutRenor />
      <PartnerSection view={view} />
      <CharitySection view={view} />
      <PartnerClosing />
    </main>
  );
}
