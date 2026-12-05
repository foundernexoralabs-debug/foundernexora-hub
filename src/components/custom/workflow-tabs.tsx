// @polsia:user-owned — the tab switcher behind the workflow showcase (workspace.tsx).
// The panels are rendered on the server and passed in as children, so every panel's words are in
// the HTML; this component only decides which one is shown. WAI-ARIA tabs: arrow keys, Home and
// End move between tabs; with `deepLinks`, /renor#build-app (or an older anchor such as #code-ai)
// opens that tab on arrival and when the hash changes.
'use client';

import {
  Children,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import type { CapabilityStatus } from '@/lib/business/capabilities';
import { STATUS } from '@/lib/business/ecosystem';

export interface WorkflowTab {
  id: string;
  aliases: readonly string[];
  label: string;
  status: CapabilityStatus;
}

/** The tab a hash lands on, matching the tab's own id or one of its older anchors. */
export function tabIndexForHash(tabs: readonly WorkflowTab[], hash: string): number | null {
  const id = hash.replace(/^#/, '').trim().toLowerCase();
  if (!id) return null;
  const index = tabs.findIndex((tab) => tab.id === id || tab.aliases.includes(id));
  return index === -1 ? null : index;
}

export function WorkflowTabs({
  tabs,
  children,
  deepLinks = false,
}: {
  tabs: readonly WorkflowTab[];
  children: ReactNode;
  deepLinks?: boolean;
}) {
  const panels = Children.toArray(children);
  const [active, setActive] = useState(0);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!deepLinks) return;
    const open = () => {
      const index = tabIndexForHash(tabs, window.location.hash);
      if (index === null) return;
      setActive(index);
      rootRef.current?.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, [deepLinks, tabs]);

  // Keep the selected tab visible in the scrolling tab bar on narrow screens, without moving
  // the page itself.
  useEffect(() => {
    const list = listRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab) return;
    const left = tab.offsetLeft; // the tab list is positioned, so this is relative to it
    if (left < list.scrollLeft || left + tab.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, left - 16) });
    }
  }, [active]);

  const select = (index: number, focus = false) => {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, () => void> = {
      ArrowRight: () => select(active + 1, true),
      ArrowLeft: () => select(active - 1, true),
      Home: () => select(0, true),
      End: () => select(tabs.length - 1, true),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    move();
  };

  return (
    <div ref={rootRef} className="scroll-mt-24">
      {/* Anchors for older deep links land here too. */}
      {deepLinks
        ? tabs.flatMap((tab) =>
            [tab.id, ...tab.aliases].map((anchor) => (
              <span key={anchor} id={anchor} aria-hidden="true" className="block scroll-mt-24" />
            )),
          )
        : null}
      <div ref={listRef} role="tablist" aria-label="What Renor does" className="ws-tablist">
        {tabs.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={onKeyDown}
              className="ws-tab"
            >
              <span aria-hidden="true" className="ws-tab-dot" data-status={tab.status} />
              {tab.label}
              <span className="sr-only">, {STATUS[tab.status].label}</span>
            </button>
          );
        })}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={index !== active}
          className="ws-panel mt-10 sm:mt-12"
        >
          {panels[index]}
        </div>
      ))}
    </div>
  );
}
