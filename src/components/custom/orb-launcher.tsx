// @polsia:user-owned — the Ask Renor launcher: Renor's living orb, bottom-right on every page
// from 640px up. On a phone it docks in the sticky header instead (LAUNCHER_DOCK), so it never
// sits over the ends of text lines as the page scrolls. Docked, it is a labelled "Ask" pill
// rather than a second orb beside the Renor mark; it keeps every state (hover, typing, answering,
// error) through the same data-state styles.
//
// The orb is the Renor app's own living orb (FounderOrb: the approved picture drawn by the app's
// canvas engine, so it turns, crackles and sparkles, sharp at every pixel density); the header
// mark is the same orb at mark size. It shows five states (idle, hover/focus, typing, answering,
// error; see src/lib/business/orb-launcher.ts): the launcher's state picks the orb's energy
// (LAUNCHER_ORB_STATE) and the Guide panel grows out of it. The panel's code (the Renor Guide) is loaded only when the visitor
// first opens it, or starts to (hover/focus), so it never weighs on the first page load.
//
// Deep links: /any-page#ask-renor opens Ask; #report-a-problem opens the report form. Other
// components can dispatch `new CustomEvent('renor-guide:open', { detail: { tab: 'report' } })`.
'use client';

import { MessageCircle } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FounderOrb } from '@/components/custom/founder-orb';
import {
  DOCK_LABEL,
  DOCK_QUERY,
  DOCK_SELECTOR,
  guideTabFromHash,
  IDLE_SIGNALS,
  LAUNCHER_ORB_STATE,
  launcherPlacement,
  launcherTiming,
  type OrbSignals,
  orbVisual,
  panelExpanded,
  panelMounted,
  panelReducer,
} from '@/lib/business/orb-launcher';
import './orb-launcher.css';

type Tab = 'ask' | 'report';

const OPEN_EVENT = 'renor-guide:open';

const loadGuide = () => import('@/components/custom/receptionist/receptionist');
const GuidePanel = dynamic(() => loadGuide().then((mod) => mod.Receptionist), { ssr: false });

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * The header's dock on a phone, or null where the launcher floats. The server renders the
 * floating launcher, which the CSS hides below 640px, so a phone never shows it over the text
 * before it moves into the header.
 */
function useHeaderDock(): HTMLElement | null {
  const [dock, setDock] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const query = window.matchMedia(DOCK_QUERY);
    const update = () => {
      const target = document.querySelector<HTMLElement>(DOCK_SELECTOR);
      setDock(launcherPlacement(query.matches, target !== null) === 'dock' ? target : null);
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return dock;
}

export function OrbLauncher() {
  const launcherRef = useRef<HTMLButtonElement>(null);
  const [phase, dispatch] = useReducer(panelReducer, 'closed');
  // The Guide's code loads on first open and then stays, so a conversation survives closing.
  const [loaded, setLoaded] = useState(false);
  const [request, setRequest] = useState<{ tab: Tab; n: number }>({ tab: 'ask', n: 0 });
  const [hovered, setHovered] = useState(false);
  const [activity, setActivity] = useState<Pick<OrbSignals, 'typing' | 'answering'>>({
    typing: false,
    answering: false,
  });
  const [error, setError] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const timing = launcherTiming(reducedMotion);
  const dock = useHeaderDock();

  const open = useCallback((tab: Tab = 'ask') => {
    setLoaded(true);
    setRequest((current) => ({ tab, n: current.n + 1 }));
    dispatch({ type: 'open' });
  }, []);
  const close = useCallback(() => dispatch({ type: 'close' }), []);

  // Finish the open/close transition on a timer that matches the CSS animation.
  useEffect(() => {
    if (phase !== 'opening' && phase !== 'closing') return;
    const ms = phase === 'opening' ? timing.open : timing.close;
    const timer = window.setTimeout(() => dispatch({ type: 'settled' }), ms);
    return () => window.clearTimeout(timer);
  }, [phase, timing.open, timing.close]);

  // Deep links and the open event.
  useEffect(() => {
    const fromHash = () => {
      const tab = guideTabFromHash(window.location.hash);
      if (tab) open(tab);
    };
    const fromEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: Tab }>).detail;
      open(detail?.tab === 'report' ? 'report' : 'ask');
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.addEventListener(OPEN_EVENT, fromEvent);
    return () => {
      window.removeEventListener('hashchange', fromHash);
      window.removeEventListener(OPEN_EVENT, fromEvent);
    };
  }, [open]);

  // Pause the launcher's own CSS motion (the answering ripple) while the tab is in the
  // background. The orb pauses itself (FounderOrb watches page visibility).
  useEffect(() => {
    const root = document.documentElement;
    const update = () => root.toggleAttribute('data-tab-hidden', document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  // Error: tint toward --danger for 300ms (150ms under reduced motion), then back.
  const onError = useCallback(() => setError(true), []);
  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(false), timing.errorFlash);
    return () => window.clearTimeout(timer);
  }, [error, timing.errorFlash]);

  const expanded = panelExpanded(phase);
  const state = orbVisual({ ...IDLE_SIGNALS, ...activity, hovered, error });
  const warm = () => {
    setHovered(true);
    // Start fetching the Guide before the click lands.
    void loadGuide();
  };

  const launcher = (
    <button
      ref={launcherRef}
      type="button"
      data-state={state}
      data-placement={dock ? 'dock' : 'float'}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-label="Ask Renor: questions and problem reports"
      onClick={() => (expanded ? close() : open('ask'))}
      onPointerEnter={warm}
      onPointerLeave={() => setHovered(false)}
      onFocus={warm}
      onBlur={() => setHovered(false)}
      className="ol-launcher"
    >
      {dock ? (
        <span className="ol-ask" aria-hidden="true">
          <MessageCircle className="size-4" strokeWidth={2} />
          {DOCK_LABEL}
        </span>
      ) : (
        <FounderOrb state={LAUNCHER_ORB_STATE[state]} detail="status" className="ol-orb" />
      )}
      <span className="ol-ripple" aria-hidden="true" />
      <span className="ol-tint" aria-hidden="true" />
      <span className="ol-tip" aria-hidden="true">
        Ask Renor
      </span>
    </button>
  );

  return (
    <>
      {/* Phones: the same launcher, moved into the header's dock, clear of the page's text. */}
      {dock ? createPortal(launcher, dock) : launcher}
      {loaded ? (
        <GuidePanel
          phase={phase}
          request={request}
          onClose={close}
          onActivity={setActivity}
          onError={onError}
          returnFocusRef={launcherRef}
          mounted={panelMounted(phase)}
        />
      ) : null}
    </>
  );
}
