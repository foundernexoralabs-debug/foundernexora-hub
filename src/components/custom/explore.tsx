// @polsia:user-owned — "Explore FounderLab": the next-steps band at the end of every page.
// Server component; destinations and per-page choices live in src/lib/business/explore.ts.
// From 640px up each destination is a card with its full description; on a phone the cards
// become one grouped list of compact rows (icon, title, the destination's `short` line).
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  Layers3,
  ListChecks,
  Lock,
  Mail,
  Megaphone,
  Plug,
  Receipt,
  Route,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { Eyebrow } from '@/components/custom/ecosystem';
import {
  DESTINATIONS,
  type Destination,
  type DestinationIcon,
  EXPLORE,
  type ExplorePage,
} from '@/lib/business/explore';
import { cn } from '@/lib/utils';

const ICONS: Record<DestinationIcon, typeof Sparkles> = {
  sparkles: Sparkles,
  external: ExternalLink,
  layers: Layers3,
  bag: ShoppingBag,
  receipt: Receipt,
  card: CreditCard,
  folder: FolderKanban,
  route: Route,
  building: Building2,
  mail: Mail,
  megaphone: Megaphone,
  accessibility: Accessibility,
  lock: Lock,
  file: FileText,
  checklist: ListChecks,
  plug: Plug,
};

const CARD =
  'group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:p-6';

/** On a phone: a row inside the grouped list, its icon beside the title and short line. */
const CARD_PHONE =
  'max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:items-center max-sm:gap-x-3.5 max-sm:rounded-xl max-sm:border-0 max-sm:bg-transparent max-sm:px-3.5 max-sm:py-2.5 max-sm:focus-visible:ring-offset-0';

function DestinationCard({ destination }: { destination: Destination }) {
  const Icon = ICONS[destination.icon];
  const Arrow = destination.external ? ArrowUpRight : ArrowRight;
  const body = (
    <>
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link max-sm:row-span-2 sm:size-10"
      >
        <Icon className="size-[1.125rem] sm:size-5" strokeWidth={1.75} />
      </span>
      <span className="flex items-center gap-1.5 text-base font-semibold tracking-tight sm:mt-5 sm:text-lg">
        {destination.title}
        <Arrow
          aria-hidden="true"
          className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-link"
        />
      </span>
      <span className="type-meta text-muted-foreground sm:hidden">{destination.short}</span>
      <span className="mt-2 hidden type-copy text-muted-foreground sm:block">
        {destination.text}
      </span>
      {destination.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );
  return destination.external ? (
    <a
      href={destination.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(CARD, CARD_PHONE)}
    >
      {body}
    </a>
  ) : (
    <Link href={destination.href} className={cn(CARD, CARD_PHONE)}>
      {body}
    </Link>
  );
}

export function ExploreBand({ page }: { page: ExplorePage }) {
  const { title, destinations } = EXPLORE[page];
  return (
    <section
      aria-labelledby="explore-title"
      className="border-t border-border bg-band px-5 py-9 sm:px-8 sm:py-20"
    >
      <div className="mx-auto max-w-screen-xl">
        <Eyebrow>Explore FounderLab</Eyebrow>
        <h2
          id="explore-title"
          className="mt-3 max-w-2xl font-display type-heading text-balance sm:mt-4"
        >
          {title}
        </h2>
        <ul className="mt-6 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 max-sm:gap-0 max-sm:divide-y max-sm:divide-border max-sm:rounded-2xl max-sm:border max-sm:border-border max-sm:bg-card max-sm:p-1.5">
          {destinations.map((id) => (
            <li key={id}>
              <DestinationCard destination={DESTINATIONS[id]} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
