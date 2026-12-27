// @polsia:user-owned — is app.renor.app answering? Asked from the visitor's browser, just before an
// "Open Renor" link is followed.
//
// Why: on 15 December 2026 every "Open Renor" link on renor.app led to Vercel's raw
// "503 DEPLOYMENT_PAUSED" page. Now the site checks first and, if the app does not answer, shows a
// designed message with a retry and a direct link (app-link-guard.tsx) instead of a dead end.
//
// How: the browser loads the app's own icon, `/favicon.svg`, with a fresh query string so no cache
// answers for it. A loaded image means the app's deployment is serving; an error (a paused or
// failing deployment answers 503 with an HTML page) or no answer within the time limit means it is
// not. An image is used rather than fetch() because this site's Content-Security-Policy allows
// images from any https origin but connections only to itself, and the check must not need a
// server function of its own (each one costs compute on every click). It is one small request,
// made only when someone is about to open the app.
import { RENOR_WEB_PREVIEW_URL as APP_ORIGIN } from '@/lib/business/renor-links';

export type Reachability = 'up' | 'down';

/** How long the app has to answer before the site says it is unavailable. */
export const PROBE_TIMEOUT_MS = 3500;

/** A result younger than this is reused: hovering then clicking asks once. */
export const PROBE_FRESH_MS = 30_000;

/** The part of HTMLImageElement the probe uses, so tests can pass a stand-in. */
export type ProbeImage = Pick<HTMLImageElement, 'onload' | 'onerror' | 'src'>;

export interface ProbeOptions {
  origin?: string;
  timeoutMs?: number;
  createImage?: () => ProbeImage;
  now?: () => number;
}

/** The URL the probe loads: the app's icon, never from a cache. */
export function probeUrl(origin: string, at: number): string {
  return `${origin.replace(/\/+$/, '')}/favicon.svg?reachability=${at}`;
}

/** One check: resolves 'up' or 'down', never rejects. */
export function probeApp({
  origin = APP_ORIGIN,
  timeoutMs = PROBE_TIMEOUT_MS,
  createImage = () => new Image(),
  now = Date.now,
}: ProbeOptions = {}): Promise<Reachability> {
  return new Promise((resolve) => {
    const image = createImage();
    let settled = false;
    const settle = (result: Reachability) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    };
    const timer = setTimeout(() => settle('down'), timeoutMs);
    image.onload = () => settle('up');
    image.onerror = () => settle('down');
    image.src = probeUrl(origin, now());
  });
}

/** Is this URL one of the app's own pages (the links the guard checks)? */
export function isAppUrl(href: string, origin: string = APP_ORIGIN): boolean {
  try {
    return new URL(href).origin === new URL(origin).origin;
  } catch {
    return false;
  }
}

/**
 * A checker that shares one answer between quick successive asks: a hover starts the check, the
 * click that follows reuses it. `check({ fresh: true })` always asks again (the Retry button).
 */
export function createReachabilityChecker(options: ProbeOptions = {}) {
  const now = options.now ?? Date.now;
  let last: { result: Reachability; at: number } | null = null;
  let pending: Promise<Reachability> | null = null;

  function check({ fresh = false }: { fresh?: boolean } = {}): Promise<Reachability> {
    if (!fresh && last && now() - last.at < PROBE_FRESH_MS) return Promise.resolve(last.result);
    if (pending) return pending;
    pending = probeApp(options).then((result) => {
      last = { result, at: now() };
      pending = null;
      return result;
    });
    return pending;
  }

  /** The last answer, if it is still fresh; otherwise null. */
  function known(): Reachability | null {
    return last && now() - last.at < PROBE_FRESH_MS ? last.result : null;
  }

  return { check, known };
}
