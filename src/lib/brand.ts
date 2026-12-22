// @polsia:user-owned — brand identity.
//
// The website's brand is Renor: the header, page titles, link previews and the manifest name
// it. The company that makes Renor is FounderLab, credited in the footer ("Renor · by
// FounderLab"), the copyright line and the schema.org publisher. Neither name is presented
// as a registered legal entity.
// The public email and repository URLs keep their original addresses on purpose.

import { INK, SURFACE, THEME_COLOR } from '@/lib/design-tokens';

// Three names, each for one thing, used the same way on every page (19 December 2026: the audit
// found the shop's products "Made by FounderLab" on the site and by "Renor Labs" in the shop, with
// nothing saying how the two relate):
//   Renor       the product (also searched for as "Renor AI");
//   FounderLab  the company that makes it, and the maker named on every product;
//   Renor Labs  the name of FounderLab's shop on Plug&Pay, and of nothing else. Wherever the site
//               names the shop it says whose it is (`shopOwnerLine`).
// Whether to keep three names or settle on fewer is the founder's decision; until then the site
// at least never leaves a visitor to guess.

/** The brand: header, `<title>` template, Open Graph site name and the web manifest. */
export const siteName = 'Renor';
/** The company behind Renor: footer attribution, copyright and the schema.org Organization. */
export const companyName = 'FounderLab';
/** The shop on Plug&Pay where Plugin Store products are sold. A shop name, not a company. */
export const shopName = 'Renor Labs';
/** "Renor Labs, FounderLab’s shop on Plug&Pay": how the site introduces the shop. */
export const shopOwnerLine = `${shopName}, ${companyName}’s shop on Plug&Pay`;
export const siteDescription =
  'FounderLab builds Renor, an AI workspace for chatting, coding, building websites and keeping projects together, alongside the Renor Plugin Store and Zero to Proof, its build-in-public journey.';

export const brandVisual = {
  themeColor: THEME_COLOR,
  backgroundColor: SURFACE.bg0,
  og: {
    background: SURFACE.bg0,
    foreground: INK.text1,
    tagline: `by ${companyName}`,
  },
} as const;
