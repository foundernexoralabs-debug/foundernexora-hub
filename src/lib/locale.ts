// @polsia:user-owned — HTML locale read by the framework layout for <html lang>/dir.
//
// The site speaks thirteen languages (src/lib/i18n/locales.ts), and the language is part of
// the URL: `/` is English, `/ar` is Arabic. The framework layout reads `locale.lang` and
// `locale.dir` once per request while it renders `<html>`, so these are getters that answer
// for the request being rendered, and search engines and screen readers get the right
// language and direction in the first byte of HTML.
//
// How the getter knows the URL: Next.js keeps the request being rendered in an
// AsyncLocalStorage (the same store `headers()` reads). The layout is a framework file and
// takes no params, so this is the one place the shell can learn the path without a proxy
// rewrite. Anything unexpected (a build-time prerender, a future Next.js without the store)
// falls back to English, and the client keeps `<html>` in step on every navigation
// (HtmlLocaleSync in global-mounts.tsx). tests/e2e/languages.mjs checks the server HTML for
// every language.
import { workUnitAsyncStorage } from 'next/dist/server/app-render/work-unit-async-storage.external';
import { DEFAULT_LOCALE, localeFromPathname, type SiteLocale } from '@/lib/i18n/locales';

/** The pathname of the request being rendered, when there is one. */
function requestPathname(): string | null {
  try {
    const store = workUnitAsyncStorage.getStore() as
      | { type?: string; url?: { pathname?: unknown } }
      | undefined;
    const pathname = store?.type === 'request' ? store.url?.pathname : undefined;
    return typeof pathname === 'string' ? pathname : null;
  } catch {
    return null;
  }
}

function currentLocale(): SiteLocale | null {
  const pathname = requestPathname();
  return pathname ? localeFromPathname(pathname) : null;
}

export const locale: { readonly lang: string; readonly dir: 'ltr' | 'rtl' } = {
  get lang() {
    return currentLocale()?.code ?? DEFAULT_LOCALE;
  },
  get dir() {
    return currentLocale()?.dir ?? 'ltr';
  },
};
