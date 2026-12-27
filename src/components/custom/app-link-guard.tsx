// @polsia:user-owned — every link into the Renor app (https://app.renor.app/…) checks, before it is
// followed, that the app is answering. If it is not, the visitor gets a calm, designed message with
// a retry and a direct link, never Vercel's raw error page (15 December 2026: all seven "Open
// Renor" links led to "503 DEPLOYMENT_PAUSED").
//
// One listener on the document covers every app link on every page, present and future, so no
// page has to opt in. The check itself is app-reachability.ts (the app's icon, loaded by the
// browser). Hovering or focusing a link starts it, so by the click the answer is usually known and
// the link simply opens. Modified clicks (new tab, new window, download) are left to the browser.
'use client';

import { ArrowUpRight, LoaderCircle, RotateCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { createReachabilityChecker, isAppUrl } from '@/lib/business/app-reachability';

/** Links marked with this attribute open without a check (the dialog's own direct link). */
export const DIRECT_ATTRIBUTE = 'data-app-direct';

/** While the dialog is open and the app is down, look again this often. */
const RECHECK_MS = 20_000;

/** Show the "connecting" state only if the check takes longer than this. */
const SLOW_CHECK_MS = 450;

/**
 * checking  the check is taking a moment;
 * down      the app did not answer;
 * back      it was down while this was open, and now answers;
 * ready     it answered, but the browser's pop-up blocker stopped the new tab (common on phones,
 *           where opening a tab after a check no longer counts as the tap): offer the link. Never
 *           "back", because it was never away (review, 16 December 2026).
 */
type Phase = 'checking' | 'down' | 'back' | 'ready';

interface Pending {
  href: string;
  newTab: boolean;
}

/** The app link an event came from, if it should be checked. */
function appLinkFrom(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null;
  const anchor = target.closest('a[href]');
  if (!(anchor instanceof HTMLAnchorElement)) return null;
  if (anchor.hasAttribute(DIRECT_ATTRIBUTE) || anchor.hasAttribute('download')) return null;
  return isAppUrl(anchor.href) ? anchor : null;
}

/** Follows the link the way it would have been followed. False when a pop-up blocker stopped it. */
function follow({ href, newTab }: Pending): boolean {
  if (!newTab) {
    window.location.assign(href);
    return true;
  }
  const opened = window.open(href, '_blank');
  if (!opened) return false;
  opened.opener = null;
  return true;
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });

