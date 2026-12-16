// @polsia:user-owned — extra <head> rendered by the framework layout.
// Add <meta>/<link> here (verification, preconnect) — React hoists them. Scripts must be
// same-origin (the CSP's script-src is 'self' + inline; no third-party hosts) and must not
// read request data. Edit freely.
import { displayFontStack, fontStack, monoFontStack } from '@/lib/fonts';

/**
 * Points the theme's font tokens at the self-hosted fonts from src/lib/fonts.ts.
 * `html:root` outranks the `:root` defaults in globals.css whatever the stylesheet order.
 */
const fontTokens = `html:root{--font-display:${displayFontStack};--font-body:${fontStack};--font-mono:${monoFontStack};}`;

export function HeadContent() {
  return (
    <style href="founderlab-font-tokens" precedence="default">
      {fontTokens}
    </style>
  );
}
