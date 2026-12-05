// @polsia:user-owned — a native <details> disclosure for compact phone layouts: secondary detail
// (a workflow's capability statuses, the Direction list, footer link groups) folds behind one
// row on a phone, while larger screens keep showing it open in its own layout. No client code:
// the browser handles the toggle, keyboard access and the expanded state for screen readers.
// Styles: `.disclosure` in src/app/custom-style.css.
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Disclosure({
  summary,
  children,
  className,
  summaryClassName,
}: {
  /** The always-visible row; the whole row opens and closes the content. */
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  summaryClassName?: string;
}) {
  return (
    <details className={cn('disclosure', className)}>
      <summary className={summaryClassName}>
        <span className="min-w-0 flex-1">{summary}</span>
        <ChevronDown aria-hidden="true" className="disclosure-chevron size-4" />
      </summary>
      {children}
    </details>
  );
}