export function AppLinkGuard() {
  const checker = useMemo(() => createReachabilityChecker(), []);
  const [pending, setPending] = useState<Pending | null>(null);
  const [phase, setPhase] = useState<Phase>('checking');
  const [open, setOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);
  const attempt = useRef(0);

  /** Checks, then opens the link or explains why not. `fresh` skips a remembered answer. */
  const checkAndFollow = useCallback(
    async (target: Pending, { fresh = false }: { fresh?: boolean } = {}) => {
      const id = ++attempt.current;
      const slow = window.setTimeout(() => {
        if (attempt.current !== id) return;
        setPhase('checking');
        setOpen(true);
      }, SLOW_CHECK_MS);
      const result = await checker.check({ fresh });
      window.clearTimeout(slow);
      if (attempt.current !== id) return;
      setCheckedAt(Date.now());
      if (result === 'up') {
        if (follow(target)) setOpen(false);
        else {
          setPhase((previous) => (previous === 'down' ? 'back' : 'ready'));
          setOpen(true);
        }
        return;
      }
      setPhase('down');
      setOpen(true);
    },
    [checker],
  );

  useEffect(() => {
    const warm = (event: Event) => {
      if (appLinkFrom(event.target)) void checker.check();
    };
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = appLinkFrom(event.target);
      if (!anchor) return;
      // Known to be up: let the browser follow the link exactly as written.
      if (checker.known() === 'up') return;
      event.preventDefault();
      const target = { href: anchor.href, newTab: anchor.target === '_blank' };
      setPending(target);
      void checkAndFollow(target);
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('focusin', warm);
    document.addEventListener('touchstart', warm, { passive: true });
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('pointerover', warm);
      document.removeEventListener('focusin', warm);
      document.removeEventListener('touchstart', warm);
      document.removeEventListener('click', onClick);
    };
  }, [checker, checkAndFollow]);

  // While the message is showing, look again now and then; say so when the app is back.
  useEffect(() => {
    if (!open || phase !== 'down') return;
    const timer = window.setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      const result = await checker.check({ fresh: true });
      setCheckedAt(Date.now());
      if (result === 'up') setPhase('back');
    }, RECHECK_MS);
    return () => window.clearInterval(timer);
  }, [open, phase, checker]);

  const retry = async () => {
    if (!pending) return;
    setRetrying(true);
    await checkAndFollow(pending, { fresh: true });
    setRetrying(false);
  };

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) attempt.current += 1; // a late answer must not reopen what the visitor closed
  };

  const href = pending?.href ?? '';
  const host = href ? new URL(href).host : 'app.renor.app';

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        data-app-status={phase}
        className="max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-3xl border-border p-0 sm:max-w-md"
      >
        <div className="app-status-panel px-6 pt-7 pb-6 sm:px-7">
          <span aria-hidden="true" className="app-status-orb" data-phase={phase}>
            {phase === 'checking' ? <LoaderCircle className="size-5 animate-spin" /> : null}
          </span>
          <DialogHeader className="mt-5 space-y-2 text-left">
            <DialogTitle className="font-display text-[1.375rem] leading-tight font-semibold tracking-tight">
              {phase === 'checking'
                ? 'Connecting to Renor…'
                : phase === 'down'
                  ? 'Renor is briefly unavailable.'
                  : phase === 'ready'
                    ? 'Renor is ready.'
                    : 'Renor is back.'}
            </DialogTitle>
            <DialogDescription className="type-copy text-pretty text-muted-foreground">
              {phase === 'checking'
                ? `Checking that ${host} is answering before it opens.`
                : phase === 'down'
                  ? `${host} did not answer just now, so we stopped here instead of sending you to an error page. Try again in a moment, or open it directly.`
                  : phase === 'ready'
                    ? `${host} is answering. Your browser held the new tab, so open it from here.`
                    : `${host} is answering again. Open it to carry on where you left off.`}
            </DialogDescription>
          </DialogHeader>
          <p aria-live="polite" className="mt-4 min-h-5 type-meta text-muted-foreground">
            {phase === 'down' && checkedAt ? (
              <>
                Last checked at{' '}
                <time dateTime={new Date(checkedAt).toISOString()}>
                  {timeFormat.format(checkedAt)}
                </time>
                . We look again every 20 seconds while this is open.
              </>
            ) : null}
          </p>
        </div>
        {phase === 'checking' ? null : (
          <DialogFooter className="flex-col-reverse gap-2.5 border-t border-border bg-muted/40 px-6 py-4 sm:flex-row sm:justify-end sm:space-x-0 sm:px-7">
            {phase === 'down' ? (
              <>
                <Button asChild variant="outline" size="lg" className="rounded-full px-5">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...{ [DIRECT_ATTRIBUTE]: '' }}
                  >
                    Open anyway <ArrowUpRight aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
                <Button
                  variant="brand"
                  size="lg"
                  className="rounded-full px-5"
                  onClick={retry}
                  disabled={retrying}
                  autoFocus
                >
                  {retrying ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <RotateCw aria-hidden="true" />
                  )}
                  {retrying ? 'Checking…' : 'Try again'}
                </Button>
              </>
            ) : (
              <Button asChild variant="brand" size="lg" className="rounded-full px-5">
                <a
                  href={href}
                  target={pending?.newTab ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  onClick={() => close(false)}
                  {...{ [DIRECT_ATTRIBUTE]: '' }}
                >
                  Open Renor <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
