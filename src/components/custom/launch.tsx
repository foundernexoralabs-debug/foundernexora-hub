// @polsia:user-owned — building blocks for the Renor launch pages: the honest feature
// grid, the three-step "how it works", and a screenshot frame that follows the theme.
// Content lives in src/lib/business/launch.ts.
import {
  Archive,
  Code2,
  Cpu,
  CreditCard,
  FolderKanban,
  Gauge,
  GitPullRequest,
  Globe,
  KeyRound,
  Laptop,
  type LucideIcon,
  MessageSquare,
  Mic,
  Monitor,
  Network,
  NotebookPen,
  Puzzle,
  Rocket,
  Search,
  WandSparkles,
  Youtube,
} from 'lucide-react';
import Image from 'next/image';
import { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } from '@/components/custom/phone-fold';
import {
  FEATURE_STATUS,
  FEATURES,
  type FeatureIcon,
  type FeatureStatus,
  HOW_IT_WORKS,
  type TourShot,
  tourImage,
} from '@/lib/business/launch';
import { cn } from '@/lib/utils';

export const FEATURE_ICONS: Record<FeatureIcon, LucideIcon> = {
  chat: MessageSquare,
  code: Code2,
  globe: Globe,
  folder: FolderKanban,
  notes: NotebookPen,
  cpu: Cpu,
  mic: Mic,
  search: Search,
  git: GitPullRequest,
  video: Youtube,
  gauge: Gauge,
  card: CreditCard,
  rocket: Rocket,
  monitor: Monitor,
  puzzle: Puzzle,
  key: KeyRound,
  laptop: Laptop,
  agents: Network,
  wand: WandSparkles,
  archive: Archive,
};

/** Feature statuses share the site's badge tones: available reads as live. */
const STATUS_TONE: Record<FeatureStatus, 'live' | 'preview' | 'planned'> = {
  available: 'live',
  preview: 'preview',
  planned: 'planned',
};

export function FeatureStatusBadge({
  status,
  className,
}: {
  status: FeatureStatus;
  className?: string;
}) {
  return (
    <span
      className={cn('status-badge', className)}
      data-tone={STATUS_TONE[status]}
      title={FEATURE_STATUS[status].description}
    >
      <span aria-hidden="true" className="status-badge-dot" />
      {FEATURE_STATUS[status].label}
    </span>
  );
}

/** The anchor of one status group on /renor: #features-available, -preview, -planned. */
export function featureGroupId(status: FeatureStatus): string {
  return `features-${status}`;
}

/**
 * Every Renor feature, grouped Available → Preview → Planned, each with its status.
 *
 * From 640px up it is three open groups of cards. On a phone the 21 cards made this one section
 * 5,400px tall (the audit of 19 December 2026), so there each group folds to its heading row
 * (PhoneFold): Available starts open, Preview and Planned open in place, and a link to
 * #features-preview opens that group. Open, a group is one compact list (icon, name, what it
 * does) rather than a stack of cards; the group's heading already says the status, so the badge
 * on each card is left to larger screens. Nothing is removed.
 */
export function FeatureGrid() {
  const order: FeatureStatus[] = ['available', 'preview', 'planned'];
  return (
    <div className="grid gap-12 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:border-y max-sm:border-border">
      {order.map((status, index) => {
        const features = FEATURES.filter((feature) => feature.status === status);
        const id = featureGroupId(status);
        return (
          <div key={status} id={id} className="scroll-mt-24">
            <PhoneFold id={id} initiallyOpen={index === 0}>
              <div className="relative flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-border pb-4 max-sm:border-b-0 max-sm:py-3.5">
                <h3 className="text-xl font-semibold tracking-tight max-sm:w-full">
                  <PhoneFoldToggle
                    label={FEATURE_STATUS[status].label}
                    detail={`${features.length} ${features.length === 1 ? 'feature' : 'features'}. ${FEATURE_STATUS[status].description}`}
                  />
                </h3>
                <p className="type-copy text-muted-foreground max-sm:hidden">
                  {FEATURE_STATUS[status].description}
                </p>
              </div>
              <PhoneFoldPanel className="max-sm:pb-5">
                <ul className="mt-6 grid gap-3 max-sm:mt-0 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:overflow-hidden max-sm:rounded-2xl max-sm:border max-sm:border-border max-sm:bg-card sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {features.map((feature) => {
                    const Icon = FEATURE_ICONS[feature.icon];
                    return (
                      <li
                        key={feature.id}
                        className={cn(
                          'flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-brand-500/45 max-sm:flex-row max-sm:gap-3.5 max-sm:rounded-none max-sm:border-0 max-sm:bg-transparent max-sm:p-4 sm:p-6',
                          status === 'planned' && 'bg-transparent',
                        )}
                      >
                        <div className="flex items-start justify-between gap-3 max-sm:shrink-0">
                          <span
                            aria-hidden="true"
                            className="flex size-9 items-center justify-center rounded-xl border border-border bg-muted/40 text-link sm:size-10"
                          >
                            <Icon className="size-5" />
                          </span>
                          {/* .status-badge sets its own display, so the wrapper hides it. */}
                          <span className="max-sm:hidden">
                            <FeatureStatusBadge status={feature.status} />
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="mt-3 text-lg font-semibold tracking-tight max-sm:mt-0 max-sm:text-[1.0625rem] max-sm:leading-snug sm:mt-5">
                            {feature.title}
                          </h4>
                          <p className="mt-1.5 type-meta text-pretty text-muted-foreground sm:mt-2 sm:type-copy">
                            {feature.text}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </PhoneFoldPanel>
            </PhoneFold>
          </div>
        );
      })}
    </div>
  );
}

export function HowItWorks() {
  return (
    <ol className="relative grid gap-5 md:grid-cols-3">
      {HOW_IT_WORKS.map((item) => (
        <li key={item.step} className="relative rounded-2xl border border-border bg-card p-7">
          <span className="font-display text-[2.5rem] leading-none font-semibold tracking-tight text-link">
            {item.step}
          </span>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">{item.title}</h3>
          <p className="mt-3 type-copy text-muted-foreground">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

/**
 * A real screenshot in a window frame, in the version that matches the site's theme:
 * the light capture on the light site, the dark capture on the dark site.
 */
export function ThemedShot({
  shot,
  caption,
  preload = false,
  sizes = '(min-width: 1280px) 72rem, 100vw',
  className,
}: {
  shot: TourShot;
  caption?: string;
  preload?: boolean;
  sizes?: string;
  className?: string;
}) {
  const common = { width: shot.width, height: shot.height, sizes, preload } as const;
  return (
    <figure
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-brand-900/10 dark:shadow-black/40',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex items-center gap-1.5 border-b border-border bg-muted/40 px-4 py-2.5"
      >
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ml-3 truncate text-sm font-medium text-muted-foreground">
          Renor · {shot.tab}
        </span>
      </div>
      <Image
        {...common}
        src={tourImage(shot, 'light')}
        alt={shot.alt}
        className="h-auto w-full dark:hidden"
      />
      <Image
        {...common}
        src={tourImage(shot, 'dark')}
        alt={shot.alt}
        className="hidden h-auto w-full dark:block"
      />
      {caption ? (
        <figcaption className="border-t border-border px-4 py-2.5 type-meta text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
