// @polsia:user-owned — "What you pay for, and to whom": one comparison, used on /renor/plans and
// /renor/billing, generated from WHO_YOU_PAY in src/lib/business/plans.ts.
//
// Three columns where there is room (a container query, so it fits the billing page's reading
// column as well as the plans page), one stacked card per row below that. On a phone each row
// folds to what it is and who you pay (PhoneFold, the first row open), so the comparison stays
// compact. Text sits in divs, not <p>, and the list overrides the legal reading column's list
// styles, so its prose never reaches it.
import { Building2, Check, Gauge, Info, type LucideIcon, Receipt } from 'lucide-react';
import { PhoneFold, PhoneFoldPanel, PhoneFoldToggle } from '@/components/custom/phone-fold';
import { type Payee, WHO_YOU_PAY } from '@/lib/business/plans';
import { cn } from '@/lib/utils';

const PAYEE_STYLE: Record<Payee, { icon: LucideIcon; className: string }> = {
  nobody: {
    icon: Check,
    className:
      'border-emerald-600/35 bg-emerald-50 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-200',
  },
  provider: {
    icon: Building2,
    className: 'border-border bg-background text-foreground',
  },
  'renor-once': {
    icon: Receipt,
    className: 'border-brand-500/45 bg-brand-50 text-link dark:bg-brand-500/10',
  },
  allowance: {
    icon: Gauge,
    className: 'border-border bg-muted text-foreground',
  },
};

const COLUMN_LABEL = 'text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase';

export function WhoYouPay({
  className,
  rowHeading: RowHeading = 'h3',
}: {
  className?: string;
  /** The level of each row's heading: one below the heading the comparison sits under. */
  rowHeading?: 'h3' | 'h4';
}) {
  return (
    <div className={cn('@container', className)}>
      <div className="grid overflow-hidden rounded-2xl border border-border bg-card @2xl:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)_minmax(0,1.5fr)]">
        <div
          aria-hidden="true"
          className="hidden border-b border-border bg-band px-6 py-3.5 @2xl:col-span-3 @2xl:grid @2xl:grid-cols-subgrid @2xl:gap-x-8"
        >
          <span className={COLUMN_LABEL}>What</span>
          <span className={COLUMN_LABEL}>Who you pay</span>
          <span className={COLUMN_LABEL}>How it works</span>
        </div>
        {/* `!` overrides keep the legal reading column's list styles (bullets, indent) off it. */}
        <ul
          aria-label={WHO_YOU_PAY.title}
          className="m-0! grid list-none! p-0! @2xl:col-span-3 @2xl:grid-cols-subgrid"
        >
          {WHO_YOU_PAY.rows.map((row, index) => {
            const payee = PAYEE_STYLE[row.payee];
            const pill = (
              <span
                className={cn(
                  'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-[0.9375rem] font-semibold whitespace-nowrap',
                  payee.className,
                )}
              >
                <payee.icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={2} />
                {row.payeeLabel}
              </span>
            );
            return (
              <li
                key={row.id}
                data-row={row.id}
                data-payee={row.payee}
                className={cn(
                  'm-0! grid gap-3 border-t border-border px-5 py-5 first:border-t-0 @2xl:col-span-3 @2xl:grid-cols-subgrid @2xl:gap-x-8 @2xl:px-6 max-sm:gap-0 max-sm:px-4 max-sm:py-0',
                  row.payee === 'renor-once' && 'bg-brand-500/[0.06]',
                )}
              >
                {/* Phones: the row folds to what it is and who you pay (the first row starts
                    open); its examples and how it works open in place. Larger screens: as ever. */}
                <PhoneFold id={`pay-${row.id}`} initiallyOpen={index === 0}>
                  <div className="min-w-0 max-sm:relative max-sm:py-3.5">
                    <RowHeading className="text-[1.0625rem] leading-snug font-semibold tracking-tight text-foreground">
                      <PhoneFoldToggle
                        label={row.what}
                        detail={
                          <span className="mt-1.5 inline-flex">
                            <span className="sr-only">Who you pay: </span>
                            {pill}
                          </span>
                        }
                      />
                    </RowHeading>
                    <div className="mt-1 text-[0.9375rem] leading-relaxed text-muted-foreground max-sm:hidden">
                      {row.examples}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 @2xl:items-start max-sm:hidden">
                    <span className="text-sm font-medium text-muted-foreground @2xl:sr-only">
                      Who you pay
                    </span>
                    {pill}
                  </div>
                  <PhoneFoldPanel className="sm:contents max-sm:pb-4">
                    <div className="text-[0.9375rem] leading-normal text-muted-foreground sm:hidden">
                      {row.examples}
                    </div>
                    <div className="min-w-0 text-[0.9375rem] leading-relaxed text-pretty text-foreground max-sm:mt-2 max-sm:leading-normal">
                      <span className="sr-only">How it works: </span>
                      {row.detail}
                    </div>
                  </PhoneFoldPanel>
                </PhoneFold>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-4 flex gap-3 rounded-2xl border border-border bg-band p-4 text-[0.9375rem] leading-relaxed text-foreground sm:p-5">
        <Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
        <span>{WHO_YOU_PAY.boundary}</span>
      </div>
    </div>
  );
}
