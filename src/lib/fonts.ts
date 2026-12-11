// @polsia:user-owned — self-hosted fonts via next/font.
//
// next/font downloads each family at build time and serves it from this site (no request to
// Google from the visitor), preloads it and generates a metric-matched fallback so the swap
// causes no layout shift. head-content.tsx points the theme's font tokens at them.
//   Space Grotesk: display headings.  Inter: body copy.  JetBrains Mono: numbers, build log.
//   Noto Sans Arabic: Arabic, Persian, Urdu and Pashto.  Noto Sans Devanagari: Hindi.
//   Chinese uses each platform's own CJK fonts (PingFang, Microsoft YaHei/JhengHei, Noto CJK):
//   they are already installed, render CJK best on their own screens, and cost no download.
// The script fonts are never preloaded: a browser fetches them only for a page in that script.
import {
  Inter,
  JetBrains_Mono,
  Noto_Sans_Arabic,
  Noto_Sans_Devanagari,
  Space_Grotesk,
} from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: true,
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: true,
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  adjustFontFallback: true,
  // Only used for short runs of digits and log lines: never block on it.
  preload: false,
});

export const notoArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  display: 'swap',
  preload: false,
});

export const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  display: 'swap',
  preload: false,
});

const SANS_FALLBACK = 'ui-sans-serif, system-ui, sans-serif';

/**
 * Fonts for the scripts Latin fonts do not cover, by Script (src/lib/i18n/locales.ts). Each
 * comes AFTER the Latin font in its stack, so product names stay in the brand face and every
 * other glyph falls through to the script's own font.
 */
export const scriptFonts = {
  arabic: notoArabic.style.fontFamily,
  devanagari: notoDevanagari.style.fontFamily,
  hans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC"',
  hant: '"PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", "Source Han Sans TC"',
} as const;

/** The body stack (--font-body). */
export const fontStack = `${inter.style.fontFamily}, ${SANS_FALLBACK}`;
/** The heading stack (--font-display). */
export const displayFontStack = `${spaceGrotesk.style.fontFamily}, ${inter.style.fontFamily}, ${SANS_FALLBACK}`;
/** The mono stack (--font-mono, Tailwind's `font-mono`). */
export const monoFontStack = `${jetbrainsMono.style.fontFamily}, ui-monospace, SFMono-Regular, Menlo, monospace`;
