// @polsia:user-owned — "Acts through real tools": the home page's grid of what Renor works with,
// each tile carrying its status (capped at production) and the proof behind it. Server component.
// Data: src/lib/business/operator.ts. On a phone each tile is one compact row (title, status);
// from 640px up the tile shows what Renor does with the tool and its proof.
import {
  Code2,
  GitPullRequest,
  Globe,
  Laptop,
  Layers,
  type LucideIcon,
  MonitorSmartphone,
  PanelsTopLeft,
  Plug,
} from 'lucide-react';
import { StatusBadge } from '@/components/custom/ecosystem';
import { ProofChip } from '@/components/custom/proof';
import type { AppManifest } from '@/lib/business/app-sync';
import { CAPABILITY_STATUS, type Capability } from '@/lib/business/capabilities';
import { type OperatorIcon, operatorTools } from '@/lib/business/operator';
import { lineProof } from '@/lib/business/proof';

const ICONS: Record<OperatorIcon, LucideIcon> = {
  workspace: Layers,
  web: Globe,
  code: Code2,
  site: PanelsTopLeft,
  computer: MonitorSmartphone,
  mac: Laptop,
  github: GitPullRequest,
  connections: Plug,
};

export function OperatorTools({
  lines,
  proofManifest,
}: {
  /** Registry lines, already capped at production's statuses. */
  lines: readonly Capability[];
  /** Whose records the proof comes from; null shows no proof. */
  proofManifest: AppManifest | null;
}) {
  const tools = operatorTools(lines);
  return (
    <ul className="operator-grid grid grid-cols-1 gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
      {tools.map((tool) => {
        const Icon = ICONS[tool.icon];
        const proof = lineProof(tool.line, proofManifest);
        return (
          <li
            key={tool.id}
            id={`tool-${tool.id}`}
            data-tool-status={`${tool.id}:${tool.line.status}`}
            className="operator-tile flex min-w-0 flex-col bg-card p-4 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3 sm:items-start">
              <span className="flex min-w-0 items-center gap-3 sm:flex-col sm:items-start sm:gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link sm:size-10"
                >
                  <Icon className="size-[1.125rem]" strokeWidth={1.75} />
                </span>
                <h3 className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                  {tool.title}
                </h3>
              </span>
              <StatusBadge
                status={tool.line.status}
                description={CAPABILITY_STATUS[tool.line.status].description}
                className="shrink-0"
              />
            </div>
            <p className="mt-2 hidden flex-1 type-meta text-pretty text-muted-foreground sm:block">
              <span className="font-semibold text-foreground">{tool.line.name}.</span>{' '}
              {firstSentence(tool.line.text)}
            </p>
            {proof ? <ProofChip proof={proof} className="mt-3 sm:mt-4" /> : null}
          </li>
        );
      })}
    </ul>
  );
}

/** The registry text's first sentence: the tile is a summary, the capabilities page has the rest. */
function firstSentence(text: string): string {
  const match = /^.+?[.!?](?=\s|$)/.exec(text);
  return match ? match[0] : text;
}
