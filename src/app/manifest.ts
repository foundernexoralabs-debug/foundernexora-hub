// @polsia:framework-owned — DO NOT EDIT. Code installed by polsia/template-next@0.3.0.
// Local change (15 December 2026, founder's request): renor.app is a website, not an app.
// The template shipped `display: 'standalone'`, which made browsers offer to install this website.
// The founder installed it on 15 December 2026 and got a lower-quality copy of the website instead
// of Renor. Renor itself installs from app.renor.app (its own manifest.webmanifest), so this
// manifest keeps the name, colours and icon for browser chrome and bookmarks, asks for an ordinary
// browser tab (`display: 'browser'`), and names the real app in `related_applications`. Keep it this
// way on a template upgrade; tests/unit/install-surface.test.ts fails if it is reverted.
//
// /manifest.webmanifest — colors come from `brandVisual` in src/lib/brand.ts; set them there.
import type { MetadataRoute } from 'next';
import { brandVisual } from '@/lib/brand';
import { RENOR_WEB_PREVIEW_URL } from '@/lib/business/renor-links';
import { siteDescription, siteName } from '@/lib/site';

// Generated once at build time (it already was: the build lists it as static). Saying so is
// required by the static export for Cloudflare Pages (`npm run build:static`).
export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: siteName,
    description: siteDescription,
    start_url: '/',
    display: 'browser',
    background_color: brandVisual.backgroundColor,
    theme_color: brandVisual.themeColor,
    icons: [{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' }],
    related_applications: [
      { platform: 'webapp', url: `${RENOR_WEB_PREVIEW_URL}/manifest.webmanifest` },
    ],
    prefer_related_applications: true,
  };
}
