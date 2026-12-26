// @polsia:user-owned — the Renor app's connector list, mirrored as typed data for /renor/integrations.
//
// SOURCE (copy, never edit by hand to say more than the app does):
//   repository  github.com/foundernexoralabs-debug/founderlab-ai0.1 (the Renor app)
//   file        src/features/integrations/connectorPlatform.js
//   exports     CONNECTOR_IDS (order), CONNECTOR_REGISTRY (id, label, kind, scope, description,
//               each action's id, label, access and approval) and CONNECTORS_WITH_EXECUTORS
//               (through hasConnectorExecutor: Renor's own surfaces always execute; an outside
//               service only once a real connection is built for it)
//   commit      dd4cc050 (branch release/9, 1 December 2026), read on 4 December 2026
//   production  main at a6c6c8ce (Release 8, live since 30 November 2026) has the same list
//               without `youtube-channel`, which Release 9 adds; it is marked `since` below.
//
// Copied as is: ids, labels, kind, scope, description, and per action its id, label, access
// ('read' | 'write') and whether it needs the person's approval (`approval: 'required'` in the
// app). `local: true` mirrors the app's `localPreparation`: a step Renor prepares on its own side
// that sends nothing to the service. Parameters, selection signals and evidence are left out.
// tests/unit/integrations.test.tsx keeps /renor/integrations equal to this list.

/** Where a connector's work happens: inside Renor, or in an outside service. */
export type ConnectorScope = 'founderlab' | 'external';

/** The app's own grouping: a Renor workspace surface, a Renor tool, or an outside integration. */
export type ConnectorKind = 'workspace' | 'tool' | 'integration';

export interface AppConnectorAction {
  id: string;
  label: string;
  /** Does the action only read, or can it change something? */
  access: 'read' | 'write';
  /** True when the app pauses for the person's yes before running it. */
  approvalRequired: boolean;
  /** Prepared inside Renor; nothing reaches the service (the app's `localPreparation`). */
  local?: true;
}

export interface AppConnector {
  id: string;
  label: string;
  kind: ConnectorKind;
  scope: ConnectorScope;
  /** The app's own description, word for word. */
  description: string;
  /** True when the app can really run it (hasConnectorExecutor); false is "Coming soon" there. */
  executor: boolean;
  /** The release that adds it, when that release is not live yet; null when production has it. */
  since: 'Release 9' | null;
  actions: readonly AppConnectorAction[];
}

/** The commit the list below was copied from. */
export const APP_CONNECTORS_SOURCE = {
  repository: 'github.com/foundernexoralabs-debug/founderlab-ai0.1',
  file: 'src/features/integrations/connectorPlatform.js',
  commit: 'dd4cc050',
  branch: 'release/9',
  readOn: '2026-12-04',
} as const;

