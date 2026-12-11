// @polsia:user-owned — the website's languages, and how a URL, a browser and a saved choice map
// to one of them.
//
// ONE LIST, READ BY EVERYTHING: the language switcher, the `/[lang]` routes, `<html lang dir>`,
// hreflang alternates, the sitemap, the fonts and the tests all take their answer from LOCALES.
// It mirrors the Renor app's src/i18n/locales.js (same codes, same native names, same aliases),
// plus Pashto, which the app is adding.
//
// URLs: English is the source and keeps the unprefixed URLs (`/`), so nothing already indexed
// moves. Every other language lives under its own lowercase segment (`/de`, `/pt-br`, `/zh-tw`).
// Only pages listed in TRANSLATED_PATHS have translated versions; every other page is English
// and says so (see docs/i18n.md).
//
// Framework-free: the proxy-free server shell (src/lib/locale.ts), client components and Node
// tests all import it.

export type TextDirection = 'ltr' | 'rtl';
/** Which font stack a language needs beyond Latin (src/lib/fonts.ts). */
export type Script = 'latin' | 'arabic' | 'devanagari' | 'hans' | 'hant';

export interface SiteLocale {
  /** BCP 47 tag: `<html lang>`, hreflang and Intl formatting. */
  code: string;
  /** The URL segment (`/de`); empty for English, which keeps the unprefixed URLs. */
  segment: string;
  /** The language's own name, shown in the switcher. */
  native: string;
  /** English name, for the switcher's second line, logs and docs. */
  english: string;
  dir: TextDirection;
  script: Script;
  /** A short mark for the header button: "EN", "DE", "简". */
  short: string;
  /** Open Graph locale (language_TERRITORY). */
  og: string;
}

export const DEFAULT_LOCALE = 'en';

/** English first, then by English name, so the list reads the same in every language. */
export const LOCALES: readonly SiteLocale[] = [
  {
    code: 'en',
    og: 'en_GB',
    segment: '',
    native: 'English',
    english: 'English',
    dir: 'ltr',
    script: 'latin',
    short: 'EN',
  },
  {
    code: 'ar',
    og: 'ar_AR',
    segment: 'ar',
    native: 'العربية',
    english: 'Arabic',
    dir: 'rtl',
    script: 'arabic',
    short: 'AR',
  },
  {
    code: 'zh-CN',
    og: 'zh_CN',
    segment: 'zh-cn',
    native: '简体中文',
    english: 'Chinese (Simplified)',
    dir: 'ltr',
    script: 'hans',
    short: '简',
  },
  {
    code: 'zh-TW',
    og: 'zh_TW',
    segment: 'zh-tw',
    native: '繁體中文',
    english: 'Chinese (Traditional)',
    dir: 'ltr',
    script: 'hant',
    short: '繁',
  },
  {
    code: 'fr',
    og: 'fr_FR',
    segment: 'fr',
    native: 'Français',
    english: 'French',
    dir: 'ltr',
    script: 'latin',
    short: 'FR',
  },
  {
    code: 'de',
    og: 'de_DE',
    segment: 'de',
    native: 'Deutsch',
    english: 'German',
    dir: 'ltr',
    script: 'latin',
    short: 'DE',
  },
  {
    code: 'hi',
    og: 'hi_IN',
    segment: 'hi',
    native: 'हिन्दी',
    english: 'Hindi',
    dir: 'ltr',
    script: 'devanagari',
    short: 'HI',
  },
  {
    code: 'ps-AF',
    og: 'ps_AF',
    segment: 'ps',
    native: 'پښتو',
    english: 'Pashto',
    dir: 'rtl',
    script: 'arabic',
    short: 'PS',
  },
  {
    code: 'fa',
    og: 'fa_IR',
    segment: 'fa',
    native: 'فارسی',
    english: 'Persian',
    dir: 'rtl',
    script: 'arabic',
    short: 'FA',
  },
  {
    code: 'pt-BR',
    og: 'pt_BR',
    segment: 'pt-br',
    native: 'Português (Brasil)',
    english: 'Portuguese (Brazil)',
    dir: 'ltr',
    script: 'latin',
    short: 'PT',
  },
  {
    code: 'es',
    og: 'es_ES',
    segment: 'es',
    native: 'Español',
    english: 'Spanish',
    dir: 'ltr',
    script: 'latin',
    short: 'ES',
  },
  {
    code: 'tr',
    og: 'tr_TR',
    segment: 'tr',
    native: 'Türkçe',
    english: 'Turkish',
    dir: 'ltr',
    script: 'latin',
    short: 'TR',
  },
  {
    code: 'ur',
    og: 'ur_PK',
    segment: 'ur',
    native: 'اردو',
    english: 'Urdu',
    dir: 'rtl',
    script: 'arabic',
    short: 'UR',
  },
];

