// Types for scripts/sync-app-snapshot.mjs, used by tests/unit/app-sync-gate.test.ts.
import type { Read } from './check-app-sync.mjs';
export function productionSnapshot(input: {
  read: Read;
  appUrl: string;
  now?: () => Date;
}): Promise<{ refused?: string; snapshot?: Record<string, unknown> }>;
