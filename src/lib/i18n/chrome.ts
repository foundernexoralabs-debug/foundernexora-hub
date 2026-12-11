// @polsia:user-owned — the header, footer and language switcher strings in every language.
// Imported by client components, so it takes only each language's small `chrome` object.
import { chrome as ar } from './messages/ar';
import { chrome as de } from './messages/de';
import type { ChromeMessages } from './messages/en';
import { chrome as en } from './messages/en';
import { chrome as es } from './messages/es';
import { chrome as fa } from './messages/fa';
import { chrome as fr } from './messages/fr';
import { chrome as hi } from './messages/hi';
import { chrome as ps } from './messages/ps';
import { chrome as ptBR } from './messages/pt-BR';
import { chrome as tr } from './messages/tr';
import { chrome as ur } from './messages/ur';
import { chrome as zhCN } from './messages/zh-CN';
import { chrome as zhTW } from './messages/zh-TW';

export type { ChromeMessages } from './messages/en';

/** Keyed by SiteLocale.code (src/lib/i18n/locales.ts). */
export const CHROME: Readonly<Record<string, ChromeMessages>> = {
  ar,
  de,
  en,
  es,
  fa,
  fr,
  hi,
  'ps-AF': ps,
  'pt-BR': ptBR,
  tr,
  ur,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
};

/** The strings for a language; English for a code that is not one of ours. */
export function chromeFor(code: string): ChromeMessages {
  return CHROME[code] ?? en;
}

/** A navigation label in a language; product names and labels not yet translated stay English. */
export function navLabel(messages: ChromeMessages, english: string): string {
  return messages.nav[english] ?? english;
}
