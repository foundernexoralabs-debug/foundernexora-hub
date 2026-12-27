// @polsia:user-owned — /renor/integrations: everything the Renor app can connect to, grouped by what
// people get done, each with its honest status and how it treats changes. Generated from the app's
// own connector list (src/lib/business/app-connectors.ts, copied from connectorPlatform.js); the
// grouping and the status rules live in src/lib/business/integrations.ts.
// tests/unit/integrations.test.tsx keeps the rendered list equal to the data file.
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  CalendarDays,
  ChevronDown,
  Clapperboard,
  CodeXml,
  Contact,
  Database,
  Eye,
  FolderOpen,
  GitBranch,
  Globe,
  Hand,
  ListTodo,
  type LucideIcon,
  Mail,
  MessagesSquare,
  MonitorPlay,
  NotebookPen,
  PanelsTopLeft,
  PencilLine,
  Plug,
  Rocket,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero, StatusBadge } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { Button } from '@/components/ui/button';
import {
  APP_CONNECTORS,
  APP_CONNECTORS_SOURCE,
  type AppConnector,
  type AppConnectorId,
} from '@/lib/business/app-connectors';
import {
  CAPABILITIES_PATH,
  CAPABILITY_STATUS,
  CAPABILITY_STATUS_ORDER,
  RENOR_APP_ADDRESS,
} from '@/lib/business/capabilities';
import {
  ACCESS_LABEL,
  APPROVAL_LABEL,
  approvalRule,
  connectorAccess,
  connectorStatus,
  connectorsIn,
  INTEGRATION_GROUPS,
  INTEGRATIONS_PATH,
  type IntegrationGroup,
  integrationStatusCounts,
  usableConnectorLabels,
  visibleActions,
} from '@/lib/business/integrations';
import { integrationsListNode, SEARCH_DESCRIPTIONS } from '@/lib/business/search-identity';
import { pageMetadata } from '@/lib/business/seo';
import { cn } from '@/lib/utils';

const TITLE = 'Renor AI integrations — what Renor connects to';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: SEARCH_DESCRIPTIONS.integrations,
  path: INTEGRATIONS_PATH,
  socialTitle: 'What Renor AI connects to, with every status',
});

/** "4 December 2026", from the ISO date the list was read. */
const READ_ON = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
}).format(new Date(`${APP_CONNECTORS_SOURCE.readOn}T00:00:00Z`));

const ICONS: Record<AppConnectorId, LucideIcon> = {
  notes: NotebookPen,
  tasks: ListTodo,
  builder: PanelsTopLeft,
  code: CodeXml,
  resource: Activity,
  github: GitBranch,
  youtube: Clapperboard,
  'youtube-channel': MonitorPlay,
  slack: MessagesSquare,
  'google-calendar': CalendarDays,
  web: Globe,
  vercel: Rocket,
  supabase: Database,
  email: Mail,
  drive: FolderOpen,
  contacts: Contact,
  composio: Blocks,
  'external-app': Plug,
};

const counts = integrationStatusCounts();

const CHIP =
  'inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 text-sm font-medium text-foreground';

/** The one-glance summary beside the hero: how many connections, and in which state. */
function AtAGlance() {
  return (
    <aside
      aria-labelledby="glance-title"
      className="rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-7"
    >
      <h2 id="glance-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
        Connections at a glance
      </h2>
      <p className="mt-4 flex items-baseline gap-2">
        <span className="font-display text-5xl leading-none font-semibold tracking-tight tabular-nums">
          {APP_CONNECTORS.length}
        </span>
        <span className="type-meta text-muted-foreground">in the Renor app’s list</span>
      </p>
      <ul className="mt-6 grid grid-cols-3 gap-2.5">
        {CAPABILITY_STATUS_ORDER.map((status) => (
          <li
            key={status}
            className="flex flex-col gap-2.5 rounded-2xl border border-border bg-background/60 p-3.5"
            title={CAPABILITY_STATUS[status].description}
          >
            <span className="font-display text-[2rem] leading-none font-semibold tracking-tight tabular-nums">
              {counts[status]}
            </span>
            <StatusBadge status={status} description={CAPABILITY_STATUS[status].description} />
          </li>
        ))}
      </ul>
      <ul className="mt-6 grid gap-3 border-t border-border pt-6 type-meta">
        <li className="flex gap-3">
          <UserCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
          <span>You connect your own accounts, and you can disconnect them in Settings.</span>
        </li>
        <li className="flex gap-3">
          <Hand aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
          <span>Anything that changes something outside Renor waits for your yes.</span>
        </li>
      </ul>
      <p className="mt-5 type-meta text-muted-foreground">
        Copied from the app’s connector list on{' '}
        <time dateTime={APP_CONNECTORS_SOURCE.readOn}>{READ_ON}</time>.
      </p>
    </aside>
  );
}

