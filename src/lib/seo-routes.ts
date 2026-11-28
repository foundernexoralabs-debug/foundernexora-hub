// @polsia:user-owned — programmatic SEO URLs for /sitemap.xml: dynamic [slug]
// pages that aren't in the nav menu. Edit this file, never src/app/sitemap.ts
// (framework-owned). Return one entry per page with an app-absolute `path`.
import type { MetadataRoute } from 'next';
import { partnerSeoRoutes } from '@/lib/business/partners';
import { listedPlugins } from '@/lib/business/plugins';

/** App-absolute `path` (e.g. /items/aatrox) + optional Next sitemap fields. */
export type SeoRoute = { path: string } & Omit<MetadataRoute.Sitemap[number], 'url'>;

/**
 * Every Renor Plugin Store product page, generated from the catalogue, and every approved
 * partner page. Draft partner pages are never listed (src/lib/business/partners.ts). The
 * Renor Partners program page itself, /partners, comes from the navigation (src/lib/nav.ts).
 */
export async function seoRoutes(): Promise<SeoRoute[]> {
  return [
    ...listedPlugins().map((plugin) => ({ path: `/plugins/${plugin.slug}`, priority: 0.6 })),
    ...partnerSeoRoutes(),
  ];
}
