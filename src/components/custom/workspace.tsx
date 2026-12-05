// @polsia:user-owned — Renor as one connected workspace, for the home page and /renor:
// the hero's product stage, the loop an objective moves through, outcome-led workflows in real
// captures, receipts quoted from those captures, and today versus direction.
// Server components; the only client part is the tab switcher (workflow-tabs.tsx). Every
// status comes from the capability registry through workspace-story.ts. Styles: workspace.css,
// imported once from src/app/custom-style.css.
import { ArrowRight, Check, Compass, Layers, Play, ShieldCheck, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { ComponentType, SVGProps } from 'react';
import { StatusBadge } from '@/components/custom/ecosystem';
import { WorkflowTabs } from '@/components/custom/workflow-tabs';
import { CAPABILITIES_CHECKED, CAPABILITIES_PATH } from '@/lib/business/capabilities';
import {
  byAvailability,
  CAPTURE_LINE,
  CAPTURES,
  type Capture,
  captureSrc,
  direction,
  LOOP,
  type LoopStage,
  RECEIPTS,
  registryCapabilities,
  todayCounts,
  WORKFLOWS,
  type Workflow,
  workflowStatus,
} from '@/lib/business/workspace-story';
import { cn } from '@/lib/utils';

/* ── Captures ──────────────────────────────────────────────────────────── */

/** The light capture on the light site and the dark capture on the dark site. */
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
    preload,
  } as const;
  return (
    <>
      <Image {...common} src={captureSrc(capture, 'light')} className="dark:hidden" />
      <Image {...common} src={captureSrc(capture, 'dark')} className="hidden dark:block" />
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

/** The capture line every picture carries: real screen, release, date. */
export function CaptureNote({ note, className }: { note?: string; className?: string }) {
  return (
    <p className={cn('type-meta text-muted-foreground', className)}>
      <span className="font-semibold text-foreground">{CAPTURE_LINE}.</span>
      {note ? <> {note}</> : null}
    </p>
  );
}

/** The hero's product stage: the Dashboard on a computer, the same workspace on a phone. */
export function HeroStage() {
  return (
    <figure className="relative mx-auto mt-14 max-w-6xl sm:mt-16">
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
      <figcaption className="mt-12 text-center sm:mt-14">
        <CaptureNote note="The Dashboard on a computer and on a phone, one account." />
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

function WorkflowPanel({ workflow }: { workflow: Workflow }) {
  const capabilities = byAvailability(registryCapabilities(workflow.capabilities));
  const headingId = `workflow-${workflow.id}-title`;
  const wide = workflow.capture.frame === 'desktop';
  return (
    <article
      aria-labelledby={headingId}
      className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0"
    >
      <div className="lg:col-start-1 lg:row-start-1 lg:pt-2">
        <StatusBadge status={workflowStatus(workflow)} />
        <h3 id={headingId} className="mt-4 font-display type-subheading text-balance">
          {workflow.title}
        </h3>
        <p className="mt-3 type-copy text-pretty text-muted-foreground">{workflow.text}</p>
      </div>
      <figure className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className={cn('relative', workflow.companion && 'pr-[16%]')}>
          <CaptureFrame
            capture={workflow.capture}
            sizes={wide ? '(min-width: 1024px) 44rem, 92vw' : '(min-width: 1024px) 36rem, 92vw'}
            className={cn(!wide && 'mx-auto max-w-xl')}
          />
          {workflow.companion ? (
            <CaptureFrame
              capture={workflow.companion}
              sizes="(min-width: 1024px) 12rem, 28vw"
              className="absolute right-0 bottom-[-8%] w-[30%] max-w-52"
            />
          ) : null}
        </div>
        <figcaption className={cn(workflow.companion ? 'mt-10' : 'mt-4')}>
          <CaptureNote
            note={workflow.companion ? workflow.companion.note : workflow.capture.note}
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
          <div className="border-t border-border pt-5 sm:mt-7">
            <p className="text-sm font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              Status, from the capability list
            </p>
            <ul className="mt-3 grid gap-2">
              {capabilities.map((capability) => (
                <li
                  key={capability.id}
                  className="flex items-center justify-between gap-3 type-meta"
                >
                  <span className="min-w-0 text-pretty">{capability.name}</span>
                  <StatusBadge status={capability.status} className="shrink-0" />
                </li>
              ))}
            </ul>
          </div>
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

/** Words from the screens above, quoted exactly: what Renor said it did, and what it checked. */
export function ResultReceipts() {
  return (
    <ul className="ws-receipts" aria-label="Receipts quoted from the captures">
      {RECEIPTS.map((receipt) => (
        <li
          key={receipt.quote}
          className="flex flex-col rounded-panel border border-border bg-card p-5 sm:p-6"
        >
          <p className="text-sm font-semibold tracking-[0.08em] text-muted-foreground uppercase">
            {receipt.where}
          </p>
          <blockquote className="mt-3 flex gap-3">
            <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-live" />
            <p className="type-mono text-[0.9375rem] leading-relaxed font-medium text-pretty">
              “{receipt.quote}”
            </p>
          </blockquote>
          <p className="mt-3 type-meta text-pretty text-muted-foreground">{receipt.meaning}</p>
        </li>
      ))}
    </ul>
  );
}

/* ── Today and direction ───────────────────────────────────────────────── */

/** What the registry says works today, beside what is direction and cannot be used yet. */
export function TodayAndDirection() {
  const counts = todayCounts();
  const planned = direction();
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section
        aria-labelledby="today-title"
        className="flex flex-col rounded-panel border border-border bg-card p-6 sm:p-8"
      >
        <h3 id="today-title" className="font-display type-subheading">
          In the app today
        </h3>
        <dl className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-tile border border-border p-4">
            <dt>
              <StatusBadge status="live" />
            </dt>
            <dd className="mt-3">
              <span className="type-mono text-4xl font-semibold">{counts.live}</span>
              <span className="mt-1 block type-meta text-muted-foreground">
                capabilities whose core workflow passed a real run
              </span>
            </dd>
          </div>
          <div className="rounded-tile border border-border p-4">
            <dt>
              <StatusBadge status="preview" />
            </dt>
            <dd className="mt-3">
              <span className="type-mono text-4xl font-semibold">{counts.preview}</span>
              <span className="mt-1 block type-meta text-muted-foreground">
                usable today, still being proven in daily use
              </span>
            </dd>
          </div>
        </dl>
        <p className="mt-5 flex-1 type-meta text-muted-foreground">
          Statuses last checked on {CAPABILITIES_CHECKED.label}.
        </p>
        <Link
          href={CAPABILITIES_PATH}
          className="mt-4 inline-flex min-h-11 items-center gap-2 self-start text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
        >
          Every capability and its status <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>
      <section
        aria-labelledby="direction-title"
        className="flex flex-col rounded-panel border border-dashed border-line-strong p-6 sm:p-8"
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
        <p className="mt-3 type-meta text-pretty text-muted-foreground">
          Where Renor is heading. None of this can be used today, and each item stays labelled
          planned until it is in the app.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {planned.map((capability) => (
            <li
              key={capability.id}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5 text-[0.9375rem] font-medium"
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
      </section>
    </div>
  );
}
