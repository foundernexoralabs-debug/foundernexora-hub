// Types for scripts/check-app-sync.mjs (release-sync gate), used by tests/unit/app-sync-gate.test.ts.
export type Reply = { status: number; body: unknown; error?: string };
export type Read = (path: string) => Promise<Reply>;
export type Outcome = 'in-step' | 'drift' | 'unreadable';
export type AppSyncResult = {
  outcome: Outcome;
  drift: string[];
  via: 'capabilities' | 'version' | null;
  notes: string[];
};
export const OUTCOME: Readonly<{ IN_STEP: 'in-step'; DRIFT: 'drift'; UNREADABLE: 'unreadable' }>;
export const EXIT: Readonly<{ OK: 0; DRIFT: 1; UNREADABLE: 2 }>;
export function gateModeFor(env?: Record<string, string | undefined>, argv?: string[]): boolean;
export function unreadablePolicyFor(env?: Record<string, string | undefined>): 'fail' | 'warn';
export function jsonReader(appUrl: string, fetchImpl?: typeof fetch): Read;
export function manifestDrift(live: unknown, snapshot: unknown): string[];
export function evaluateAppSync(input: { read: Read; snapshot: unknown }): Promise<AppSyncResult>;
export function exitCodeFor(
  outcome: Outcome,
  mode: { gate: boolean; unreadablePolicy?: 'fail' | 'warn' },
): 0 | 1 | 2;
export function runAppSync(options?: {
  env?: Record<string, string | undefined>;
  argv?: string[];
  log?: (line?: string) => void;
  fetchImpl?: typeof fetch;
}): Promise<0 | 1 | 2>;
