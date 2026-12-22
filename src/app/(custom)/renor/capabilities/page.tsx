// @polsia:user-owned — /renor/capabilities: everything Renor can do today, room by room, each
// with its honest status (live, preview or planned) and the main known limit of each room.
// Every line comes from src/lib/business/capabilities.ts; the same list feeds the featureList in
// Renor's structured data, so search engines read exactly what people read.
// On a phone each room folds into an expandable group, the first one open (phone-fold.tsx);
// from 640px up the page is laid out in full.
//
// Live data (live-release.ts, refreshed at most hourly): each status is capped at what production's
// own manifest says now, the release it was checked against is named only when production was
// read, and what the app lists that this page does not describe yet is shown in the app's words.
import { ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AREA_ICONS } from '@/components/custom/capability-icons';
import { CapabilityIndex } from '@/components/custom/capability-index';
import { PageHero, StatusBadge } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } from '@/components/custom/phone-fold';
import { ProofChip, ProofLedger } from '@/components/custom/proof';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { Button } from '@/components/ui/button';
import appSnapshot from '@/lib/business/app-capabilities.snapshot.json';
import type { AppManifest } from '@/lib/business/app-sync';
import {
  CAPABILITIES,
  CAPABILITIES_CHECKED,
  CAPABILITIES_PATH,
  CAPABILITY_AREAS,
  CAPABILITY_STATUS,
  CAPABILITY_STATUS_ORDER,
  type Capability,
  type CapabilityArea,
  type CapabilityStatus,
  RENOR_APP_ADDRESS,
  RENOR_APP_HOST,
  roomUrl,
  statusCounts,
} from '@/lib/business/capabilities';
import {
  capWithProduction,
  currentReleaseName,
  getLiveRelease,
  type LiveCapability,
  type LiveRelease,
  parseManifest,
  unlistedAppCapabilities,
} from '@/lib/business/live-release';
import { roomStartsOpen, statusTally } from '@/lib/business/phone-fold';
import { lineProof } from '@/lib/business/proof';
import { SEARCH_DESCRIPTIONS } from '@/lib/business/search-identity';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

const TITLE = 'Renor AI capabilities — what Renor can do today';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: SEARCH_DESCRIPTIONS.capabilities,
  path: CAPABILITIES_PATH,
  socialTitle: 'What Renor AI can do today, with every status',
});

/** Re-read production at most once every six hours (ISR): LIVE_RELEASE_REVALIDATE. */
export const revalidate = 21600;

type Counts = Record<CapabilityStatus, number>;

/** The app's areas, shown under the room names this page uses. */
const APP_AREA_ROOM: Record<string, CapabilityArea['id']> = {
  chat: 'chat',
  code: 'code',
  builder: 'builder',
  workspace: 'workspace',
  voice: 'voice',
  youtube: 'youtube',
  models: 'models',
  continuity: 'computer',
  agents: 'computer',
  computer: 'computer',
  access: 'access',
  billing: 'access',
};

const roomName = (appArea: string) =>
  CAPABILITY_AREAS.find((area) => area.id === APP_AREA_ROOM[appArea])?.name ?? 'Renor';

const readAtFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
});

/** Where the statuses on the page come from, in one line. */
function CheckedLine({ live }: { live: LiveRelease }) {
  if (live.state === 'live' && live.manifest)
    return (
      <>
        Read from {RENOR_APP_HOST}, live on <strong className="text-foreground">{live.name}</strong>
        , on <time dateTime={live.readAt}>{readAtFormat.format(new Date(live.readAt))}</time>.
      </>
    );
  return (
    <>
      As last checked against the app on{' '}
      <time dateTime={CAPABILITIES_CHECKED.iso}>{CAPABILITIES_CHECKED.label}</time>. The live app
      could not be read just now, so no release is named.
    </>
  );
}

/** The status dot on its own, in the badge tones: solid for live and preview, hollow for planned. */
const STATUS_DOT: Record<CapabilityStatus, string> = {
  live: 'size-2 shrink-0 rounded-full bg-live shadow-[0_0_0_3px_color-mix(in_oklch,var(--live)_28%,transparent)]',
  preview: 'size-2 shrink-0 rounded-full bg-preview',
  planned: 'size-2 shrink-0 rounded-full border-[1.5px] border-ink-3',
};

