// @polsia:user-owned — the phone layout (review pack, 6 December 2026):
//   1. the phone menu fits: its links scroll on their own and "Open Renor" is pinned below them,
//      above the home-indicator safe area, so it is never cut off;
//   2. the Ask Renor orb never covers text on a phone: below 640px it docks in the header;
//   3. long phone pages fold: capability rooms (first open), the plan comparison rows and the
//      limit rules, while larger screens show everything as before.
// Rendered in jsdom (real clicks and hash changes) and from the server markup.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DOCK_LABEL,
  DOCK_QUERY,
  DOCK_SELECTOR,
  LAUNCHER_DOCK,
  launcherPlacement,
} from '../../src/lib/business/orb-launcher';
import {
  foldOpensForHash,
  foldPanelId,
  PHONE_FOLD_BELOW,
  roomStartsOpen,
  statusTally,
} from '../../src/lib/business/phone-fold';
import { renderPageModule, stubLiveApp } from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/renor' }));
vi.mock('next/dynamic', () => ({ default: () => () => null }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

/** Every class on an element, as a set. */
const classes = (element: Element | null | undefined) =>
  new Set((element?.getAttribute('class') ?? '').split(/\s+/).filter(Boolean));

let container: HTMLDivElement;
let reactRoot: Root;
let narrow = true;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  narrow = true;
  window.matchMedia = ((query: string) => ({
    matches: query === DOCK_QUERY ? narrow : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  window.history.replaceState(null, '', '/renor');
  container = document.createElement('div');
  document.body.append(container);
  reactRoot = createRoot(container);
});

afterEach(() => {
  act(() => reactRoot.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function renderShell() {
  const { SiteNav } = await import('../../src/components/custom/site-nav');
  const { OrbLauncher } = await import('../../src/components/custom/orb-launcher');
  await act(async () => {
    reactRoot.render(
      createElement('div', null, [
        createElement(SiteNav, { key: 'nav' }),
        createElement(OrbLauncher, { key: 'orb' }),
      ]),
    );
  });
}

describe('phone menu', () => {
  it('scrolls its links on their own and pins Open Renor below them, inside the safe area', async () => {
    await renderShell();
    const trigger = [...container.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Open menu',
    );
    expect(trigger).toBeDefined();
    await act(async () => trigger?.click());

    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    // The drawer is the dynamic viewport's height, so browser bars never hide its foot.
    expect(classes(dialog).has('h-dvh')).toBe(true);

    const nav = dialog?.querySelector('nav[aria-label="Mobile"]');
    const links = nav?.querySelector('[data-menu-links]');
    const foot = nav?.querySelector('[data-menu-foot]');
    expect(links).not.toBeNull();
    expect(foot).not.toBeNull();
    // Only the links scroll; the foot never shrinks and is not inside the scroller.
    for (const name of ['overflow-y-auto', 'min-h-0', 'flex-1']) {
      expect(classes(links).has(name), name).toBe(true);
    }
    expect(links?.contains(foot ?? null)).toBe(false);
    expect(classes(foot).has('shrink-0')).toBe(true);
    expect(classes(foot).has('pb-[max(1.5rem,env(safe-area-inset-bottom))]')).toBe(true);

    // The app button lives in the pinned foot and is the last thing in the menu.
    const app = foot?.querySelector('a');
    expect(app?.textContent).toContain('Open Renor');
    expect(app?.getAttribute('href')).toMatch(/^https:\/\/app\.renor\.app/);
    expect(app?.getAttribute('target')).toBe('_blank');
    expect(links?.textContent).not.toContain('Open Renor');
    // Every other menu link is still in the scrolling list.
    for (const label of ['Renor AI', 'Capabilities', 'Plans', 'Contact']) {
      expect(links?.textContent, label).toContain(label);
    }
  });
});

describe('Ask Renor on a phone', () => {
  it('docks the launcher in the header below 640px, never floating over the page', async () => {
    narrow = true;
    await renderShell();
    const dock = container.querySelector(`header ${DOCK_SELECTOR}`);
    expect(dock).not.toBeNull();
    const launcher = container.querySelector('.ol-launcher');
    expect(launcher?.getAttribute('data-placement')).toBe('dock');
    expect(dock?.contains(launcher ?? null)).toBe(true);
    // One launcher only, with its name and dialog semantics intact.
    expect(container.querySelectorAll('.ol-launcher')).toHaveLength(1);
    expect(launcher?.getAttribute('aria-label')).toBe('Ask Renor: questions and problem reports');
    expect(launcher?.getAttribute('aria-haspopup')).toBe('dialog');
    // Docked, it is a labelled pill, not a second orb beside the header's mark (the audit of
    // 19 December 2026 found two identical orbs side by side in the phone header).
    expect(launcher?.querySelector('.ol-ask')?.textContent).toBe(DOCK_LABEL);
    expect(launcher?.querySelector('.fl-orb, .ol-orb, canvas')).toBeNull();
  });

  it('floats bottom-right from 640px up, as before', async () => {
    narrow = false;
    await renderShell();
    const launcher = container.querySelector('.ol-launcher');
    expect(launcher?.getAttribute('data-placement')).toBe('float');
    expect(launcher?.closest('header')).toBeNull();
  });

  it('keeps the rule, the query and the CSS in step', () => {
    expect(launcherPlacement(true, true)).toBe('dock');
    expect(launcherPlacement(true, false)).toBe('float');
    expect(launcherPlacement(false, true)).toBe('float');
    expect(LAUNCHER_DOCK.below).toBe(PHONE_FOLD_BELOW);
    expect(LAUNCHER_DOCK.target).toBeGreaterThanOrEqual(44);
    expect(DOCK_QUERY).toBe('(max-width: 639.98px)');
    const css = read('src/components/custom/orb-launcher.css');
    // The floating launcher is hidden on phones from the first paint.
    expect(css).toMatch(
      /@media \(max-width: 639\.98px\) \{\s*\.ol-launcher\[data-placement="float"\] \{\s*display: none;/,
    );
    expect(css).toMatch(/\.ol-launcher\[data-placement="dock"\] \{[^}]*position: relative;/);
    // Docked, the target is at least 44 by 44px: the pill's width by the header button height.
    expect(LAUNCHER_DOCK.width).toBeGreaterThanOrEqual(44);
    expect(css).toMatch(
      new RegExp(
        `\\.ol-launcher\\[data-placement="dock"\\] \\{[^}]*width: ${LAUNCHER_DOCK.width}px;[^}]*height: ${LAUNCHER_DOCK.target}px;`,
      ),
    );
    // The header holds the dock's space (w-18 is 72px, h-11 is 44px) from the first paint, on
    // phones only, so the pill arriving moves nothing.
    expect(LAUNCHER_DOCK.width).toBe(18 * 4);
    expect(read('src/components/custom/site-nav.tsx')).toMatch(
      /data-orb-dock className="[^"]*h-11 w-18[^"]*sm:hidden/,
    );
  });
});

describe('folds on phones', () => {
  it('opens the first capability room only, and the room a link names', () => {
    expect([0, 1, 2].map(roomStartsOpen)).toEqual([true, false, false]);
    expect(foldOpensForHash('code', '#code')).toBe(true);
    expect(foldOpensForHash('code', '#CODE')).toBe(true);
    expect(foldOpensForHash('code', '#code-ai')).toBe(false);
    expect(foldOpensForHash('code', '')).toBe(false);
    expect(foldOpensForHash('code', '#%E0')).toBe(false);
    expect(foldPanelId('voice')).toBe('voice-panel');
    expect(statusTally(['preview', 'live', 'preview'], ['live', 'preview', 'planned'])).toEqual([
      { status: 'live', count: 1 },
      { status: 'preview', count: 2 },
    ]);
  });

  it('toggles with a real button, and opens from a #room link', async () => {
    const { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } = await import(
      '../../src/components/custom/phone-fold'
    );
    await act(async () => {
      reactRoot.render(
        <PhoneFold id="voice">
          <h2>
            <PhoneFoldToggle label="Voice" />
          </h2>
          <PhoneFoldPanel>Read aloud</PhoneFoldPanel>
        </PhoneFold>,
      );
    });
    const button = container.querySelector('button');
    const panel = container.querySelector('#voice-panel');
    expect(button?.getAttribute('aria-controls')).toBe('voice-panel');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(classes(panel).has('max-sm:hidden')).toBe(true);
    // The toggle is for phones only; larger screens show the plain label.
    expect(classes(button).has('sm:hidden')).toBe(true);

    await act(async () => button?.click());
    expect(button?.getAttribute('aria-expanded')).toBe('true');
    expect(classes(panel).has('max-sm:hidden')).toBe(false);

    await act(async () => button?.click());
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    await act(async () => {
      window.location.hash = '#voice';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(button?.getAttribute('aria-expanded')).toBe('true');
  });

  it('folds every room on /renor/capabilities but the first, losing nothing', async () => {
    const { default: CapabilitiesPage } = await import(
      '../../src/app/(custom)/renor/capabilities/page'
    );
    const { CAPABILITY_AREAS, CAPABILITIES, CAPABILITY_STATUS } = await import(
      '../../src/lib/business/capabilities'
    );
    stubLiveApp();
    container.innerHTML = await renderPageModule({ default: CapabilitiesPage });
    CAPABILITY_AREAS.forEach((area, index) => {
      const section = container.querySelector(`section#${area.id}`);
      const toggle = section?.querySelector(`h2#${area.id}-title button`);
      const panel = section?.querySelector(`#${area.id}-panel`);
      expect(toggle?.getAttribute('aria-controls'), area.id).toBe(`${area.id}-panel`);
      expect(toggle?.getAttribute('aria-expanded'), area.id).toBe(index === 0 ? 'true' : 'false');
      expect(classes(panel).has('max-sm:hidden'), area.id).toBe(index !== 0);
      // The folded row still says how many capabilities the room has.
      expect(toggle?.textContent, area.id).toMatch(/\d+ capabilit(y|ies)/);
    });
    // Every capability and its registry status is still on the page, inside its room's fold.
    for (const capability of CAPABILITIES) {
      const panel = container.querySelector(`#${capability.area}-panel`);
      expect(panel?.textContent, capability.id).toContain(capability.name);
      expect(panel?.textContent, capability.id).toContain(capability.text);
    }
    const badges = [...container.querySelectorAll('[id$="-panel"] .status-badge')];
    expect(badges).toHaveLength(CAPABILITIES.length);
    for (const badge of badges) {
      expect(Object.values(CAPABILITY_STATUS).map((s) => s.label)).toContain(badge.textContent);
    }
    // On a phone the folded rows are the index, so the separate index is hidden there.
    expect(
      classes(container.querySelector('nav[aria-labelledby="index-title"]')).has('max-sm:hidden'),
    ).toBe(true);
  });

  it('compares Pro, Plus and Max in one table on a phone, from the plan data', async () => {
    const { default: PlansPage } = await import('../../src/app/(custom)/renor/plans/page');
    const { LIFETIME_DOES_NOT_PAY_FOR, PLAN_PRINCIPLES, PLANS, sharedEarlyListNote, WHO_YOU_PAY } =
      await import('../../src/lib/business/plans');
    const { WHY_LIFETIME } = await import('../../src/lib/business/why-lifetime');
    container.innerHTML = renderToStaticMarkup(createElement(PlansPage));
    const compact = container.querySelector('[data-plans-compact]');
    expect(classes(compact).has('sm:hidden')).toBe(true);
    const paused = PLANS.filter((plan) => plan.state !== 'open');
    const heads = [...(compact?.querySelectorAll('thead th[scope="col"]') ?? [])].map(
      (th) => th.textContent,
    );
    expect(heads).toEqual(paused.map((plan) => plan.name));
    const row = (id: string) =>
      [...(compact?.querySelectorAll(`tr[data-allowance="${id}"] td`) ?? [])].map((td) =>
        td.textContent?.replace(/,/g, ''),
      );
    expect(row('credits')).toEqual(paused.map((plan) => String(plan.allowances.creditsPerWeek)));
    expect(row('projects')).toEqual(paused.map((plan) => String(plan.allowances.activeProjects)));
    expect(row('jobs')).toEqual(paused.map((plan) => String(plan.allowances.concurrentJobs)));
    for (const plan of paused) {
      const item = compact?.querySelector(`[data-plan-compact="${plan.id}"]`);
      expect(item?.textContent, plan.id).toContain(plan.price.label);
      expect(item?.textContent, plan.id).toContain(plan.allowances.models);
      expect(item?.textContent, plan.id).toContain('Paused');
      expect(item?.querySelector('a')?.getAttribute('href'), plan.id).toBe(plan.action.href);
      // The early-list note, said once for all three, is each plan's own note but for its name.
      expect(plan.action.note.replaceAll(plan.name, 'that plan'), plan.id).toBe(
        sharedEarlyListNote(paused),
      );
    }
    expect(compact?.textContent).toContain(sharedEarlyListNote(paused));
    expect(sharedEarlyListNote(paused)).toMatch(/No payment is taken\.$/);
    // Larger screens keep the three full cards.
    const cards = container.querySelector('#plan-pro')?.closest('.grid');
    expect(classes(cards).has('max-sm:hidden')).toBe(true);

    // Each "who you pay" row folds to what it is and who is paid, the first row open.
    WHO_YOU_PAY.rows.forEach((entry, index) => {
      const li = container.querySelector(`#who-you-pay li[data-row="${entry.id}"]`);
      const toggle = li?.querySelector('button[aria-controls]');
      expect(toggle?.textContent, entry.id).toContain(entry.what);
      expect(toggle?.textContent, entry.id).toContain(entry.payeeLabel);
      expect(toggle?.getAttribute('aria-expanded'), entry.id).toBe(index === 0 ? 'true' : 'false');
      const panel = li?.querySelector(`#${toggle?.getAttribute('aria-controls')}`);
      expect(panel?.textContent, entry.id).toContain(entry.detail);
    });
    // Each limit rule folds to its title, the first open; every rule's text is still there.
    PLAN_PRINCIPLES.forEach((principle, index) => {
      const toggle = container.querySelector(
        `button[aria-controls="limit-rule-${index + 1}-panel"]`,
      );
      expect(toggle?.textContent, principle.title).toContain(principle.title);
      expect(toggle?.getAttribute('aria-expanded')).toBe(index === 0 ? 'true' : 'false');
      expect(container.querySelector(`#limit-rule-${index + 1}-panel`)?.textContent).toContain(
        principle.text,
      );
    });
    // Why Lifetime stays fully open (it has no buttons at all); on a phone its "Not included"
    // lines show once, in the Lifetime card, because they are the very same lines.
    expect(WHY_LIFETIME.notIncluded.lines).toBe(LIFETIME_DOES_NOT_PAY_FOR.lines);
    const notIncluded = container.querySelector('[data-lifetime-not-included]');
    expect(classes(notIncluded).has('max-sm:hidden')).toBe(true);
    const cardExcludes = container.querySelector('[data-lifetime-excludes]');
    for (const line of LIFETIME_DOES_NOT_PAY_FOR.lines) {
      expect(cardExcludes?.textContent).toContain(line);
    }
  });
});
