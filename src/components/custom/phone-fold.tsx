'use client';
// @polsia:user-owned — a fold for phones only: below 640px a block shrinks to its heading row and
// opens in place; from 640px up it is always open and the toggle is hidden, so larger screens
// look exactly as they did. Used for the rooms on /renor/capabilities and for the secondary
// groups on /renor/plans, so long phone pages stay short to scroll without losing anything.
//
// Three parts share one open state: <PhoneFold> holds it, <PhoneFoldToggle> sits inside the
// block's heading (a real button with aria-expanded, whose target stretches over the heading row,
// which must be `relative`), and <PhoneFoldPanel> wraps what folds. The server renders the same
// starting state, so nothing jumps on load, and a link to #<id> opens the fold it names.
// The rules live in src/lib/business/phone-fold.ts.
import { ChevronDown } from 'lucide-react';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { foldOpensForHash, foldPanelId } from '@/lib/business/phone-fold';
import { cn } from '@/lib/utils';

interface FoldState {
  id: string;
  open: boolean;
  toggle: () => void;
}

const FoldContext = createContext<FoldState | null>(null);

function useFold(): FoldState {
  const fold = useContext(FoldContext);
  if (!fold) throw new Error('PhoneFoldToggle and PhoneFoldPanel belong inside a PhoneFold');
  return fold;
}

/** Holds one fold's open state: its starting state, then any #id link that names it. */
export function PhoneFold({
  id,
  initiallyOpen = false,
  children,
}: {
  /** The fold's own id; `#id` in the address opens it. Usually the id of the section it is in. */
  id: string;
  initiallyOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  useEffect(() => {
    const fromHash = () => {
      if (foldOpensForHash(id, window.location.hash)) setOpen(true);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [id]);
  return (
    <FoldContext.Provider value={{ id, open, toggle: () => setOpen((value) => !value) }}>
      {children}
    </FoldContext.Provider>
  );
}

/**
 * The heading's text. On a phone it is a button (label, an optional second line, a chevron)
 * whose target covers the whole heading row; from 640px the plain label shows instead.
 */
export function PhoneFoldToggle({ label, detail }: { label: ReactNode; detail?: ReactNode }) {
  const { id, open, toggle } = useFold();
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={foldPanelId(id)}
        onClick={toggle}
        className="flex w-full items-center gap-3 text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring sm:hidden"
      >
        <span className="min-w-0 flex-1">
          <span className="block">{label}</span>
          {detail ? (
            <span className="mt-1 block font-body text-sm font-normal tracking-normal text-muted-foreground">
              {detail}
            </span>
          ) : null}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-5 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-200',
            open && 'rotate-180',
          )}
        />
      </button>
      <span className="max-sm:hidden">{label}</span>
    </>
  );
}

/** What folds on a phone. Always shown from 640px up. */
export function PhoneFoldPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { id, open } = useFold();
  return (
    <div
      id={foldPanelId(id)}
      data-open={open ? 'true' : 'false'}
      className={cn('phone-fold-panel', !open && 'max-sm:hidden', className)}
    >
      {children}
    </div>
  );
}