function ActionList({ connector, planned }: { connector: AppConnector; planned: boolean }) {
  const actions = visibleActions(connector);
  return (
    <details className="group/actions mt-auto border-t border-border pt-1">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[0.9375rem] font-semibold [&::-webkit-details-marker]:hidden">
        <span>
          {planned ? 'What it will do' : 'What it can do'}{' '}
          <span className="text-muted-foreground tabular-nums">· {actions.length}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open/actions:rotate-180"
        />
      </summary>
      <ul className="grid gap-2 pb-2" data-actions>
        {actions.map((action) => {
          const Icon = action.access === 'write' ? PencilLine : Eye;
          return (
            <li
              key={action.id}
              data-action-id={action.id}
              className="flex items-start justify-between gap-3 text-[0.9375rem] leading-snug"
            >
              <span className="flex min-w-0 gap-2.5">
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                  strokeWidth={1.75}
                />
                <span className="min-w-0">
                  {action.label}
                  <span className="sr-only">
                    {action.access === 'write' ? ' (changes something)' : ' (reads)'}
                  </span>
                </span>
              </span>
              {action.approvalRequired ? (
                <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-sm font-semibold whitespace-nowrap text-link dark:bg-brand-500/10">
                  Needs your yes
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function ConnectorCard({ connector }: { connector: AppConnector }) {
  const Icon = ICONS[connector.id as AppConnectorId];
  const status = connectorStatus(connector);
  const access = connectorAccess(connector);
  const rule = approvalRule(connector);
  const planned = status.status === 'planned';
  return (
    <li
      data-connector-id={connector.id}
      data-status={status.status}
      className={cn(
        'flex flex-col gap-4 rounded-2xl border border-border p-5 sm:p-6',
        planned ? 'bg-muted/35' : 'bg-card shadow-xs',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl border',
              planned
                ? 'border-border bg-background text-muted-foreground'
                : 'border-brand-500/25 bg-brand-500/10 text-link',
            )}
          >
            <Icon className="size-[1.125rem]" strokeWidth={1.75} />
          </span>
          <h3 className="min-w-0 text-[1.0625rem] leading-snug font-semibold tracking-tight">
            {connector.label}
          </h3>
        </div>
        <StatusBadge status={status.status} description={status.reason} className="shrink-0" />
      </div>
      <p className="type-copy text-pretty text-muted-foreground">{connector.description}</p>
      {planned ? (
        <p className="type-meta text-muted-foreground" data-status-reason>
          {status.reason}
        </p>
      ) : null}
      <ul aria-label={`How ${connector.label} works`} className="flex flex-wrap gap-2">
        <li className={CHIP} data-access={access}>
          {access === 'read' ? (
            <Eye aria-hidden="true" className="size-3.5 text-muted-foreground" />
          ) : (
            <PencilLine aria-hidden="true" className="size-3.5 text-muted-foreground" />
          )}
          {ACCESS_LABEL[access]}
        </li>
        <li className={CHIP} data-approval={rule}>
          <ShieldCheck aria-hidden="true" className="size-3.5 text-link" />
          {APPROVAL_LABEL[rule]}
        </li>
      </ul>
      <ActionList connector={connector} planned={planned} />
    </li>
  );
}

function GroupSection({ group }: { group: IntegrationGroup }) {
  const connectors = connectorsIn(group);
  const headingId = `${group.id}-title`;
  return (
    <section
      id={group.id}
      aria-labelledby={headingId}
      data-group={group.id}
      className="scroll-mt-24 border-t border-border pt-12 first:border-t-0 first:pt-0"
    >
      <div className="max-w-2xl">
        <h2 id={headingId} className="font-display type-subheading">
          {group.title}
        </h2>
        <p className="mt-2 type-copy text-pretty text-muted-foreground">{group.summary}</p>
      </div>
      <ul className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {connectors.map((connector) => (
          <ConnectorCard key={connector.id} connector={connector} />
        ))}
      </ul>
    </section>
  );
}

const SAFETY = [
  {
    icon: UserCheck,
    title: 'Your accounts, your keys',
    text: 'Each outside service is connected with your own account or key, in Settings → Integrations, and you can disconnect it there.',
  },
  {
    icon: Hand,
    title: 'Changes wait for your yes',
    text: 'Reading happens straight away. Sending an email, changing an event, opening a pull request or redeploying a site pauses until you approve that exact change.',
  },
  {
    icon: ShieldCheck,
    title: 'Statuses come from the app',
    text: 'This page is generated from the Renor app’s own connector list. Something the app cannot run yet is marked planned here, never ready.',
  },
] as const;

export default function IntegrationsPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <RenorIdentityJsonLd
        page={{
          path: INTEGRATIONS_PATH,
          name: 'Renor AI integrations',
          description: SEARCH_DESCRIPTIONS.integrations,
          trail: [{ name: 'Renor AI', path: '/renor' }],
          dateModified: APP_CONNECTORS_SOURCE.readOn,
        }}
        extra={[integrationsListNode(usableConnectorLabels())]}
      />
      <PageHero
        eyebrow="Renor integrations"
        title="Connect the tools you already work in."
        lede={
          <>
            Renor works inside your own accounts: your repositories and deployments, your inbox and
            calendar, the web and YouTube. Here is every connection in the app, grouped by what you
            get done, with its real status. Reading happens straight away; changes wait for your
            yes.
          </>
        }
        aside={<AtAGlance />}
      >
        <Button asChild variant="brand" size="xl">
          <a
            href={`${RENOR_APP_ADDRESS}/settings/integrations`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Connect in Renor <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens Renor in a new tab)</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <Link href={CAPABILITIES_PATH}>
            Everything Renor can do <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </Button>
      </PageHero>

      <div className="px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <nav aria-label="Integration groups">
            <ul className="flex flex-wrap gap-2">
              {INTEGRATION_GROUPS.map((group) => (
                <li key={group.id}>
                  <a
                    href={`#${group.id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-[0.9375rem] font-semibold transition-colors hover:border-brand-500/60 hover:text-link focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {group.title}
                    <span className="text-muted-foreground tabular-nums">
                      {group.connectors.length}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-14 grid gap-12">
            {INTEGRATION_GROUPS.map((group) => (
              <GroupSection key={group.id} group={group} />
            ))}
          </div>
        </div>
      </div>

      <section
        aria-labelledby="safety-title"
        className="border-t border-border bg-band px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <p className="text-sm font-semibold tracking-[0.12em] text-link uppercase">
            How connections stay yours
          </p>
          <h2 id="safety-title" className="mt-4 max-w-3xl font-display type-heading text-balance">
            Your accounts. Your yes. The app’s own list.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {SAFETY.map((item) => (
              <article key={item.title} className="rounded-2xl border border-border bg-card p-6">
                <item.icon aria-hidden="true" className="size-5 text-link" strokeWidth={1.75} />
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 type-copy text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 type-meta text-muted-foreground">
            Using your own AI keys or a connected service? Who you pay, and for what, is on the{' '}
            <Link
              href="/renor/plans#who-you-pay"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              Plans page
            </Link>
            . Found something out of date?{' '}
            <Link
              href="/contact"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              Tell us
            </Link>
            .
          </p>
        </div>
      </section>

      <ExploreBand page="integrations" />
    </main>
  );
}
