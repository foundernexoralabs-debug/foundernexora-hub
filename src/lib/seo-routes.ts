// @polsia:user-owned — programmatic SEO URLs for /sitemap.xml: dynamic [slug]
// pages that aren't in the nav menu. Edit this file, never src/app/sitemap.ts
// (framework-owned). Return one entry per page with an app-absolute `path`.
import type { MetadataRoute } from 'next';
import { listedPlugins } from '@/lib/business/plugins';
import {
  languageAlternates,
  localizeHref,
  TRANSLATED_LOCALES,
  TRANSLATED_PATHS,
} from '@/lib/i18n/locales';
import { siteUrl } from '@/lib/site';

/** App-absolute `path` (e.g. /items/aatrox) + optional Next sitemap fields. */
export type SeoRoute = { path: string } & Omit<MetadataRoute.Sitemap[number], 'url'>;

/**
 * Every translated page in every language (/de, /ar, …), each listing all its language
 * versions as hreflang alternates, so search engines pair them with the English original.
 */
export function localizedRoutes(): SeoRoute[] {
  return TRANSLATED_PATHS.flatMap((englishPath) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(englishPath)).map(([lang, href]) => [
        lang,
        `${siteUrl}${href}`,
      ]),
    );
    return TRANSLATED_LOCALES.map((locale) => ({
      path: localizeHref(englishPath, locale.code),
      priority: 0.8,
      alternates: { languages },
    }));
  });
}

/** Every Renor Plugin Store product page, generated from the catalogue, and every translation. */
export async function seoRoutes(): Promise<SeoRoute[]> {
  return [
    ...localizedRoutes(),
    ...listedPlugins().map((plugin) => ({ path: `/plugins/${plugin.slug}`, priority: 0.6 })),
  ];
}