/** Every language but English: the `/[lang]` route's params. */
export const TRANSLATED_LOCALES: readonly SiteLocale[] = LOCALES.filter((l) => l.segment !== '');

/**
 * Pages with a translated version in every language, as their English path. Every other page
 * is English only, so it has no hreflang alternates and the switcher says so.
 */
export const TRANSLATED_PATHS: readonly string[] = ['/', '/renor', '/renor/plans', '/company'];

const BY_CODE = new Map(LOCALES.map((l) => [l.code.toLowerCase(), l]));
const BY_SEGMENT = new Map(TRANSLATED_LOCALES.map((l) => [l.segment, l]));

const ENGLISH = BY_CODE.get(DEFAULT_LOCALE) as SiteLocale;

/** The locale for a BCP 47 code ("pt-BR", case-insensitive), or undefined. */
export function findLocale(code: string | null | undefined): SiteLocale | undefined {
  return BY_CODE.get(String(code ?? '').toLowerCase());
}

/** The locale for a code, English when the code is not one of ours. */
export function getLocale(code: string | null | undefined): SiteLocale {
  return findLocale(code) ?? ENGLISH;
}

/** The locale for a URL segment ("pt-br"), or undefined. English has no segment. */
export function localeFromSegment(segment: string | null | undefined): SiteLocale | undefined {
  return BY_SEGMENT.get(String(segment ?? '').toLowerCase());
}

