# Opening the Renor Labs shop: one switch

The site links into the Renor Labs shop on Plug&Pay only while the shop can really take an order.
That is decided in one place:

```ts
// src/lib/business/store.ts
export const STORE_OPEN: boolean = false;
```

## Why it exists

The audit of 19 December 2026 found renor.app saying "Opening soon" (true) while linking visitors
into the shop. The shop's sales page had three "Get it for £29" buttons, and all three led to a 404,
because both checkouts are inactive in Plug&Pay. A visitor who followed our link hit a dead end
one click later.

## What the switch does

| | `STORE_OPEN = false` (today) | `STORE_OPEN = true` |
|---|---|---|
| Top bar | "Plugin Store", one link | "Plugins" menu: Plugin Store, Shop on Renor Labs |
| Footer, Contact, the "What do you need?" card | no shop link; heading reads "Follow" | shop link; "Follow and shop" |
| `/renor`, `/plugins`, launch kit | no shop link | shop link |
| Product pages | "Opening soon", Notify me, no sales-page link | "On sale", Buy now, "See full details" |
| Plugin Store wording (`STORE_COPY`) | "Both are opening soon." | "Both are on sale now." |
| Structured data (`Offer`) | no offer URL | the checkout URL |

Both TradeLaunch products open with the shop (`...saleState()` in `src/lib/business/plugins.ts`).
To keep one closed while the shop opens, give that product `...saleState(false)`.

The shop's address stays in the schema.org `sameAs` list either way: it is the company's own
profile, read by search engines, not a link a visitor follows.

## Before setting it to `true`

Do these in Plug&Pay first, in this order. Each one was open on 19 December 2026.

1. **Activate each checkout** and open its address: both must answer 200, not 404.
   - `https://renorlabs.plugandpay.com/checkout/tradelaunch-electrician-business-kit`
   - `https://renorlabs.plugandpay.com/checkout/tradelaunch-90-day-local-growth-pack`
2. **Run one test-mode order** and confirm the files arrive.
3. **Publish the refund and digital-download terms page** (it is a draft) and link it from every
   shop page and the checkout.
4. **Hide the two "Payment received" access pages**, which show Plug&Pay's sample order to anyone.
5. **Make the shop root answer**: `https://renorlabs.plugandpay.com/` is a 404; the shop's own
   "Visit Renor Labs" buttons point there.
6. **Agree one description** of the Kit's contents: the site lists seven parts, the sales page four.

## Then, in one change

1. Set `STORE_OPEN` to `true` and `STORE_CHECKED` to the day you checked.
2. Flip the first expectation in `tests/unit/store.test.tsx` ("is off while…").
3. Run `npm test`. One test now fails for every sentence that is only true while the shop is
   closed, naming its file (`CLOSED_ONLY_SENTENCES` in `store.ts`): the Plugin Store entry on
   `/projects`, the refund lines, the privacy notice and a few others. The switch does not rewrite
   those on purpose: legal and billing wording is changed by a person. Reword each, then remove it
   from the list.
4. `/renor/billing`, `/terms` and `/privacy` state how buying, delivery and refunds work. Read all
   three against what the shop now does before publishing.

## What it does not do

- It does not open Renor's own paid plans. Lifetime, Pro, Plus and Max have their own rules in
  `src/lib/business/plans.ts` and stay "not on sale" until their checkout is verified.
- It does not check Plug&Pay for you. The link checker counts external links without opening them
  (their owners rate-limit crawlers), so the six steps above are a person's job.
