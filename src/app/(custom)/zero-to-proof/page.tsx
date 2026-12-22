// @polsia:user-owned — Zero to Proof: the founder's build-in-public journey.
// For visitors arriving from YouTube or TikTok: what this is, what has been proven, where to go next.
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { BuildLog } from '@/components/custom/build-log';
import { ChannelIcon } from '@/components/custom/channel-links';
import { PageHero, SectionHeading } from '@/components/custom/ecosystem';
import {
  Chapter,
  chapterNumber,
  type Fact,
  FactsRail,
  PullQuote,
} from '@/components/custom/editorial';
import { ExploreBand } from '@/components/custom/explore';
import { FounderByline } from '@/components/custom/founder';
import { WatchItWork } from '@/components/custom/watch';
import { Button } from '@/components/ui/button';
import { buildLogFor, notesByEntry, notesReleases } from '@/lib/business/build-log';
import {
  JOURNEY_CHANNELS,
  MILESTONES,
  type Milestone,
  type MilestoneKind,
  RENOR_APP_URL,
} from '@/lib/business/ecosystem';
import { FOUNDER } from '@/lib/business/founder';
import { getLiveRelease } from '@/lib/business/live-release';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

/**
 * Re-read the live release at most once every six hours (ISR): LIVE_RELEASE_REVALIDATE. The read
 * is the one the home page already makes (same cached fetch), so the build log here and its
 * teaser there always show the same newest entry.
 */
export const revalidate = 21600;

export const metadata: Metadata = pageMetadata({
  title: 'Zero to Proof — building Renor in public',
  description:
    'Zero to Proof follows FounderLab’s founder building Renor in public: what was built, what broke, and what was actually proven.',
  path: '/zero-to-proof',
});

const rules = [
  {
    title: 'Show the real thing',
    text: 'Real screens, real runs and real failures. No staged demos presented as finished features.',
  },
  {
    title: 'Prove before claiming',
    text: 'A feature counts when it has been tested and works, not when it has been announced.',
  },
  {
    title: 'Teach what was learned',
    text: 'Each build step is a lesson: how a problem was found, fixed and checked.',
  },
] as const;

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const formatDate = (iso: string) => dateFormat.format(new Date(`${iso}T00:00:00Z`));

const entryFact = (label: string, entry: Milestone | undefined): Fact[] =>
  entry ? [{ label, value: `${formatDate(entry.date)} · ${entry.title}` }] : [];
const publishedOn = JOURNEY_CHANNELS.filter((channel) => channel.url).map(
  (channel) => channel.name,
);

/** Facts derived from the build log and the channel list: nothing typed in by hand. */
function journeyFacts(log: readonly Milestone[]): readonly Fact[] {
  const countOf = (kind: MilestoneKind) => log.filter((entry) => entry.kind === kind).length;
  return [
    ...entryFact('First entry', log.at(-1)),
    ...entryFact('Latest entry', log.at(0)),
    {
      label: 'Entries',
      value: (
        <span className="type-mono">
          {log.length} · {countOf('shipped')} shipped, {countOf('fix')} fixes, {countOf('test')}{' '}
          {countOf('test') === 1 ? 'test' : 'tests'}
        </span>
      ),
    },
    { label: 'Published on', value: publishedOn.join(' · ') },
    { label: 'Written by', value: FOUNDER.byline },
  ];
}

export default async function ZeroToProofPage() {
  // The written log, with production's release on top when the log has no entry for it yet, and
  // each release entry linked to its own notes on What's new.
  const live = await getLiveRelease();
  const log = buildLogFor(live, MILESTONES);
  const notes = notesByEntry(log, notesReleases(live));
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <PageHero
        eyebrow="Zero to Proof"
        title="Building a real AI product in public, from zero to proof."
        lede="Zero to Proof follows the founder of FounderLab building Renor: what was built, what broke, and what was actually proven. If you came from a video, this is where the work lives."
        byline={<FounderByline />}
      >
        <Button asChild variant="brand" size="xl">
          <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
            Try what is being built <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a href="#log">Read the build log</a>
        </Button>
      </PageHero>

      <section aria-label="How Zero to Proof works" className="px-5 py-10 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-screen-xl gap-9 sm:gap-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="grid gap-9 sm:gap-16">
            <Chapter number={1} kicker="The rules" id="rules" title="Proof over promises.">
              <p className="max-w-[60ch] type-lead text-pretty text-muted-foreground">
                Three rules decide what is published here, and what is not.
              </p>
              <ol className="mt-6 grid gap-5 sm:mt-10 sm:grid-cols-3 sm:gap-6">
                {rules.map((rule, index) => (
                  <li key={rule.title} className="border-t border-border pt-5">
                    <p className="type-mono text-[0.9375rem] font-semibold text-link">
                      {chapterNumber(1)}.{index + 1}
                    </p>
                    <h3 className="mt-2 font-display type-subheading">{rule.title}</h3>
                    <p className="mt-2 type-copy text-pretty text-muted-foreground">{rule.text}</p>
                  </li>
                ))}
              </ol>
            </Chapter>
            <PullQuote cite="Rule two of Zero to Proof">{rules[1].text}</PullQuote>
            <Chapter
              number={2}
              kicker="The log"
              id="log-intro"
              title="Every entry is dated and says where the work lives."
            >
              <p className="max-w-[60ch] type-lead text-pretty text-muted-foreground">
                In the Renor app or on this website. Each one is tagged as something shipped, a fix,
                or work frozen and tested, so nothing unfinished reads as done.
              </p>
              <a
                href="#log"
                className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
              >
                Jump to the build log <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </Chapter>
          </div>
          <FactsRail
            title="The journey so far"
            facts={journeyFacts(log)}
            footnote="Counted from the build log below; it updates when an entry is added."
          />
        </div>
      </section>

      <section
        id="log"
        aria-labelledby="log-title"
        className="scroll-mt-20 border-y border-border bg-band px-5 py-10 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="log-title"
            eyebrow="Build log"
            title="What has been built, and where it is."
            lede="Newest first. Filter by what kind of step it was."
          />
          <div className="mt-6 max-w-4xl sm:mt-10">
            <BuildLog entries={log} notes={notes} />
          </div>
        </div>
      </section>

      <WatchItWork />

      <section
        aria-labelledby="follow"
        className="border-t border-border px-5 py-10 sm:px-8 sm:py-28"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHeading
            id="follow"
            eyebrow="Follow along"
            title="Where the journey is published."
          />
          <ul className="mt-6 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
            {JOURNEY_CHANNELS.map((channel, index) => (
              <li
                key={channel.id}
                className={cn(
                  'flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-7',
                  // YouTube and TikTok lead; the remaining three share the second row.
                  index < 2 ? 'lg:col-span-3' : 'lg:col-span-2',
                  index === JOURNEY_CHANNELS.length - 1 &&
                    JOURNEY_CHANNELS.length % 2 === 1 &&
                    'sm:col-span-2',
                )}
              >
                <p className="flex items-center gap-3 text-lg font-semibold">
                  <ChannelIcon id={channel.id} className="text-link" />
                  {channel.name}
                </p>
                <p className="mt-2 flex-1 type-copy text-muted-foreground max-sm:type-meta sm:mt-3">
                  {channel.purpose}
                </p>
                {channel.url ? (
                  <a
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex min-h-11 items-center gap-2 self-start text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline sm:mt-6"
                  >
                    Open {channel.name} <ArrowUpRight aria-hidden="true" className="size-4" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <p className="mt-6 type-meta text-muted-foreground">Not linked yet.</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <ExploreBand page="zero-to-proof" />
    </main>
  );
}
