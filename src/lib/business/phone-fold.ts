// @polsia:user-owned — the rules for folds on phones (src/components/custom/phone-fold.tsx).
//
// Below 640px a long page folds its rooms and secondary groups to one row each; from 640px up
// nothing folds. On /renor/capabilities the first room starts open and the rest start folded, so
// a phone shows every room's name, count and status tally within a few screens. A link to
// <page>#<id> opens the fold with that id. tests/unit/phone-fold.test.tsx proves the rules and the
// rendered toggle.
import type { CapabilityStatus } from '@/lib/business/capabilities';

/** Folds only below this width (Tailwind's `sm`); the CSS uses the matching `max-sm:` variant. */
export const PHONE_FOLD_BELOW = 640;

/** Rooms on /renor/capabilities that start open on a phone: the first one. */
export const ROOMS_OPEN_AT_START = 1;

export function roomStartsOpen(index: number): boolean {
  return index < ROOMS_OPEN_AT_START;
}

/** The element a fold's toggle controls. */
export function foldPanelId(id: string): string {
  return `${id}-panel`;
}

/** True when the page's hash names this fold (#code opens Code AI), ignoring case. */
export function foldOpensForHash(id: string, hash: string): boolean {
  const raw = hash.replace(/^#/, '');
  let name = raw;
  try {
    name = decodeURIComponent(raw);
  } catch {
    // A malformed escape is simply not a fold's name.
  }
  return name !== '' && name.toLowerCase() === id.toLowerCase();
}

/** "2 live · 8 preview": each status that occurs, in the given order (most available first). */
export function statusTally(
  statuses: readonly CapabilityStatus[],
  order: readonly CapabilityStatus[],
): { status: CapabilityStatus; count: number }[] {
  return order.flatMap((status) => {
    const count = statuses.filter((value) => value === status).length;
    return count > 0 ? [{ status, count }] : [];
  });
}
