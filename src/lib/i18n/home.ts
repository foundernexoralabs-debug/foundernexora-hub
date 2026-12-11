// @polsia:user-owned — the translated home page's strings in every language (server only).
import { home as ar } from './messages/ar';
import { home as de } from './messages/de';
import type { HomeMessages } from './messages/en';
import { home as en } from './messages/en';
import { home as es } from './messages/es';
import { home as fa } from './messages/fa';
import { home as fr } from './messages/fr';
import { home as hi } from './messages/hi';
import { home as ps } from './messages/ps';
import { home as ptBR } from './messages/pt-BR';
import { home as tr } from './messages/tr';
import { home as ur } from './messages/ur';
import { home as zhCN } from './messages/zh-CN';
import { home as zhTW } from './messages/zh-TW';

export type { HomeMessages } from './messages/en';

/** Keyed by SiteLocale.code (src/lib/i18n/locales.ts). */
export const HOME: Readonly<Record<string, HomeMessages>> = {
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
export function homeFor(code: string): HomeMessages {
  return HOME[code] ?? en;
}

/** Fills `{name}` placeholders: format('on {date}', { date: '4 Dec' }). */
export function format(template: string, values: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

/** A calendar date (YYYY-MM-DD) written the way the language writes dates. */
export function formatDate(iso: string, code: string): string {
  const date = new Date(`${iso}T12:00:00Z`);
  try {
    return new Intl.DateTimeFormat(code, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
  } catch {
    return iso;
  }
}
