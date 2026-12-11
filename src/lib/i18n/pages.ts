// @polsia:user-owned — the translated product, plans and about pages' strings (server only).
import { pages as ar } from './pages/ar';
import { pages as de } from './pages/de';
import type { PagesMessages } from './pages/en';
import { pages as en } from './pages/en';
import { pages as es } from './pages/es';
import { pages as fa } from './pages/fa';
import { pages as fr } from './pages/fr';
import { pages as hi } from './pages/hi';
import { pages as ps } from './pages/ps';
import { pages as ptBR } from './pages/pt-BR';
import { pages as tr } from './pages/tr';
import { pages as ur } from './pages/ur';
import { pages as zhCN } from './pages/zh-CN';
import { pages as zhTW } from './pages/zh-TW';

export type { AboutMessages, PagesMessages, PlansMessages, ProductMessages } from './pages/en';

/** Keyed by SiteLocale.code (src/lib/i18n/locales.ts). */
export const PAGES: Readonly<Record<string, PagesMessages>> = {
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

/** The pages' strings for a language; English for a code that is not one of ours. */
export function pagesFor(code: string): PagesMessages {
  return PAGES[code] ?? en;
}
