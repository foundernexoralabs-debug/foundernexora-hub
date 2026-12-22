// @polsia:user-owned — whether the Renor Labs shop on Plug&Pay is open, in ONE switch.
//
// Why: on 19 December 2026 an audit found that renor.app said "opening soon" (true) while linking
// visitors into the Plug&Pay shop, whose sales page had three "Get it for £29" buttons that all led
// to a 404 because both checkouts are inactive. A link into a shop that cannot take an order is a
// dead end, so while the shop is closed the site links nowhere inside it.
//
// ─── THE SWITCH ──────────────────────────────────────────────────────────────────────────────
// `STORE_OPEN` is `false` while the Plug&Pay checkouts are inactive. Setting it to `true` turns on,
// together:
//   - every link to the Renor Labs shop (top bar, footer, the Guide card, /renor, /plugins,
//     /contact, the launch kit) and each product's sales-page link;
//   - "On sale" and the Buy now button on every product that opens with the store (plugins.ts);
//   - the Plugin Store's own wording (STORE_COPY below).
// With it `false`, none of those render and every product reads "Opening soon" with Notify me.
//
// Before setting it to `true`, confirm in Plug&Pay (docs/store-opening.md has the full list):
//   1. each product's checkout is active and its /checkout/... address answers 200;
//   2. a test-mode order delivers the files;
//   3. the shop's refund and digital-download terms page is published and linked;
//   4. the sample "Payment received" pages are no longer public.
// A product that should stay closed while the shop opens takes `...saleState(false)` in
// plugins.ts. tests/unit/store.test.tsx proves both states and, once the switch is on, names
// every sentence elsewhere on the site that still says nothing can be bought.

import { shopOwnerLine } from '@/lib/brand';

/** THE switch. `true` only when the Plug&Pay shop can really take an order. */
export const STORE_OPEN: boolean = false;

/** When the shop's state was last checked against Plug&Pay itself. */
export const STORE_CHECKED = { iso: '2026-12-19', label: '19 December 2026' } as const;

/**
 * The shop home on Plug&Pay. Its /home page, because the bare domain returns 404 (checked
 * 22 October 2026 and again 19 December 2026). This is the shop's address, kept for the record
 * and the structured data; what a visitor may follow is `storeLink()`.
 */
export const RENOR_LABS_STORE_URL = 'https://renorlabs.plugandpay.com/home';

/** The shop link a visitor may follow: the shop home when it is open, otherwise none. */
export function storeLink(open: boolean = STORE_OPEN): string | null {
  return open ? RENOR_LABS_STORE_URL : null;
}

/** A link into the shop (a sales page), only while the shop is open. */
export function storePageLink(url: string | null, open: boolean = STORE_OPEN): string | null {
  return open ? url : null;
}

/** A product's sale state for a product that opens with the shop. */
export function saleState(open: boolean = STORE_OPEN): {
  availability: 'on-sale' | 'opening-soon';
  checkoutActive: boolean;
} {
  return open
    ? { availability: 'on-sale', checkoutActive: true }
    : { availability: 'opening-soon', checkoutActive: false };
}

export interface StoreCopy {
  /** Two or three words for a status cell or a card foot. */
  status: string;
  /** Ends the sentence that introduces the first two kits. */
  kits: string;
  /** One line for cards that point at the Plugin Store. */
  card: string;
  /** The shorter line for the same cards on a phone. */
  cardShort: string;
  /** The lede of "How buying works". */
  buying: string;
  /** How a purchase is made, said once and reused. */
  purchase: string;
}

/** The Plugin Store's own wording for each state, so the switch changes the words with the links. */
export function storeCopy(open: boolean = STORE_OPEN): StoreCopy {
  return open
    ? {
        status: 'On sale',
        kits: 'Both are on sale now.',
        card: 'Ready-to-use digital kits, starting with TradeLaunch for electricians. On sale now.',
        cardShort: 'Ready-to-use kits · on sale',
        buying:
          'Each product is a one-off purchase through our checkout partner, Plug&Pay. Here is how it works.',
        purchase: `You buy in ${shopOwnerLine}, our checkout partner. The checkout shows the delivery details before you pay.`,
      }
    : {
        status: 'Opening soon',
        kits: 'Both are opening soon.',
        card: 'Ready-to-use digital kits, starting with TradeLaunch for electricians. Opening soon.',
        cardShort: 'Ready-to-use kits · opening soon',
        buying:
          'Nothing in the Plugin Store can be bought today. Here is how it will work when sales open, and what is still being confirmed.',
        purchase: `When sales open, you buy in ${shopOwnerLine}, our checkout partner. Delivery details are confirmed before sales open.`,
      };
}

export const STORE_COPY: StoreCopy = storeCopy();

/**
 * Sentences that are only true while the shop is closed, and the files that say them. The switch
 * does not rewrite these (legal and billing wording is changed by a person, on purpose); once it is
 * on, tests/unit/store.test.tsx fails for each one still present, so nothing is left saying
 * "nothing can be bought" beside a Buy button.
 */
export const CLOSED_ONLY_SENTENCES: readonly { file: string; phrase: string }[] = [
  { file: 'src/lib/business/ecosystem.ts', phrase: 'nothing can be bought yet' },
  { file: 'src/lib/business/explore.ts', phrase: 'published before the first product is sold' },
  { file: 'src/lib/business/plugins.ts', phrase: 'published before sales open' },
  { file: 'src/app/(custom)/plugins/page.tsx', phrase: 'until one opens there is no checkout' },
  { file: 'src/app/(custom)/plugins/page.tsx', phrase: 'once sales open' },
  { file: 'src/app/(custom)/privacy/page.tsx', phrase: 'does not sell anything yet' },
  { file: 'src/app/(custom)/renor/page.tsx', phrase: 'sold through our Renor Labs shop' },
  { file: 'src/app/(custom)/contact/page.tsx', phrase: 'opens soon' },
  {
    file: 'src/lib/business/receptionist/knowledge.ts',
    phrase: 'opening soon; nothing can be bought yet',
  },
];
