// @polsia:user-owned — how far each capability has been proven, in the app's own records.
//
// A status (live, preview, planned) says whether you can use something. It does not say how it was
// checked. The Renor app records that too: every entry in its capability manifest
// (app.renor.app/capabilities.json) carries a verification state and the evidence behind it. This
// module turns those records into what the site shows beside each status, so "live" is never read
// as "proven in a real run" when the app's own record says it was proven by tests alone (the
// finding of 16 December 2026: six lines the site called live had only tests or a partial run
// behind them, while the site defined live as "passed a real run").
//
// The rule: proof is only ever read from a manifest (production's, or the committed snapshot with
// its check date said beside it). A site line that stands for several app capabilities shows the
// weakest of them, never the strongest. A site-only line (no app id) shows no proof at all.
import type { AppManifest, VerificationState } from '@/lib/business/app-sync';

/** Strongest first: the order the ledger and the legend use. */
export const PROOF_ORDER: readonly VerificationState[] = [
  'verified-production',
  'verified-preview',
  'partial',
  'tests-only',
  'unverified',
];

/** How each verification state reads on the site. Plain words, no jargon. */
export const PROOF: Record<
  VerificationState,
  { label: string; short: string; description: string; tone: string }
> = {
  'verified-production': {
    label: 'Proven in production',
    short: 'In production',
    description: 'Checked end to end on app.renor.app, the app people use.',
    tone: 'production',
  },
  'verified-preview': {
    label: 'Proven on a preview build',
    short: 'On a preview build',
    description: 'Checked end to end in a real run on a preview of the release, before it shipped.',
    tone: 'preview-build',
  },
  partial: {
    label: 'Partly proven in a real run',
    short: 'Partly, in a real run',
    description: 'A real run covered part of it; the rest is covered by automated tests.',
    tone: 'partial',
  },
  'tests-only': {
    label: 'Proven by automated tests',
    short: 'By automated tests',
    description: 'Covered by unit and browser tests; not yet checked in a real run this release.',
    tone: 'tests',
  },
  unverified: {
    label: 'Not proven yet',
    short: 'Not yet',
    description: 'Nothing has checked it yet, usually because it is not built.',
    tone: 'none',
  },
};

const RANK: Record<VerificationState, number> = {
  unverified: 0,
  'tests-only': 1,
  partial: 2,
  'verified-preview': 3,
  'verified-production': 4,
};

export interface Proof {
  state: VerificationState;
  /** ISO date of the last real check, or null when the app records none. */
  lastVerified: string | null;
}

/**
 * The proof behind one site line: the weakest record among the app capabilities it stands for.
 * Null for a site-only line, or when none of its ids is in the manifest.
 */
export function lineProof(
  line: { appIds?: readonly string[] },
  manifest: AppManifest | null,
): Proof | null {
  if (!manifest || !line.appIds?.length) return null;
  const byId = new Map(manifest.capabilities.map((capability) => [capability.id, capability]));
  const records = line.appIds.flatMap((id) => byId.get(id)?.verification ?? []);
  if (records.length === 0) return null;
  const weakest = records.reduce((a, b) => (RANK[b.state] < RANK[a.state] ? b : a));
  return { state: weakest.state, lastVerified: weakest.lastVerified };
}

export interface ProofSummary {
  /** Every state in PROOF_ORDER, with how many app capabilities are at it (zeros kept). */
  states: { state: VerificationState; count: number }[];
  total: number;
  /** Capabilities that have been through at least one real run (production, preview or partial). */
  realRuns: number;
}

/** How the app's capabilities are proven, counted from its manifest. */
export function proofSummary(manifest: AppManifest): ProofSummary {
  const states = PROOF_ORDER.map((state) => ({
    state,
    count: manifest.capabilities.filter((capability) => capability.verification.state === state)
      .length,
  }));
  const count = (state: VerificationState) => states.find((s) => s.state === state)?.count ?? 0;
  return {
    states,
    total: manifest.capabilities.length,
    realRuns: count('verified-production') + count('verified-preview') + count('partial'),
  };
}

const shortDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "4 Dec 2026" from an ISO date; null when there is no valid date. */
export function proofDate(iso: string | null): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  return shortDate.format(new Date(`${iso}T00:00:00Z`));
}