/** Every connector in the app, in the app's own order (CONNECTOR_IDS). */
export const APP_CONNECTORS = [
  {
    id: 'notes',
    label: 'Notes',
    kind: 'workspace',
    scope: 'founderlab',
    description: 'Save durable knowledge from the current Renor workspace.',
    executor: true,
    since: null,
    actions: [
      { id: 'save-note', label: 'Save note', access: 'write', approvalRequired: false },
      { id: 'list-notes', label: 'List notes', access: 'read', approvalRequired: false },
      { id: 'read-note', label: 'Read note', access: 'read', approvalRequired: false },
    ],
  },
  {
    id: 'tasks',
    label: 'Tasks',
    kind: 'workspace',
    scope: 'founderlab',
    description: 'Turn a clear next step into a Renor task.',
    executor: true,
    since: null,
    actions: [
      { id: 'create-task', label: 'Create task', access: 'write', approvalRequired: false },
      { id: 'list-tasks', label: 'List tasks', access: 'read', approvalRequired: false },
      { id: 'complete-task', label: 'Complete task', access: 'write', approvalRequired: false },
    ],
  },
  {
    id: 'builder',
    label: 'Website Builder',
    kind: 'tool',
    scope: 'founderlab',
    description: 'Carry an approved product brief into Renor Builder.',
    executor: true,
    since: null,
    actions: [
      { id: 'builder', label: 'Open Builder handoff', access: 'write', approvalRequired: false },
      { id: 'build-website', label: 'Build website', access: 'write', approvalRequired: false },
      {
        id: 'list-builder-projects',
        label: 'List Builder projects',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'inspect-builder-project',
        label: 'Inspect Builder project',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'inspect-builder-page',
        label: 'Read Builder page',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'undo-builder-change',
        label: 'Undo last Builder change',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'code',
    label: 'Code AI',
    kind: 'tool',
    scope: 'founderlab',
    description: 'Continue a scoped implementation plan in Code AI.',
    executor: true,
    since: null,
    actions: [
      { id: 'code', label: 'Open Code AI handoff', access: 'write', approvalRequired: false },
      {
        id: 'build-code-project',
        label: 'Build with Code AI',
        access: 'write',
        approvalRequired: false,
      },
    ],
  },
  {
    id: 'resource',
    label: 'Operations',
    kind: 'workspace',
    scope: 'founderlab',
    description: 'Check the sites published from Renor, and publish a verified build again.',
    executor: true,
    since: null,
    actions: [
      { id: 'status', label: 'Check site', access: 'read', approvalRequired: false },
      { id: 'republish', label: 'Publish verified build', access: 'write', approvalRequired: true },
    ],
  },
  {
    id: 'github',
    label: 'GitHub',
    kind: 'integration',
    scope: 'external',
    description: 'Inspect repositories and make explicitly approved branch-first changes.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'inspect-repo',
        label: 'Inspect public repository',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'read-github-file',
        label: 'Read selected repository file',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-github-issues',
        label: 'List repository issues',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-github-pull-requests',
        label: 'List pull requests',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'read-github-pull-request',
        label: 'Summarise a pull request with its checks and preview',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'search-github-code',
        label: 'Search code in the selected repository',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'prepare-branch',
        label: 'Prepare branch plan',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'prepare-execution',
        label: 'Prepare execution workflow',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'approve-execution',
        label: 'Record execution approval',
        access: 'write',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'github-mutation-proposed',
        label: 'Propose deterministic GitHub mutation',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'execute-github-mutation',
        label: 'Execute approved deterministic mutation',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'plan-github-task',
        label: 'Prepare reviewed GitHub plan',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'execute-github-task',
        label: 'Execute approved task',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'create-branch',
        label: 'Create approved branch',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'apply-file-change',
        label: 'Commit reviewed changes',
        access: 'write',
        approvalRequired: true,
      },
      { id: 'validate', label: 'Read commit validation', access: 'read', approvalRequired: false },
      {
        id: 'review',
        label: 'Prepare review summary',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'create-pull-request',
        label: 'Create pull request',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'retry-execution',
        label: 'Restore retry path',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'list-github-repositories',
        label: 'List repositories',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'create-github-issue',
        label: 'Open an issue',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'comment-github-issue',
        label: 'Comment on an issue or pull request',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'youtube',
    label: 'YouTube Studio',
    kind: 'tool',
    scope: 'founderlab',
    description:
      'Read a video’s metadata and transcript and work on them in Chat, without leaving the conversation.',
    executor: true,
    since: null,
    actions: [
      { id: 'read-youtube-video', label: 'Read video', access: 'read', approvalRequired: false },
      {
        id: 'score-clip-potential',
        label: 'Score short-form clip potential',
        access: 'read',
        approvalRequired: false,
        local: true,
      },
      {
        id: 'read-youtube-transcript',
        label: 'Read transcript',
        access: 'read',
        approvalRequired: false,
      },
    ],
  },
  {
    id: 'youtube-channel',
    label: 'YouTube channel',
    kind: 'integration',
    scope: 'external',
    description:
      'Read your own YouTube channel, videos, comments and last 28 days, and change a video’s title, description or tags or reply to a comment after you approve it.',
    executor: true,
    since: 'Release 9',
    actions: [
      {
        id: 'read-youtube-channel',
        label: 'Read how my channel is doing',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-youtube-videos',
        label: 'List my recent videos with stats',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-youtube-comments',
        label: 'List comments on my videos',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'update-youtube-video',
        label: 'Change a video’s title, description or tags',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'reply-youtube-comment',
        label: 'Reply to a comment',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'slack',
    label: 'Slack',
    kind: 'integration',
    scope: 'external',
    description: 'Read channels and people from a connected Slack workspace.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'list-slack-channels',
        label: 'List Slack channels',
        access: 'read',
        approvalRequired: false,
      },
    ],
  },
  {
    id: 'google-calendar',
    label: 'Google Calendar',
    kind: 'integration',
    scope: 'external',
    description:
      'Read upcoming events from a connected Google Calendar, and add, change or delete an event after you approve it.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'list-upcoming-events',
        label: 'List upcoming calendar events',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'create-calendar-event',
        label: 'Create calendar event',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'update-calendar-event',
        label: 'Change calendar event',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'delete-calendar-event',
        label: 'Delete calendar event',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'web',
    label: 'Web search',
    kind: 'integration',
    scope: 'external',
    description: 'Search the web for current information and cite what it finds.',
    executor: true,
    since: null,
    actions: [
      { id: 'search', label: 'Search the web', access: 'read', approvalRequired: false },
      { id: 'fetch-url', label: 'Read a web page', access: 'read', approvalRequired: false },
    ],
  },
  {
    id: 'vercel',
    label: 'Vercel',
    kind: 'integration',
    scope: 'external',
    description:
      'Read your Vercel projects, deployments, failed builds and domains, and redeploy or promote a deployment after you approve it.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'read-vercel-deployments',
        label: 'Read projects and latest deployments',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-vercel-projects',
        label: 'List Vercel projects',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-vercel-deployments',
        label: "List a project's deployments",
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'read-vercel-deployment-error',
        label: 'Read why a deployment failed',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-vercel-domains',
        label: "List a project's domains",
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'redeploy-vercel-deployment',
        label: 'Redeploy a deployment',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'promote-vercel-deployment',
        label: 'Promote a deployment to production',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'supabase',
    label: 'Supabase',
    kind: 'integration',
    scope: 'external',
    description:
      'Read which tables a Supabase project exposes and how many rows each holds. Read-only: Renor never reads rows or changes anything.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'read-supabase-health',
        label: 'Check project health',
        access: 'read',
        approvalRequired: false,
      },
    ],
  },
  {
    id: 'email',
    label: 'Gmail',
    kind: 'integration',
    scope: 'external',
    description:
      'Read and search your Gmail, write drafts, and send a draft only after you approve it.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'list-email-threads',
        label: 'List recent email',
        access: 'read',
        approvalRequired: false,
      },
      { id: 'read-email', label: 'Read an email', access: 'read', approvalRequired: false },
      {
        id: 'create-email-draft',
        label: 'Create email draft',
        access: 'write',
        approvalRequired: true,
      },
      {
        id: 'update-email-draft',
        label: 'Change email draft',
        access: 'write',
        approvalRequired: true,
      },
      { id: 'send-email', label: 'Send email draft', access: 'write', approvalRequired: true },
    ],
  },
  {
    id: 'drive',
    label: 'Google Drive',
    kind: 'integration',
    scope: 'external',
    description: 'Find and reference files through a configured Drive connector.',
    executor: false,
    since: null,
    actions: [
      { id: 'external-action', label: 'Find file', access: 'read', approvalRequired: false },
    ],
  },
  {
    id: 'contacts',
    label: 'Google Contacts',
    kind: 'integration',
    scope: 'external',
    description: 'Look up contacts through a configured Contacts connector.',
    executor: false,
    since: null,
    actions: [
      { id: 'external-action', label: 'Find contact', access: 'read', approvalRequired: false },
    ],
  },
  {
    id: 'composio',
    label: 'Composio',
    kind: 'integration',
    scope: 'external',
    description:
      'Reach hundreds of apps through your own Composio project: list what is available, see the apps you connected there, and run an action — changes only after you approve.',
    executor: true,
    since: null,
    actions: [
      {
        id: 'list-composio-toolkits',
        label: 'List apps available through Composio',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'list-composio-connections',
        label: 'List apps connected in Composio',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'search-composio-tools',
        label: 'Search Composio actions',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'run-composio-tool',
        label: 'Run a Composio read action',
        access: 'read',
        approvalRequired: false,
      },
      {
        id: 'run-composio-write-tool',
        label: 'Run a Composio action that changes something',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
  {
    id: 'external-app',
    label: 'External app',
    kind: 'integration',
    scope: 'external',
    description: 'Route a future connected application through Renor.',
    executor: false,
    since: null,
    actions: [
      {
        id: 'external-action',
        label: 'Run external action',
        access: 'write',
        approvalRequired: true,
      },
    ],
  },
] as const satisfies readonly AppConnector[];

export type AppConnectorId = (typeof APP_CONNECTORS)[number]['id'];
