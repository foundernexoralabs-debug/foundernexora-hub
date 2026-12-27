// @polsia:user-owned — the tools Renor acts through, for the home page's operator story.
//
// The home page says Renor "does the steps with the tools it has". This list is those tools, each
// tied to one line of the capability registry (capabilities.ts) by id. Nothing here carries a
// status: the page passes in the registry lines already capped at what production says
// (live-release.ts capWithProduction), so a tool shows exactly the status the capabilities page
// shows, and the proof beside it comes from the app's own records (proof.ts). A tool whose line
// the registry does not list is left out rather than shown without a status.
// tests/unit/operator.test.tsx holds it to that.
import type { Capability } from '@/lib/business/capabilities';

export type OperatorIcon =
  | 'workspace'
  | 'web'
  | 'code'
  | 'site'
  | 'computer'
  | 'mac'
  | 'github'
  | 'connections';

export interface OperatorTool {
  /** Anchor-safe id. */
  id: string;
  /** What it acts on, as a visitor would name it. */
  title: string;
  icon: OperatorIcon;
  /** The registry line that says what Renor can do with it, and whose status it shows. */
  capability: string;
}

export const OPERATOR_TOOLS: readonly OperatorTool[] = [
  { id: 'workspace', title: 'Your workspace', icon: 'workspace', capability: 'chat-actions' },
  { id: 'web', title: 'The web', icon: 'web', capability: 'chat-research' },
  { id: 'code', title: 'Code and apps', icon: 'code', capability: 'code-build' },
  { id: 'websites', title: 'Websites', icon: 'site', capability: 'builder-facts' },
  { id: 'computer', title: 'A computer of its own', icon: 'computer', capability: 'code-computer' },
  { id: 'mac', title: 'Your Mac', icon: 'mac', capability: 'code-computer-engine' },
  { id: 'github', title: 'GitHub', icon: 'github', capability: 'chat-github' },
  {
    id: 'connections',
    title: 'Your connections',
    icon: 'connections',
    capability: 'chat-connections',
  },
];

export interface ResolvedTool extends OperatorTool {
  line: Capability;
}

/** Each tool with its registry line from `lines` (capped at production); missing ones dropped. */
export function operatorTools(lines: readonly Capability[]): ResolvedTool[] {
  return OPERATOR_TOOLS.flatMap((tool) => {
    const line = lines.find((candidate) => candidate.id === tool.capability);
    return line ? [{ ...tool, line }] : [];
  });
}
