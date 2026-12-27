// @polsia:user-owned — the Ask Renor orb launcher's state, as plain data.
//
// Two small machines drive the launcher in src/components/custom/orb-launcher.tsx:
//   1. what the orb shows (`orbVisual`): idle, hover, typing, answering or error;
//   2. the panel's lifecycle (`panelReducer`): closed → opening → open → closing → closed.
// They are pure so the unit tests can prove every transition without a browser.

import type { FounderOrbState } from '@/lib/orb/state';

/** The five visual states of the launcher orb, in the brief's words. */
export type OrbVisual = 'idle' | 'hover' | 'typing' | 'answering' | 'error';

export interface OrbSignals {
  /** Pointer over the orb, or the orb has keyboard focus. */
  hovered: boolean;
  /** The visitor has text in the composer and the composer has focus. */
  typing: boolean;
  /** A reply is on its way. */
  answering: boolean;
  /** A request just failed: true for the short error flash only. */
  error: boolean;
}

export const IDLE_SIGNALS: OrbSignals = {
  hovered: false,
  typing: false,
  answering: false,
  error: false,
};

/**
 * The state the orb shows. The most urgent signal wins: an error flash beats an answer in
 * progress, which beats typing, which beats hover, which beats resting.
 */
export function orbVisual(signals: OrbSignals): OrbVisual {
  if (signals.error) return 'error';
  if (signals.answering) return 'answering';
  if (signals.typing) return 'typing';
  if (signals.hovered) return 'hover';
  return 'idle';
}

/**
 * The living orb's energy for each launcher state (profiles in src/lib/orb/state.ts). At rest it
 * is the app's "on" orb: bright, crackling, sparkles lit. Typing, Renor listens; answering, it
 * crackles fast. The error flash is the launcher's red tint over the orb, not a red orb.
 */
export const LAUNCHER_ORB_STATE = {
  idle: 'active',
  hover: 'active',
  typing: 'listening',
  answering: 'generating',
  error: 'active',
} as const satisfies Record<OrbVisual, FounderOrbState>;

/** Motion timings in milliseconds. */
export const LAUNCHER_TIMING = {
  /** One idle breath. */
  breath: 3200,
  /** One ripple ring while a reply streams in. */
  ripple: 900,
  /** The red tint after a failure. */
  errorFlash: 300,
  /** Panel grows out of the orb. */
  open: 320,
  /** Panel folds back into the orb. */
  close: 240,
} as const;

/** Under reduced motion every transition is an opacity fade of at most 150ms. */
export const REDUCED_MOTION_TIMING = {
  breath: 0,
  ripple: 0,
  errorFlash: 150,
  open: 150,
  close: 150,
} as const;

export function launcherTiming(reducedMotion: boolean) {
  return reducedMotion ? REDUCED_MOTION_TIMING : LAUNCHER_TIMING;
}

/** Launcher sizes in px: 56 on desktop, 52 on phones. */
export const LAUNCHER_SIZE = { desktop: 56, mobile: 52 } as const;
/** At or below this width the panel is a bottom sheet. */
export const SHEET_BREAKPOINT = 480;

/**
 * Below 640px (Tailwind's `sm`) a floating orb would sit over the ends of text lines, because a
 * phone's text column runs almost edge to edge. There the launcher docks in the sticky header
 * instead, beside the theme and menu buttons: the same button and states, never over the page's
 * text. DOCK_QUERY matches the media query in orb-launcher.css that hides the floating launcher
 * on phones.
 *
 * Docked, it is a labelled "Ask" pill, not a second orb (19 December 2026): the header already
 * carries the orb as the Renor mark, and two identical orbs a thumb apart read as a duplicate,
 * with nothing saying which one opens the Guide. The pill is 34px tall inside a 44px-tall target
 * `width` px wide; the header reserves that width from the first paint (site-nav.tsx).
 */
export const LAUNCHER_DOCK = { below: 640, target: 44, pill: 34, width: 72 } as const;
/** The docked launcher's visible label. Its accessible name stays the full "Ask Renor: …". */
export const DOCK_LABEL = 'Ask';
export const DOCK_QUERY = `(max-width: ${LAUNCHER_DOCK.below - 0.02}px)`;
/** The header element the launcher moves into on phones (rendered by SiteNav). */
export const DOCK_SELECTOR = '[data-orb-dock]';

export type LauncherPlacement = 'float' | 'dock';

/** Docked when the screen is narrow and the header offers a dock; floating otherwise. */
export function launcherPlacement(narrow: boolean, dockAvailable: boolean): LauncherPlacement {
  return narrow && dockAvailable ? 'dock' : 'float';
}

export type PanelPhase = 'closed' | 'opening' | 'open' | 'closing';

export type PanelEvent =
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'toggle' }
  /** The open or close transition finished (or its timer fired). */
  | { type: 'settled' };

/** The panel's lifecycle. Opening while closing (and the reverse) turns around mid-way. */
export function panelReducer(phase: PanelPhase, event: PanelEvent): PanelPhase {
  switch (event.type) {
    case 'open':
      return phase === 'open' || phase === 'opening' ? phase : 'opening';
    case 'close':
      return phase === 'closed' || phase === 'closing' ? phase : 'closing';
    case 'toggle':
      return phase === 'open' || phase === 'opening' ? 'closing' : 'opening';
    case 'settled':
      if (phase === 'opening') return 'open';
      if (phase === 'closing') return 'closed';
      return phase;
  }
}

/** The panel is in the page (and its JS is needed) in every phase but `closed`. */
export const panelMounted = (phase: PanelPhase) => phase !== 'closed';
/** The panel counts as open for aria-expanded and focus while opening or open. */
export const panelExpanded = (phase: PanelPhase) => phase === 'opening' || phase === 'open';

/** Hash deep links that open the Guide on a given tab. */
export const GUIDE_HASH_TABS: Readonly<Record<string, 'ask' | 'report'>> = {
  '#ask-renor': 'ask',
  '#report-a-problem': 'report',
};

export function guideTabFromHash(hash: string): 'ask' | 'report' | null {
  return GUIDE_HASH_TABS[hash] ?? null;
}
