// @polsia:user-owned — Renor as one connected workspace, for the home page and /renor:
// the hero's product stage, the loop an objective moves through, outcome-led workflows in real
// captures, receipts quoted from those captures, and today versus direction.
// Server components; the only client part is the tab switcher (workflow-tabs.tsx). Every
// status comes from the capability registry through workspace-story.ts. Styles: workspace.css,
// imported once from src/app/custom-style.css.
// On phones the story is compact: one capture per workflow, the shorter capture line, and
// secondary lists (capability statuses, Direction) folded into a <Disclosure> row; from 640px
// up everything is laid out open, as designed.
import {
  ArrowRight,
  Check,
  Compass,
  FlaskConical,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { Disclosure } from '@/components/custom/disclosure';
import { StatusBadge } from '@/components/custom/ecosystem';
import { WorkflowTabs } from '@/components/custom/workflow-tabs';
import {
  CAPABILITIES_CHECKED,
  CAPABILITIES_PATH,
  CAPABILITY_STATUS_ORDER,
  type Capability,
} from '@/lib/business/capabilities';
import { STATUS } from '@/lib/business/ecosystem';
import {
  byAvailability,
  CAPTURE_LINE,
  CAPTURE_LINE_SHORT,
  CAPTURES,
  type Capture,
  captureSrc,
  direction,
  LOOP,
  type LoopStage,
  leadSentence,
  RECEIPTS,
  registryCapabilities,
  TEST_BUILD,
  todayCounts,
  WORKFLOWS,
  type Workflow,
  workflowStatus,
} from '@/lib/business/workspace-story';
import { cn } from '@/lib/utils';

/* ── Captures ──────────────────────────────────────────────────────────── */

const SCHEMES = ['light', 'dark'] as const;
const SCHEME_CLASS = { light: 'dark:hidden', dark: 'hidden dark:block' } as const;

/**
 * The light capture on the light site and the dark capture on the dark site.
 *
 * Both pictures are in the page, and the theme's class hides one. They load lazily, so the hidden
 * one is never downloaded. With `preload` (the page's largest picture, above the fold) each
 * scheme's picture is also preloaded for visitors whose system uses that scheme, at high
 * priority: the one they will see arrives early, and the other is not fetched at all. Before
 * 19 December 2026 `preload` fetched both captures eagerly on every visit, so the largest paint
 * competed with a picture nobody saw. A visitor who has switched the theme against their system
 * setting still gets the right picture, loaded as it comes into view.
 */
function ThemedCapture({
  capture,
  sizes,
  preload = false,
}: {
  capture: Capture;
  sizes: string;
  preload?: boolean;
}) {
  const common = {
    alt: capture.alt,
    width: capture.width,
    height: capture.height,
    sizes,
  } as const;
  if (!preload)
    return (
      <>
        {SCHEMES.map((scheme) => (
          <Image
            key={scheme}
            {...common}
            src={captureSrc(capture, scheme)}
            className={SCHEME_CLASS[scheme]}
          />
        ))}
      </>
    );
  const pictures = SCHEMES.map((scheme) => ({
    scheme,
    props: getImageProps({ ...common, src: captureSrc(capture, scheme), loading: 'lazy' }).props,
  }));
  return (
    <>
      {pictures.map(({ scheme, props }) => (
        <link
          key={scheme}
          rel="preload"
          as="image"
          href={props.src}
          imageSrcSet={props.srcSet}
          imageSizes={props.sizes}
          media={`(prefers-color-scheme: ${scheme})`}
          fetchPriority="high"
        />
      ))}
      {pictures.map(({ scheme, props }) => (
        // biome-ignore lint/performance/noImgElement: the props are next/image's own (getImageProps); the element is written out so its preload can carry a colour-scheme media query.
        <img
          key={scheme}
          {...props}
          alt={capture.alt}
          fetchPriority="high"
          className={SCHEME_CLASS[scheme]}
        />
      ))}
    </>
  );
}

/** A capture in its frame: a window for the desktop, a handset for the phone, a panel for a card. */
export function CaptureFrame({
  capture,
  sizes,
  preload,
  className,
}: {
  capture: Capture;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  if (capture.frame === 'phone') {
    return (
      <div className={cn('ws-phone', className)}>
        <ThemedCapture capture={capture} sizes={sizes} preload={preload} />
      </div>
    );
  }
  return (
    <div className={cn('ws-frame', className)}>
      {capture.frame === 'desktop' ? (
        <div className="ws-frame-bar">
          <span>Renor</span>
          <span aria-hidden="true" className="text-ink-3">
            /
          </span>
          <span className="truncate">{capture.where}</span>
        </div>
      ) : null}
      <ThemedCapture capture={capture} sizes={sizes} preload={preload} />
    </div>
  );
}

/**
 * The capture line every picture carries: real screen, release, date. With `short`, phones get
 * the one-row version (the host is already named under the hero); larger screens the full line.
 */
export function CaptureNote({
  note,
  short = false,
  className,
}: {
  note?: ReactNode;
  short?: boolean;
  className?: string;
}) {
  return (
    <p className={cn('type-meta text-muted-foreground', className)}>
      <span className="font-semibold text-foreground">
        {short ? (
          <>
            <span className="sm:hidden">{CAPTURE_LINE_SHORT}.</span>
            <span className="hidden sm:inline">{CAPTURE_LINE}.</span>
          </>
        ) : (
          `${CAPTURE_LINE}.`
        )}
      </span>
      {note ? <> {note}</> : null}
    </p>
  );
}

/** The hero's product stage: the Dashboard on a computer, the same workspace on a phone. */
export function HeroStage() {
  return (
    <figure className="relative mx-auto mt-8 max-w-6xl sm:mt-16">
      <div aria-hidden="true" className="ws-stage-glow" />
      <div className="relative pr-[18%] sm:pr-[14%]">
        <CaptureFrame
          capture={CAPTURES.dashboard}
          preload
          sizes="(min-width: 1280px) 62rem, 86vw"
        />
        <CaptureFrame
          capture={CAPTURES.phoneDashboard}
          sizes="(min-width: 1280px) 15rem, 26vw"
          className="absolute right-0 bottom-[-6%] w-[26%] max-w-60 sm:w-[21%]"
        />
      </div>
      <figcaption className="mt-7 text-center sm:mt-14">
        <CaptureNote
          note={
            <span className="hidden sm:inline">
              The Dashboard on a computer and on a phone, one account.
            </span>
          }
        />
      </figcaption>
    </figure>
  );
}

/* ── The loop ──────────────────────────────────────────────────────────── */

const LOOP_ICONS: Record<LoopStage['id'], ComponentType<SVGProps<SVGSVGElement>>> = {
  understand: Sparkles,
  coordinate: Layers,
  execute: Play,
  verify: ShieldCheck,
  continue: Compass,
};

/** The five stages every objective moves through, joined by one thread. */
export function ConnectedLoop({ className }: { className?: string }) {
  return (
    <ol className={cn('ws-loop', className)}>
      {LOOP.map((stage) => {
        const Icon = LOOP_ICONS[stage.id];
        return (
          <li key={stage.id} className="ws-loop-stage" data-stage={stage.id}>
            <span aria-hidden="true" className="ws-loop-node">
              <Icon className="size-4" />
            </span>
            <div className="ws-loop-copy">
              <h3 className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                {stage.title}
              </h3>
              <p className="mt-1.5 hidden type-meta text-pretty text-muted-foreground sm:block">
                {stage.text}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Workflows ─────────────────────────────────────────────────────────── */

/** Each capability beside its registry status. */
function CapabilityStatusList({ capabilities }: { capabilities: readonly Capability[] }) {
  return (
    <ul className="grid gap-2">
      {capabilities.map((capability) => (
        <li key={capability.id} className="flex items-center justify-between gap-3 type-meta">
          <span className="min-w-0 text-pretty">{capability.name}</span>
          <StatusBadge status={capability.status} className="shrink-0" />
        </li>
      ))}
    </ul>
  );
}

/** "3 live · 2 preview": how many of these capabilities sit at each status, most available first. */
function StatusTally({ capabilities }: { capabilities: readonly Capability[] }) {
  const tally = CAPABILITY_STATUS_ORDER.flatMap((status) => {
    const count = capabilities.filter((capability) => capability.status === status).length;
    return count > 0 ? [{ status, count }] : [];
  });
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 type-meta text-muted-foreground">
      {tally.map(({ status, count }) => (
        <span key={status} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="ws-tab-dot" data-status={status} />
          {count} {STATUS[status].label.toLowerCase()}
        </span>
      ))}
    </span>
  );
}

const STATUS_HEADING = 'Status, from the capability list';

function WorkflowPanel({ workflow }: { workflow: Workflow }) {
  const capabilities = byAvailability(registryCapabilities(workflow.capabilities));
  const headingId = `workflow-${workflow.id}-title`;
  const wide = workflow.capture.frame === 'desktop';
  const { companion } = workflow;
  const { lead, rest } = leadSentence(workflow.text);
  return (
    <article
      aria-labelledby={headingId}
      className="grid gap-6 sm:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0"
    >
      <div className="lg:col-start-1 lg:row-start-1 lg:pt-2">
        <StatusBadge status={workflowStatus(workflow)} />
        <h3 id={headingId} className="mt-3 font-display type-subheading text-balance sm:mt-4">
          {workflow.title}
        </h3>
        <p className="mt-2 type-copy text-pretty text-muted-foreground sm:mt-3">
          {lead}
          {rest ? <span className="hidden sm:inline"> {rest}</span> : null}
        </p>
      </div>
      {/* One capture per workflow on a phone; the companion joins it from 640px up. */}
      <figure className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className={cn('relative', companion && 'sm:pr-[16%]')}>
          <CaptureFrame
            capture={workflow.capture}
            sizes={wide ? '(min-width: 1024px) 44rem, 92vw' : '(min-width: 1024px) 36rem, 92vw'}
            className={cn(!wide && 'mx-auto max-w-xl')}
          />
          {companion ? (
            <CaptureFrame
              capture={companion}
              sizes="(min-width: 1024px) 12rem, 28vw"
              className="absolute right-0 bottom-[-8%] hidden w-[30%] max-w-52 sm:block"
            />
          ) : null}
        </div>
        <figcaption className={cn('mt-3', companion ? 'sm:mt-10' : 'sm:mt-4')}>
          <CaptureNote
            short
            note={
              companion ? (
                <>
                  <span className="sm:hidden">{workflow.capture.note}</span>
                  <span className="hidden sm:inline">{companion.note}</span>
                </>
              ) : (
                workflow.capture.note
              )
            }
          />
        </figcaption>
      </figure>
      <div className="lg:col-start-1 lg:row-start-2">
        <ol className="hidden gap-2.5 sm:mt-6 sm:grid">
          {workflow.steps.map((step, index) => (
            <li key={step} className="flex gap-3 type-meta">
              <span
                aria-hidden="true"
                className="type-mono mt-px w-5 shrink-0 font-semibold text-link"
              >
                {index + 1}
              </span>
              <span className="text-pretty">{step}</span>
            </li>
          ))}
        </ol>
        {capabilities.length > 0 ? (
          <>
            <Disclosure
              className="border-y border-border sm:hidden"
              summaryClassName="py-2"
              summary={
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold tracking-[0.1em] text-foreground uppercase">
                    {STATUS_HEADING}
                  </span>
                  <StatusTally capabilities={capabilities} />
                </span>
              }
            >
              <div className="pt-1 pb-4">
                <CapabilityStatusList capabilities={capabilities} />
              </div>
            </Disclosure>
            <div className="mt-7 hidden border-t border-border pt-5 sm:block">
              <p className="text-sm font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                {STATUS_HEADING}
              </p>
              <div className="mt-3">
                <CapabilityStatusList capabilities={capabilities} />
              </div>
            </div>
          </>
        ) : null}
      </div>
    </article>
  );
}

/** Outcome-led workflows, one tab each, every one in a real capture. */
export function WorkflowShowcase({ deepLinks = false }: { deepLinks?: boolean }) {
  return (
    <WorkflowTabs
      deepLinks={deepLinks}
      tabs={WORKFLOWS.map((workflow) => ({
        id: workflow.id,
        aliases: workflow.aliases,
        label: workflow.label,
        status: workflowStatus(workflow),
      }))}
    >
      {WORKFLOWS.map((workflow) => (
        <WorkflowPanel key={workflow.id} workflow={workflow} />
      ))}
    </WorkflowTabs>
  );
}

/* ── Receipts ──────────────────────────────────────────────────────────── */

/**
 * Words from the screens above, quoted exactly: what Renor said it did, and what it checked.
 * Every card says whose work it is (ours: a test build) and names the test project for what it
 * is, so a business name beside a quote is never read as a customer.
 */
export function ResultReceipts() {
  return (
    <ul className="ws-receipts" aria-label="Receipts quoted from our own test builds">
      {RECEIPTS.map((receipt) => (
        <li
          key={receipt.quote}
          className="flex flex-col rounded-panel border border-border bg-card p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              {receipt.room}
            </p>
            <p className="ws-test-chip" data-test-build>
              <FlaskConical aria-hidden="true" className="size-3.5 shrink-0" />
              {TEST_BUILD.label}
            </p>
          </div>
          <blockquote className="mt-3 flex gap-3">
            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-live" />
            <p className="type-mono text-[0.9375rem] leading-relaxed font-medium text-pretty">
              “{receipt.quote}”
            </p>
          </blockquote>
          <p className="mt-3 flex-1 type-meta text-pretty text-muted-foreground">
            {receipt.meaning}
          </p>
          <p className="mt-3 border-t border-border pt-3 type-meta text-pretty text-muted-foreground">
            {receipt.project ? (
              <>
                Test project:{' '}
                <span className="font-semibold text-foreground">{receipt.project.name}</span>,{' '}
                {receipt.project.what}.
              </>
            ) : (
              'From our own test account. No customer is shown.'
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ── Today and direction ───────────────────────────────────────────────── */

const DIRECTION_NOTE =
  'Where Renor is heading. None of this can be used today, and each item stays labelled planned until it is in the app.';

/** Everything the registry lists as planned, as hollow chips: nothing here is available. */
function DirectionList({ planned }: { planned: readonly Capability[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2 sm:mt-5">
      {planned.map((capability) => (
        <li
          key={capability.id}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-[0.9375rem] font-medium max-sm:py-1 max-sm:text-sm"
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full shadow-[inset_0_0_0_1.5px_var(--text-3)]"
          />
          {capability.name}
          <span className="sr-only">, planned</span>
        </li>
      ))}
    </ul>
  );
}

/** What the registry says works today, beside what is direction and cannot be used yet. */
/**
 * Today versus direction. The page passes the registry lines capped at production's statuses and
 * a line saying where they were read; without them it falls back to the committed registry and
 * its check date.
 */
export function TodayAndDirection({
  capabilities,
  source,
}: {
  capabilities?: readonly Capability[];
  source?: ReactNode;
} = {}) {
  const counts = todayCounts(capabilities);
  const planned = direction(capabilities);
  return (
    <div className="grid gap-3 sm:gap-5 lg:grid-cols-2">
      <section
        aria-labelledby="today-title"
        className="flex flex-col rounded-panel border border-border bg-card p-5 sm:p-8"
      >
        {/* On a phone the section heading already says it; the title stays for screen readers. */}
        <h3 id="today-title" className="font-display type-subheading max-sm:sr-only">
          In the app today
        </h3>
        <dl className="grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
          <div className="rounded-tile border border-border p-3.5 sm:p-4">
            <dt>
              <StatusBadge status="live" />
            </dt>
            <dd className="mt-2 sm:mt-3">
              <span className="type-mono text-3xl font-semibold sm:text-4xl">{counts.live}</span>
              <span className="mt-1 block type-meta text-muted-foreground max-sm:text-sm">
                in the app for everyone
              </span>
            </dd>
          </div>
          <div className="rounded-tile border border-border p-3.5 sm:p-4">
            <dt>
              <StatusBadge status="preview" />
            </dt>
            <dd className="mt-2 sm:mt-3">
              <span className="type-mono text-3xl font-semibold sm:text-4xl">{counts.preview}</span>
              <span className="mt-1 block type-meta text-muted-foreground max-sm:text-sm">
                usable, still being proven
              </span>
            </dd>
          </div>
        </dl>
        <p className="mt-4 flex-1 type-meta text-pretty text-muted-foreground sm:mt-5">
          {source ?? <>Statuses last checked on {CAPABILITIES_CHECKED.label}.</>}
        </p>
        <Link
          href={CAPABILITIES_PATH}
          className="mt-2 inline-flex min-h-11 items-center gap-2 self-start text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline sm:mt-4"
        >
          Every capability and its status <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>

      {/* Phones: Direction folds into one row that says what it holds; it opens in place. */}
      <section
        aria-labelledby="direction-title-compact"
        className="rounded-panel border border-dashed border-line-strong px-5 sm:hidden"
      >
        <Disclosure
          summaryClassName="py-2.5"
          summary={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h3 id="direction-title-compact" className="font-display type-subheading">
                Direction
              </h3>
              <StatusBadge
                status="planned"
                description="Not in the app yet, so you cannot use it today."
              />
              <span className="type-meta text-muted-foreground">
                {planned.length === 1 ? '1 item' : `${planned.length} items`}, none usable today
              </span>
            </span>
          }
        >
          <div className="pb-5">
            <p className="type-meta text-pretty text-muted-foreground">{DIRECTION_NOTE}</p>
            <DirectionList planned={planned} />
          </div>
        </Disclosure>
      </section>

      <section
        aria-labelledby="direction-title"
        className="hidden flex-col rounded-panel border border-dashed border-line-strong p-6 sm:flex sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="direction-title" className="font-display type-subheading">
            Direction
          </h3>
          <StatusBadge
            status="planned"
            description="Not in the app yet, so you cannot use it today."
          />
        </div>
        <p className="mt-3 type-meta text-pretty text-muted-foreground">{DIRECTION_NOTE}</p>
        <DirectionList planned={planned} />
      </section>
    </div>
  );
}
