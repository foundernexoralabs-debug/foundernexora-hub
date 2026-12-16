// @polsia:user-owned — "Open Renor" never dead-ends on a raw error page (15 December 2026: every app
// link led to Vercel's "503 DEPLOYMENT_PAUSED"). Covers the browser-side check
// (src/lib/business/app-reachability.ts) and the guard that uses it on every app link
// (src/components/custom/app-link-guard.tsx).
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLinkGuard } from '../../src/components/custom/app-link-guard';
import {
  createReachabilityChecker,
  isAppUrl,
  PROBE_FRESH_MS,
  type ProbeImage,
  probeApp,
  probeUrl,
} from '../../src/lib/business/app-reachability';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** An image whose load succeeds, fails or never answers, as told. */
function fakeImages(outcome: 'load' | 'error' | 'hang') {
  const made: ProbeImage[] = [];
  const createImage = () => {
    const image = { onload: null, onerror: null, src: '' } as ProbeImage;
    let src = '';
    Object.defineProperty(image, 'src', {
      get: () => src,
      set: (value: string) => {
        src = value;
        queueMicrotask(() => {
          if (outcome === 'load') image.onload?.call(image as never, new Event('load'));
          if (outcome === 'error') image.onerror?.call(image as never, new Event('error'));
        });
      },
    });
    made.push(image);
    return image;
  };
  return { createImage, made };
}

describe('the check', () => {
  it('asks for the app’s own icon, never from a cache', () => {
    expect(probeUrl('https://app.renor.app/', 123)).toBe(
      'https://app.renor.app/favicon.svg?reachability=123',
    );
  });

  it('is up when the icon loads, down when it errors (a paused deployment answers 503)', async () => {
    expect(await probeApp({ createImage: fakeImages('load').createImage })).toBe('up');
    expect(await probeApp({ createImage: fakeImages('error').createImage })).toBe('down');
  });

  it('is down when the app does not answer in time', async () => {
    expect(await probeApp({ createImage: fakeImages('hang').createImage, timeoutMs: 20 })).toBe(
      'down',
    );
  });

  it('shares one answer between a hover and the click that follows', async () => {
    let now = 1_000;
    const images = fakeImages('load');
    const checker = createReachabilityChecker({ createImage: images.createImage, now: () => now });
    expect(checker.known()).toBeNull();
    await Promise.all([checker.check(), checker.check()]);
    await checker.check();
    expect(images.made).toHaveLength(1);
    expect(checker.known()).toBe('up');
    await checker.check({ fresh: true });
    expect(images.made).toHaveLength(2);
    now += PROBE_FRESH_MS + 1;
    expect(checker.known()).toBeNull();
  });

  it('recognises links into the app and nothing else', () => {
    expect(isAppUrl('https://app.renor.app/')).toBe(true);
    expect(isAppUrl('https://app.renor.app/guides/install')).toBe(true);
    expect(isAppUrl('https://renor.app/renor')).toBe(false);
    expect(isAppUrl('https://app.renor.app.example.com/')).toBe(false);
    expect(isAppUrl('/renor')).toBe(false);
  });
});

describe('the guard on every app link', () => {
  let container: HTMLDivElement;
  let root: Root;
  let opened: string[];

  /** Puts the guard and one app link on the page, with the app answering as told. */
  async function mount(outcome: 'load' | 'error', { popupBlocked = false } = {}) {
    const { createImage } = fakeImages(outcome);
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          // biome-ignore lint/correctness/noConstructorReturn: a stand-in for the DOM Image
          return createImage();
        }
      },
    );
    opened = [];
    vi.spyOn(window, 'open').mockImplementation((url) => {
      if (popupBlocked) return null;
      opened.push(String(url));
      return { opener: window } as unknown as Window;
    });
    container = document.createElement('div');
    container.innerHTML =
      '<a id="open" href="https://app.renor.app/" target="_blank" rel="noopener">Open Renor</a>' +
      '<a id="site" href="/renor/capabilities">Capabilities</a>';
    document.body.append(container);
    root = createRoot(document.createElement('div'));
    await act(async () => root.render(<AppLinkGuard />));
  }

  /** Clicks a link; says whether the guard took the click over (jsdom cannot navigate). */
  const click = async (id: string, init: MouseEventInit = {}) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init });
    let takenOver = false;
    // Runs after the guard's own listener: record its decision, then stop jsdom navigating.
    const record = (seen: Event) => {
      takenOver = seen.defaultPrevented;
      seen.preventDefault();
    };
    document.addEventListener('click', record, { once: true });
    await act(async () => {
      document.getElementById(id)?.dispatchEvent(event);
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    return { defaultPrevented: takenOver };
  };

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('opens the app as the link says when it is answering', async () => {
    await mount('load');
    const event = await click('open');
    expect(event.defaultPrevented).toBe(true);
    expect(opened).toEqual(['https://app.renor.app/']);
    expect(document.body.textContent).not.toContain('briefly unavailable');
  });

  it('shows the designed message, a retry and a direct link when the app is down', async () => {
    await mount('error');
    await click('open');
    expect(opened).toEqual([]);
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('data-app-status')).toBe('down');
    expect(dialog?.textContent).toMatch(/Renor is briefly unavailable\./);
    // It says what happened, and promises nothing nobody has agreed to do.
    expect(dialog?.textContent).not.toMatch(/we’re on it|we're on it/i);
    expect(dialog?.textContent).toContain('Try again');
    const direct = dialog?.querySelector('a[data-app-direct]');
    expect(direct?.getAttribute('href')).toBe('https://app.renor.app/');
    expect(dialog?.textContent).not.toMatch(/DEPLOYMENT_PAUSED|503|\bbot\b/i);
  });

  it('when a pop-up blocker stops the new tab, it offers the link, and never says “back”', async () => {
    await mount('load', { popupBlocked: true });
    await click('open');
    const dialog = document.querySelector('[role="dialog"]');
    // The app was answering all along: "Renor is back" would be untrue.
    expect(dialog?.getAttribute('data-app-status')).toBe('ready');
    expect(dialog?.textContent).toMatch(/Renor is ready\./);
    expect(dialog?.textContent).not.toMatch(/\bback\b|again/i);
    const direct = dialog?.querySelector('a[data-app-direct]');
    expect(direct?.getAttribute('href')).toBe('https://app.renor.app/');
    expect(direct?.getAttribute('target')).toBe('_blank');
  });

  it('leaves site links, and new-tab or new-window clicks, to the browser', async () => {
    await mount('error');
    expect((await click('site')).defaultPrevented).toBe(false);
    expect((await click('open', { metaKey: true })).defaultPrevented).toBe(false);
    expect((await click('open', { ctrlKey: true })).defaultPrevented).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});
