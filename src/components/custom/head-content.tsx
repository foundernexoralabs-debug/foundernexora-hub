// @polsia:user-owned — extra <head> rendered by the framework layout.
// Add <meta>/<link> here (verification, preconnect) — React hoists them. For scripts use
// next/script with the passed `nonce` (CSP-safe). Edit freely.

import { displayFontStack, fontStack, monoFontStack, scriptFonts } from '@/lib/fonts';
import {
  LOCALE_ALIASES,
  LOCALE_STORAGE_KEY,
  LOCALES,
  matchLanguage,
  type Script,
} from '@/lib/i18n/locales';
// Languages: the switcher, the translated home page, and the right-to-left and script rules.
// Loaded here, beside the font tokens, so every page has them.
import './language.css';

/**
 * Points the theme's font tokens at the self-hosted fonts from src/lib/fonts.ts.
 * `html:root` outranks the `:root` defaults in globals.css whatever the stylesheet order.
 * A page in Arabic script, Devanagari or Chinese adds that script's font after the Latin one,
 * keyed on `<html lang>`, so the stack follows the language with no extra request elsewhere.
 */
function scriptFontTokens(): string {
  const byScript = new Map<Exclude<Script, 'latin'>, string[]>();
  for (const locale of LOCALES) {
    if (locale.script === 'latin') continue;
    const langs = byScript.get(locale.script) ?? [];
    langs.push(locale.code.split('-')[0] as string);
    byScript.set(locale.script, langs);
  }
  return [...byScript]
    .map(([script, langs]) => {
      // zh-CN and zh-TW share the base tag, so Chinese is keyed on the full tag.
      const selector =
        script === 'hans' || script === 'hant'
          ? `:lang(${script === 'hans' ? 'zh-CN' : 'zh-TW'})`
          : `:is(${[...new Set(langs)].map((lang) => `:lang(${lang})`).join(',')})`;
      const font = scriptFonts[script];
      return `html:root${selector}{--font-body:${fontStack.replace(/, ui-sans-serif.*$/, '')}, ${font}, ui-sans-serif, system-ui, sans-serif;--font-display:${displayFontStack.replace(/, ui-sans-serif.*$/, '')}, ${font}, ui-sans-serif, system-ui, sans-serif;}`;
    })
    .join('');
}

const fontTokens = `html:root{--font-display:${displayFontStack};--font-body:${fontStack};--font-mono:${monoFontStack};}${scriptFontTokens()}`;

/**
 * First visit to the English home: send the visitor to their language before anything paints.
 * The remembered choice wins, then the browser's languages; English, or any other URL, stays
 * where it is. It runs inline at the top of <body> (parser-blocking, so no flash of English),
 * with the same matchLanguage the unit tests cover.
 */
const segments = Object.fromEntries(LOCALES.map((l) => [l.code, l.segment]));
const firstVisitScript = `(function(){try{if(location.pathname!=='/')return;var saved=null;try{saved=localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});}catch(e){}var segs=${JSON.stringify(segments)};var nav=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];var code=saved&&Object.prototype.hasOwnProperty.call(segs,saved)?saved:(${matchLanguage.toString()})(nav,${JSON.stringify(LOCALES.map((l) => l.code))},${JSON.stringify(LOCALE_ALIASES)});var seg=segs[code];if(seg)location.replace('/'+seg+location.search+location.hash);}catch(e){}})();`;

export function HeadContent({ nonce }: { nonce?: string }) {
  return (
    <>
      <style href="founderlab-font-tokens" precedence="default" nonce={nonce}>
        {fontTokens}
      </style>
      <script
        nonce={nonce}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script built from this file's constants, no visitor input
        dangerouslySetInnerHTML={{ __html: firstVisitScript }}
      />
    </>
  );
}
