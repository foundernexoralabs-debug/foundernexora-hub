// @polsia:user-owned — Release 9, prepared ahead behind ONE switch and live since 8 December 2026
// (the app's src/release/whatsNew.js dates it 2026-12-08, main de61f70c; production has since moved
// on to Release 10). The switch is on, so everything below is part of the site. Which release is
// live NOW is never read from this file: pages ask production (live-release.ts).
//
// ─── THE SWITCH ───────────────────────────────────────────────────────────────────────────────
// `RELEASE_9_LIVE_ON` is `null` while Release 9 is not live on app.renor.app. The day it is, set it
// to that day as an ISO date (for example '2026-12-08'). That single edit turns on, together:
//   - the "Release 9" entry at the top of /renor/whats-new and the home page's release link;
//   - the Release 9 entry in the build log (home teaser and /zero-to-proof);
//   - the capability changes below on /renor/capabilities (and in the structured data);
//   - the Renor Guide's answer about Release 9.
// tests/unit/release-9.test.tsx fails if a Release 9-only phrase shows anywhere with it off.
//
// Before flipping it, confirm on production:
//   1. https://app.renor.app/version.json names "Release 9" (the app's BUILD_RELEASE);
//   2. the notes below still match the app's src/release/whatsNew.js word for word;
//   3. update src/lib/business/app-capabilities.snapshot.json and CAPABILITIES_CHECKED in the same
//      change (docs/release-sync.md); the sync test fails until they agree.
//
// Source: the app repository, branch release/9 at 72790530 (draft PR 252), read on 4 December 2026,
// and re-checked word for word against the app's main What's new list on 15 December 2026.
import type { Capability, CapabilityStatus } from '@/lib/business/capabilities';
import type { Milestone } from '@/lib/business/ecosystem';

export const RELEASE_9_LIVE_ON: string | null = '2026-12-08';

/** True once Release 9 is live. Read the switch above; never set this directly. */
export const RELEASE_9_LIVE: boolean = RELEASE_9_LIVE_ON !== null;

export const RELEASE_9_TITLE = 'Release 9';

/** Release 9's What's new notes, exactly as the app ships them. */
export const RELEASE_9_NOTES: readonly string[] = [
  'On a phone, every room uses the full screen, with a menu that slides in when you need it.',
  'Light mode has its own clean look, and the orb stays vivid in every room.',
  'Code AI plans a game or app before it builds it, aims for a finished result, and marks an old problem as fixed once the checks pass.',
  'Renor Computer can hold keys, tap and drag inside a game, and tells you what it really measured.',
  'Ask in Chat to add a key or connect an account and the right card appears. A key pasted into Chat is never sent to the AI.',
  'Your Mac stays paired across browsers and the installed app, and local models use less memory.',
];

/** The one-line summary the build log and the Guide use. */
export const RELEASE_9_SUMMARY =
  'A full-screen phone layout, a clean light mode, Code AI that plans before it builds, a Renor Computer that can hold keys and drag, and keys you can add from Chat without them reaching the AI.';

/** The build-log entry, dated the day the switch went on. */
export function release9Milestone(liveOn: string): Milestone {
  return {
    date: liveOn,
    title: 'Release 9: full-screen on phones, and keys added from Chat',
    detail: RELEASE_9_SUMMARY,
    where: 'app',
    kind: 'shipped',
  };
}

/* ── Capabilities (/renor/capabilities and the structured data) ────────────────────────────── */

export interface CapabilityChange {
  status?: CapabilityStatus;
  text?: string;
}

/**
 * Existing capabilities that Release 9 changes, by id. "Paste any key" moves from planned to
 * preview: it is in Release 9 and has not been confirmed with a real key yet.
 */
export const RELEASE_9_CAPABILITY_CHANGES: Readonly<Record<string, CapabilityChange>> = {
  'models-paste-key': {
    status: 'preview',
    text: 'Ask in Chat to add a key or connect an account and the right card appears. A key pasted into Chat is never sent to the AI.',
  },
  'code-computer': {
    text: 'Say what to check (“play a round and tell me if scoring works”) and Renor clicks, types, holds keys, taps and drags inside the running app, then tells you what it really measured. Take control or stop at any moment; it never types passwords or payment details.',
  },
  'code-computer-engine': {
    text: 'Pair a Mac in Settings with a one-time code and it works on long jobs in the background, even with every tab closed, and it stays paired across browsers and the installed app. A full Chrome on your own machine that you can watch and take over is still in development.',
  },
};

/** The capability list with Release 9 applied, or the list as it is. */
export function withRelease9Capabilities(base: readonly Capability[], live: boolean): Capability[] {
  if (!live) return [...base];
  return base.map((capability) => {
    const change = RELEASE_9_CAPABILITY_CHANGES[capability.id];
    return change ? { ...capability, ...change } : capability;
  });
}

/** The build log with Release 9 on top once it is live. */
export function withRelease9Milestone(
  base: readonly Milestone[],
  liveOn: string | null,
): Milestone[] {
  return liveOn ? [release9Milestone(liveOn), ...base] : [...base];
}

/**
 * Phrases that exist only because of Release 9. With the switch off, none of them may appear on
 * any page, in the structured data or in the Guide's answers (tests/unit/release-9.test.tsx).
 */
export const RELEASE_9_ONLY_PHRASES: readonly string[] = [
  RELEASE_9_TITLE,
  'never sent to the AI',
  'holds keys',
  'hold keys',
  'paired across browsers',
  'Light mode has its own clean look',
  'menu that slides in',
  'plans a game or app before it builds it',
];
