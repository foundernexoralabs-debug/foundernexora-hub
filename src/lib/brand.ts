// @polsia:user-owned — brand identity.
//
// One public name: Renor. The founder decided on 24 December 2026 that the product and the
// company behind it are both called Renor, so the header, footer, copyright line, page titles,
// link previews, the manifest and the schema.org Organization all say Renor and nothing else.
// The earlier company names are not shown to visitors; the one exception is
// the build history, which says truthfully what the first build was called.
// Renor is not presented as a registered legal entity.
// The public email and repository URLs keep their original addresses on purpose: renaming the
// accounts behind them would break links.

import { INK, SURFACE, THEME_COLOR } from '@/lib/design-tokens';

// Two names, each for one thing, used the same way on every page:
//   Renor       the product and the company that makes it (also searched for as "Renor AI");
//   Renor Labs  the name of Renor's shop on Plug&Pay, and of nothing else. Wherever the site
//               names the shop it says whose it is (`shopOwnerLine`).

/** The brand: header, `<title>` template, Open Graph site name and the web manifest. */
export const siteName = 'Renor';
/**
 * Who runs Renor: the copyright line, the maker of every Plugin Store product and the schema.org
 * Organization. The same name as the brand since 24 December 2026, so never write
 * `${siteName} by ${companyName}`.
 */
export const companyName = siteName;
/** The shop on Plug&Pay where Plugin Store products are sold. A shop name, not a company. */
export const shopName = 'Renor Labs';
/** "Renor Labs, Renor’s shop on Plug&Pay": how the site introduces the shop. */
export const shopOwnerLine = `${shopName}, ${companyName}’s shop on Plug&Pay`;
export const siteDescription =
  'Renor is an AI workspace for chatting, coding, building websites and keeping projects together, alongside the Renor Plugin Store and Zero to Proof, its build-in-public journey.';

export const brandVisual = {
  themeColor: THEME_COLOR,
  backgroundColor: SURFACE.bg0,
  og: {
    background: SURFACE.bg0,
    foreground: INK.text1,
    tagline: 'Think it. Build it. Keep it.',
  },
} as const;