/** The locale a pathname is written in: `/de/…` is German, anything else is English. */
export function localeFromPathname(pathname: string | null | undefined): SiteLocale {
  const first =
    String(pathname ?? '')
      .split(/[?#]/)[0]
      ?.split('/')[1] ?? '';
  return localeFromSegment(first) ?? ENGLISH;
}

/** The English path behind a localized one: `/de` → `/`, `/de/x` → `/x`, `/x` → `/x`. */
export function stripLocale(pathname: string): string {
  const path = pathname.split(/[?#]/)[0] || '/';
  const locale = localeFromPathname(path);
  if (!locale.segment) return path;
  const rest = path.slice(locale.segment.length + 1);
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/** True when the page at this English path has a translated version. */
export function isTranslatedPath(englishPath: string): boolean {
  return TRANSLATED_PATHS.includes(englishPath);
}

/**
 * The URL of an English path in a language: `/` in German is `/de`. A page that has no
 * translation keeps its English URL, so a link never points at a page that does not exist.
 * Hashes and queries are kept; external links are returned as they are.
 */
export function localizeHref(href: string, code: string): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const locale = getLocale(code);
  const match = /^([^?#]*)(.*)$/.exec(href);
  const path = match?.[1] || '/';
  const suffix = match?.[2] ?? '';
  if (!locale.segment || !isTranslatedPath(path)) return href;
  return `/${locale.segment}${path === '/' ? '' : path}${suffix}`;
}

/**
 * Where choosing a language on a page goes: the same page in that language when it has a
 * translation, else that language's home page (English-only pages say so in the switcher).
 * Choosing English always returns to the English original.
 */
export function switchTarget(pathname: string, code: string): string {
  const englishPath = stripLocale(pathname);
  if (isTranslatedPath(englishPath)) return localizeHref(englishPath, code);
  return localizeHref(getLocale(code).segment ? '/' : englishPath, code);
}

/** hreflang → URL for a translated page, plus `x-default` (English), for `alternates.languages`. */
export function languageAlternates(englishPath: string): Record<string, string> {
  if (!isTranslatedPath(englishPath)) return {};
  const entries: Record<string, string> = {};
  for (const locale of LOCALES) entries[locale.code] = localizeHref(englishPath, locale.code);
  entries['x-default'] = englishPath;
  return entries;
}

/* ── Links into the Renor app ──────────────────────────────────────────────────────────────── */

/** The Renor app's own origin: links there carry the visitor's language. */
export const APP_ORIGIN = 'https://app.renor.app';

/** The code the app takes in `?lang=`: our codes, except Pashto, which the app names `ps`. */
export function appLanguageCode(code: string): string {
  const locale = getLocale(code);
  return locale.code === 'ps-AF' ? 'ps' : locale.code;
}

/**
 * A link into the app in a language: `https://app.renor.app/?lang=de`. English adds nothing, and
 * a link anywhere else is returned as it is, so this is safe to apply to any href.
 */
export function withAppLanguage(href: string, code: string): string {
  const locale = getLocale(code);
  if (!locale.segment) return href;
  if (
    href !== APP_ORIGIN &&
    !href.startsWith(`${APP_ORIGIN}/`) &&
    !href.startsWith(`${APP_ORIGIN}?`)
  ) {
    return href;
  }
  const url = new URL(href);
  url.searchParams.set('lang', appLanguageCode(locale.code));
  return url.toString();
}

/* ── Choosing a language for a visitor ──────────────────────────────────────────────────────── */

/** Where the visitor's own choice is remembered on this device (localStorage). */
export const LOCALE_STORAGE_KEY = 'renor-site-language';

/**
 * Browser tags that should land on a language whose code differs, as in the app: Portuguese
 * reads Brazilian Portuguese, Dari is written Persian, and Chinese follows the script.
 */
export const LOCALE_ALIASES: Readonly<Record<string, string>> = {
  pt: 'pt-BR',
  'pt-pt': 'pt-BR',
  prs: 'fa',
  ps: 'ps-AF',
  pus: 'ps-AF',
  zh: 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-sg': 'zh-CN',
  'zh-hant': 'zh-TW',
  'zh-hk': 'zh-TW',
  'zh-mo': 'zh-TW',
};

/**
 * The best language for a browser's list of tags (most preferred first, as
 * `navigator.languages` gives them), or English. Same rules as the app: the exact tag, then
 * script or region ("zh-Hant-HK" is Traditional), then the base language ("fr-CA" is French),
 * in the visitor's own order, so ["de-AT", "en"] gets German.
 *
 * Self-contained on purpose: it takes its tables as arguments and refers to nothing outside
 * itself, so the first-visit script in head-content.tsx can inline its source and run before
 * the page paints, with exactly the logic these unit tests cover.
 */
export function matchLanguage(
  tags: readonly string[],
  codes: readonly string[],
  aliases: Readonly<Record<string, string>>,
): string {
  const known: Record<string, string> = {};
  for (const code of codes) known[code.toLowerCase()] = code;
  const find = (tag: string) => known[tag] || known[(aliases[tag] || '').toLowerCase()] || '';
  for (const raw of tags) {
    const lower = String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/_/g, '-');
    if (!lower) continue;
    const parts = lower.split('-');
    const candidates = [
      lower,
      parts.slice(0, 2).join('-'),
      `${parts[0]}-${parts[parts.length - 1]}`,
      parts[0] || '',
    ];
    for (const candidate of candidates) {
      const hit = find(candidate);
      if (hit) return hit;
    }
  }
  return codes[0] || 'en';
}

/** matchLanguage with the site's own tables. */
export function matchLocale(tags: readonly string[]): string {
  return matchLanguage(
    tags,
    LOCALES.map((l) => l.code),
    LOCALE_ALIASES,
  );
}

/**
 * Where a first visit should go: the remembered choice, else the browser's language. Only the
 * English home redirects, and only to a page that exists; every other URL is an explicit
 * choice (a shared link, a search result) and is left alone.
 */
export function initialLocaleRedirect(input: {
  pathname: string;
  saved: string | null;
  languages: readonly string[];
}): string | null {
  if (input.pathname !== '/') return null;
  const chosen = findLocale(input.saved)?.code ?? matchLocale(input.languages);
  const target = localizeHref('/', chosen);
  return target === '/' ? null : target;
}
