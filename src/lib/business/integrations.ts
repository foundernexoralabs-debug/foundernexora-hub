// @polsia:user-owned — /renor/integrations: what Renor connects to, grouped by what people get done.
//
// The list itself is the app's (app-connectors.ts, copied from connectorPlatform.js). This file
// adds only the site's view of it: the groups, and each connector's honest status.
//
// How a status is decided, in order:
//   1. The app has no working connection for it (it shows "Coming soon" there): planned.
//   2. It arrives in a release that is not live on app.renor.app yet: planned.
//   2b. It is held back on purpose (HELD_BACK, with the reason): planned.
//   3. The site's capability registry (capabilities.ts) has a line for the same thing: that line's
//      status, so the two pages can never disagree (Release 9 changes apply through it).
//   4. Otherwise: preview. In the app and usable once you connect it, not yet proven in daily use.
// Nothing here is ever "live" unless the registry says so. tests/unit/integrations.test.tsx holds
// the page to this list and to these rules.
import {
  APP_CONNECTORS,
  type AppConnector,
  type AppConnectorId,
} from '@/lib/business/app-connectors';
import {
  CAPABILITIES,
  CAPABILITY_STATUS,
  type CapabilityStatus,
} from '@/lib/business/capabilities';
import { RELEASE_9_LIVE } from '@/lib/business/release-9';

export const INTEGRATIONS_PATH = '/renor/integrations';

/**
 * The capability line (capabilities.ts) that describes the same thing as a connector. Only where
 * the line really is about that connector; everything else falls back to preview.
 */
export const CONNECTOR_CAPABILITY: Partial<Record<AppConnectorId, string>> = {
  notes: 'workspace-notes',
  tasks: 'workspace-tasks',
  builder: 'builder-facts',
  code: 'code-build',
  resource: 'chat-actions',
  github: 'chat-github',
  web: 'chat-research',
  composio: 'chat-connections',
};

/**
 * Built, but deliberately not offered yet, with the reason. YouTube channel: connecting your own
 * channel needs Google Cloud setup that is not done, so Release 9 does not announce it either
 * (tests/unit/release-9.test.tsx). Remove the line once a real channel has been connected.
 */
export const HELD_BACK: Partial<Record<AppConnectorId, string>> = {
  'youtube-channel':
    'Not offered yet: connecting your own channel needs Google setup that is not finished.',
};

export type StatusBasis = 'not-built' | 'next-release' | 'held-back' | 'registry' | 'default';

export interface ConnectorStatus {
  status: CapabilityStatus;
  basis: StatusBasis;
  /** One plain sentence: why this status. */
  reason: string;
  /** The capability line it follows, when `basis` is 'registry'. */
  capabilityId?: string;
}

/** Is the release that adds this connector live on app.renor.app? */
function inLiveApp(connector: AppConnector, release9Live: boolean): boolean {
  if (connector.since === null) return true;
  return connector.since === 'Release 9' && release9Live;
}

/** The status /renor/integrations shows for a connector, by the rules at the top of this file. */
export function connectorStatus(
  connector: AppConnector,
  { release9Live = RELEASE_9_LIVE }: { release9Live?: boolean } = {},
): ConnectorStatus {
  if (!connector.executor)
    return {
      status: 'planned',
      basis: 'not-built',
      reason: 'Not built yet: the app lists it as coming soon, and nothing can be connected.',
    };
  if (!inLiveApp(connector, release9Live))
    return {
      status: 'planned',
      basis: 'next-release',
      reason: 'Built for the app’s next release, and not in the live app yet.',
    };
  const held = HELD_BACK[connector.id as AppConnectorId];
  if (held) return { status: 'planned', basis: 'held-back', reason: held };
  const capabilityId = CONNECTOR_CAPABILITY[connector.id as AppConnectorId];
  const line = capabilityId ? CAPABILITIES.find((item) => item.id === capabilityId) : undefined;
  if (line)
    return {
      status: line.status,
      basis: 'registry',
      reason: CAPABILITY_STATUS[line.status].description,
      capabilityId: line.id,
    };
  return {
    status: 'preview',
    basis: 'default',
    reason: 'In the app and usable once you connect it, still being proven in daily use.',
  };
}

/** What a connector can do, as one plain line: read only, or read and change. */
export type ConnectorAccess = 'read' | 'read-write';