/** The one-glance fact sheet: what Renor is, who makes it, where to open it. */
function AtAGlance({ counts, live }: { counts: Counts; live: LiveRelease }) {
  const facts = [
    { term: 'Name', detail: 'Renor, also called Renor AI' },
    { term: 'Made by', detail: 'FounderLab' },
    { term: 'What it is', detail: 'An AI workspace that runs in your browser' },
    {
      term: 'Open it',
      detail: (
        <a
          href={RENOR_APP_ADDRESS}
          target="_blank"
          rel="noopener noreferrer"
          className="-my-2.5 inline-flex min-h-11 items-center gap-1 font-semibold text-link underline-offset-4 hover:underline"
        >
          {RENOR_APP_HOST}
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ),
    },
    { term: 'Price', detail: 'Free to start. Paid plans are not on sale yet.' },
  ];
  return (
    <aside
      aria-labelledby="glance-title"
      className="rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-7"
    >
      <h2 id="glance-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
        Renor at a glance
      </h2>
      <dl className="mt-5 grid gap-3.5">
        {facts.map((fact) => (
          <div
            key={fact.term}
            className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-3 sm:grid-cols-[6.5rem_minmax(0,1fr)] border-b border-border pb-3.5 last:border-b-0 last:pb-0"
          >
            <dt className="type-meta text-muted-foreground">{fact.term}</dt>
            <dd className="type-meta font-medium text-foreground">{fact.detail}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 grid grid-cols-3 gap-2.5 border-t border-border pt-6">
        {CAPABILITY_STATUS_ORDER.map((status) => (
          <li key={status}>
            <a
              href="#how-we-decide"
              title={CAPABILITY_STATUS[status].description}
              className="flex h-full flex-col gap-2.5 rounded-2xl border border-border bg-background/60 p-3.5 transition-colors hover:border-brand-500/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="font-display text-[2rem] leading-none font-semibold tracking-tight tabular-nums">
                {counts[status]}
              </span>
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span aria-hidden="true" className={STATUS_DOT[status]} />
                {CAPABILITY_STATUS[status].label}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p
        className="mt-4 type-meta text-pretty text-muted-foreground"
        data-release-source={live.state}
      >
        <CheckedLine live={live} />
      </p>
    </aside>
  );
}

/** The room's link in the Renor app; on a phone it moves inside the room's fold. */
function RoomLink({ area, className }: { area: CapabilityArea; className?: string }) {
  return (
    <a
      href={roomUrl(area)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-[0.9375rem] font-semibold transition-colors hover:border-brand-500/60 hover:text-link focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        className,
      )}
    >
      {area.room.label}
      <ArrowUpRight aria-hidden="true" className="size-4" />
      <span className="sr-only"> in Renor (opens in a new tab)</span>
    </a>
  );
}

/** "10 capabilities · 2 live · 8 preview", from the registry, for a folded room on a phone. */
function RoomTally({ items }: { items: readonly { status: CapabilityStatus }[] }) {
  const tally = statusTally(
    items.map((item) => item.status),
    CAPABILITY_STATUS_ORDER,
  );
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      <span>{items.length === 1 ? '1 capability' : `${items.length} capabilities`}</span>
      {tally.map(({ status, count }) => (
        <span key={status} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className={STATUS_DOT[status]} />
          {count} {CAPABILITY_STATUS[status].label.toLowerCase()}
        </span>
      ))}
    </span>
  );
}

/**
 * One room. From 640px up it is laid out as it always was. On a phone it folds to its header row
 * (PhoneFold): the first room starts open, the summary and the room link move inside the
 * fold, and the rows are tighter, so every room's name and status tally fit in a few screens.
 */
function AreaSection({
  area,
  index,
  items,
  proofManifest,
}: {
  area: CapabilityArea;
  index: number;
  items: readonly Capability[];
  /** Whose records the proof beside each line comes from: production's, or the snapshot's. */
  proofManifest: AppManifest | null;
}) {
  const Icon = AREA_ICONS[area.icon];
  const headingId = `${area.id}-title`;
  return (
    <section
      id={area.id}
      aria-labelledby={headingId}
      className="scroll-mt-24 border-t border-border pt-12 first:border-t-0 first:pt-0 max-sm:pt-0"
    >
      <PhoneFold id={area.id} initiallyOpen={roomStartsOpen(index)}>
        <div className="relative flex flex-wrap items-start justify-between gap-x-8 gap-y-5 max-sm:py-3.5">
          <div className="flex max-w-2xl items-start gap-4 max-sm:w-full max-sm:items-center max-sm:gap-3.5">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link max-sm:size-10"
            >
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="max-sm:min-w-0 max-sm:flex-1">
              <h2 id={headingId} className="font-display type-subheading">
                <PhoneFoldToggle label={area.name} detail={<RoomTally items={items} />} />
              </h2>
              <p className="mt-2 type-copy text-pretty text-muted-foreground max-sm:hidden">
                {area.summary}
              </p>
            </div>
          </div>
          <RoomLink area={area} className="max-sm:hidden" />
        </div>

        <PhoneFoldPanel className="max-sm:pb-6">
          <div className="sm:hidden">
            <p className="type-copy text-pretty text-muted-foreground">{area.summary}</p>
            <RoomLink area={area} className="mt-3" />
          </div>
          <ul className="mt-7 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card max-sm:mt-4">
            {items.map((capability) => {
              const proof = lineProof(capability, proofManifest);
              return (
                <li
                  key={capability.id}
                  className={cn(
                    'px-5 py-5 sm:px-6 max-sm:px-4 max-sm:py-4',
                    capability.status === 'planned' && 'bg-muted/35',
                  )}
                >
                  <div className="flex items-start justify-between gap-4 max-sm:gap-3">
                    <h3 className="pt-0.5 text-[1.0625rem] leading-snug font-semibold tracking-tight">
                      {capability.name}
                    </h3>
                    <StatusBadge
                      status={capability.status}
                      description={CAPABILITY_STATUS[capability.status].description}
                      className="shrink-0"
                    />
                  </div>
                  <p className="mt-2 max-w-3xl type-copy text-pretty text-muted-foreground max-sm:mt-1.5">
                    {capability.text}
                  </p>
                  {proof && capability.status !== 'planned' ? (
                    <ProofChip proof={proof} className="mt-3 max-sm:mt-2.5" />
                  ) : null}
                </li>
              );
            })}
          </ul>

          <p className="mt-4 flex gap-2.5 type-meta text-muted-foreground">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-semibold text-foreground">Known limit.</span> {area.limit}
            </span>
          </p>
        </PhoneFoldPanel>
      </PhoneFold>
    </section>
  );
}

/**
 * What the app lists that this page does not describe yet, in the app's own words and statuses:
 * a capability that arrives in a new release shows here the hour it ships.
 */
function AlsoInTheApp({
  items,
  releaseName,
}: {
  items: readonly LiveCapability[];
  releaseName: string | null;
}) {
  if (items.length === 0) return null;
  return (
    <section
      id="also-in-the-app"
      aria-labelledby="also-in-the-app-title"
      className="scroll-mt-24 border-t border-border px-5 py-16 sm:px-8 sm:py-24 max-sm:py-12"
    >
      <div className="mx-auto max-w-screen-xl">
        <p className="text-sm font-semibold tracking-[0.12em] text-link uppercase">
          {releaseName ? `Also in ${releaseName}` : 'Also in the app'}
        </p>
        <h2
          id="also-in-the-app-title"
          className="mt-4 max-w-3xl font-display type-heading text-balance"
        >
          In the app’s own words.
        </h2>
        <p className="mt-5 max-w-2xl type-lead text-pretty text-muted-foreground">
          {releaseName
            ? `${items.length} more capabilities that ${releaseName} lists for itself, with the status and limits the app gives them. They join the rooms above once each is described here.`
            : `${items.length} more capabilities the app listed for itself when it was last checked, with the status and limits it gave them.`}
        </p>
        <div className="mt-10 grid gap-10 max-sm:mt-7 max-sm:gap-8">
          {CAPABILITY_STATUS_ORDER.map((status) => {
            const group = items.filter((capability) => capability.status === status);
            if (group.length === 0) return null;
            return (
              <section key={status} aria-labelledby={`also-${status}`}>
                <h3
                  id={`also-${status}`}
                  className="flex items-center gap-2.5 text-[0.9375rem] font-semibold"
                >
                  <span aria-hidden="true" className={STATUS_DOT[status]} />
                  {CAPABILITY_STATUS[status].label}
                  <span className="font-normal text-muted-foreground tabular-nums">
                    {group.length}
                  </span>
                </h3>
                {/* Columns, not a grid: cards keep their own height, with no gaps between rows. */}
                <ul className="mt-4 gap-3 sm:columns-2 lg:columns-3">
                  {group.map((capability) => (
                    <li
                      key={capability.id}
                      data-app-id={capability.id}
                      className={cn(
                        'mb-3 flex break-inside-avoid flex-col gap-2.5 rounded-2xl border border-border bg-card p-5',
                        capability.status === 'planned' && 'bg-muted/35',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="type-meta font-medium text-muted-foreground">
                          {roomName(capability.area)}
                        </span>
                        <StatusBadge
                          status={capability.status}
                          description={CAPABILITY_STATUS[capability.status].description}
                          className="shrink-0"
                        />
                      </div>
                      <h4 className="text-[1.0625rem] leading-snug font-semibold tracking-tight text-pretty">
                        {capability.name}
                      </h4>
                      {capability.limits[0] ? (
                        <p className="type-meta text-pretty text-muted-foreground">
                          {capability.limits[0]}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default async function CapabilitiesPage() {
  const live = await getLiveRelease();
  const manifest = live.state === 'live' ? live.manifest : null;
  const lines = capWithProduction(CAPABILITIES, manifest);
  const counts = statusCounts(lines);
  const inArea = (id: CapabilityArea['id']) =>
    lines
      .filter((line) => line.area === id)
      .sort(
        (a, b) =>
          CAPABILITY_STATUS_ORDER.indexOf(a.status) - CAPABILITY_STATUS_ORDER.indexOf(b.status),
      );
  // Production's list when it was read; otherwise the committed snapshot, said as such.
  const proofManifest = manifest ?? parseManifest(appSnapshot);
  const also = unlistedAppCapabilities(proofManifest, lines);
  const releaseName = manifest ? currentReleaseName(live) : null;
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: CAPABILITIES_PATH,
          name: 'Renor AI capabilities',
          description: SEARCH_DESCRIPTIONS.capabilities,
          trail: [{ name: 'Renor AI', path: '/renor' }],
          dateModified: CAPABILITIES_CHECKED.iso,
        }}
      />
      <PageHero
        eyebrow="Renor capabilities"
        title="What Renor AI can do today."
        lede={
          <>
            Renor AI is the AI workspace by FounderLab. Here is every capability, room by room, with
            its real status: {lines.length + also.length} in all, checked against the app. Beside
            each status is what proved it, from the app’s own records. Nothing planned is described
            as ready.
          </>
        }
        aside={<AtAGlance counts={counts} live={live} />}
      >
        <Button asChild variant="brand" size="xl">
          <a href={RENOR_APP_ADDRESS} target="_blank" rel="noopener noreferrer">
            Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link href="/renor/plans">
            Compare plans <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </PageHero>

      <div className="px-5 py-16 sm:px-8 sm:py-24 max-sm:pt-8 max-sm:pb-12">
        <div className="mx-auto grid max-w-screen-xl gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
          {/* On a phone the folded rooms below are the index: each shows its name and count. */}
          <CapabilityIndex
            className="max-sm:hidden"
            entries={CAPABILITY_AREAS.map((area) => ({
              id: area.id,
              name: area.name,
              icon: area.icon,
              count: inArea(area.id).length,
            }))}
          />
          <div className="grid gap-12 max-sm:gap-0 max-sm:border-y max-sm:border-border">
            {CAPABILITY_AREAS.map((area, index) => (
              <AreaSection
                key={area.id}
                area={area}
                index={index}
                items={inArea(area.id)}
                proofManifest={proofManifest}
              />
            ))}
          </div>
        </div>
      </div>

      <AlsoInTheApp items={also} releaseName={releaseName} />

      <section
        id="how-we-decide"
        aria-labelledby="how-we-decide-title"
        className="scroll-mt-20 border-t border-border bg-band px-5 py-16 sm:px-8 sm:py-24 max-sm:py-12"
      >
        <div className="mx-auto max-w-screen-xl">
          <p className="text-sm font-semibold tracking-[0.12em] text-link uppercase">
            How a status is decided
          </p>
          <h2
            id="how-we-decide-title"
            className="mt-4 max-w-3xl font-display type-heading text-balance"
          >
            Checked against the app, not against the plan.
          </h2>
          <p className="mt-5 max-w-2xl type-lead text-pretty text-muted-foreground">
            Each status comes from the Renor app’s own capability list and its test records. This
            page reads that list from {RENOR_APP_HOST} at least every six hours and never shows a
            status higher than the app gives it. A status says whether you can use something; the
            proof beside it says what checked it. The wording was last reviewed on{' '}
            <time dateTime={CAPABILITIES_CHECKED.iso}>{CAPABILITIES_CHECKED.label}</time>.
          </p>
          <dl className="mt-12 grid gap-4 md:grid-cols-3 max-sm:mt-8 max-sm:gap-3">
            {CAPABILITY_STATUS_ORDER.map((status) => (
              <div key={status} className="rounded-2xl border border-border bg-card p-6 max-sm:p-5">
                <dt className="flex items-center justify-between gap-3">
                  <StatusBadge
                    status={status}
                    description={CAPABILITY_STATUS[status].description}
                  />
                  <span className="font-display text-2xl font-semibold tabular-nums">
                    {counts[status]}
                  </span>
                </dt>
                <dd className="mt-4 type-copy text-muted-foreground max-sm:mt-3">
                  {CAPABILITY_STATUS[status].description}
                </dd>
              </div>
            ))}
          </dl>
          {proofManifest ? (
            <ProofLedger
              className="mt-4 sm:mt-5"
              manifest={proofManifest}
              source={manifest ? 'production' : 'snapshot'}
              readAtIso={live.state === 'live' ? live.readAt : undefined}
              checkedLabel={CAPABILITIES_CHECKED.label}
            />
          ) : null}
          <p className="mt-8 type-meta text-muted-foreground max-sm:mt-6">
            Found something out of date?{' '}
            <Link
              href="/contact"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              Tell us
            </Link>{' '}
            and we will correct it.
          </p>
        </div>
      </section>

      <ExploreBand page="capabilities" />
    </main>
  );
}