/** The actions that really reach the service or your work: local preparation steps are left out. */
export function visibleActions(connector: AppConnector): AppConnector['actions'] {
  return connector.actions.filter((action) => !('local' in action && action.local));
}

export function connectorAccess(connector: AppConnector): ConnectorAccess {
  return visibleActions(connector).some((action) => action.access === 'write')
    ? 'read-write'
    : 'read';
}

export type ApprovalRule = 'every-change' | 'some-changes' | 'inside-renor' | 'read-only';

/**
 * How a connector treats changes:
 *   every-change  every action that changes something waits for your yes;
 *   some-changes  some do (the ones listed), the rest change only your Renor work;
 *   inside-renor  its changes land in your own Renor workspace, without a prompt;
 *   read-only     it never changes anything.
 */
export function approvalRule(connector: AppConnector): ApprovalRule {
  const writes = visibleActions(connector).filter((action) => action.access === 'write');
  if (writes.length === 0) return 'read-only';
  const asked = writes.filter((action) => action.approvalRequired);
  if (asked.length === writes.length) return 'every-change';
  if (asked.length > 0) return 'some-changes';
  return 'inside-renor';
}

export const ACCESS_LABEL: Record<ConnectorAccess, string> = {
  read: 'Reads only',
  'read-write': 'Reads and changes',
};

export const APPROVAL_LABEL: Record<ApprovalRule, string> = {
  'every-change': 'Asks before every change',
  'some-changes': 'Asks before some changes',
  'inside-renor': 'Changes stay in your Renor workspace',
  'read-only': 'Never changes anything',
};

export type IntegrationGroupId = 'build' | 'organise' | 'communicate' | 'research' | 'reach';

export interface IntegrationGroup {
  id: IntegrationGroupId;
  /** What people get done with the connectors in it. */
  title: string;
  summary: string;
  connectors: readonly AppConnectorId[];
}

/** Every connector, once, grouped by what people get done. Order is the page's order. */
export const INTEGRATION_GROUPS: readonly IntegrationGroup[] = [
  {
    id: 'build',
    title: 'Build and ship',
    summary:
      'Turn a brief into an app or a website, work in your repositories, and keep an eye on what you have published.',
    connectors: ['code', 'builder', 'github', 'vercel', 'supabase', 'resource'],
  },
  {
    id: 'organise',
    title: 'Plan and keep track',
    summary: 'Save what you learn, turn next steps into tasks, and find the files you need.',
    connectors: ['notes', 'tasks', 'drive'],
  },
  {
    id: 'communicate',
    title: 'Email, calendar and team chat',
    summary:
      'Read what came in, draft replies and plan your week. Nothing is sent or booked until you say yes.',
    connectors: ['email', 'google-calendar', 'slack', 'contacts'],
  },
  {
    id: 'research',
    title: 'Research and create',
    summary: 'Look things up with sources, and work on videos without leaving the conversation.',
    connectors: ['web', 'youtube', 'youtube-channel'],
  },
  {
    id: 'reach',
    title: 'Reach more apps',
    summary: 'Go beyond the built-in list through your own account with a connection service.',
    connectors: ['composio', 'external-app'],
  },
];

/** A connector by id. */
export function appConnector(id: AppConnectorId): AppConnector {
  const connector = APP_CONNECTORS.find((entry) => entry.id === id);
  if (!connector) throw new Error(`Unknown connector: ${id}`);
  return connector;
}

/** The connectors in a group, in the group's order. */
export function connectorsIn(group: IntegrationGroup): AppConnector[] {
  return group.connectors.map(appConnector);
}

/** How many connectors carry each status. */
export function integrationStatusCounts(
  options: { release9Live?: boolean } = {},
): Record<CapabilityStatus, number> {
  const counts: Record<CapabilityStatus, number> = { live: 0, preview: 0, planned: 0 };
  for (const connector of APP_CONNECTORS) counts[connectorStatus(connector, options).status] += 1;
  return counts;
}

/** Connectors people can use today (live or preview), by label: never anything planned. */
export function usableConnectorLabels(options: { release9Live?: boolean } = {}): string[] {
  return APP_CONNECTORS.filter(
    (connector) => connectorStatus(connector, options).status !== 'planned',
  ).map((connector) => connector.label);
}
