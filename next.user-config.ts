// @polsia:user-owned — your Next.js customizations, merged into next.config.ts by the
// framework. Edit freely (no slot markers). next.config.ts stays framework-owned: don't
// put security headers / CSP / a full `images` block here.
import type { NextConfig } from 'next';

type RemotePatterns = NonNullable<NonNullable<NextConfig['images']>['remotePatterns']>;

/** Remote hosts you load <Image> from. e.g. { protocol: 'https', hostname: 'images.unsplash.com' } */
export const userRemotePatterns: RemotePatterns = [];

type Redirects = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>;

/** The Renor app's own address (src/lib/business/capabilities.ts RENOR_APP_ADDRESS). */
const RENOR_APP = 'https://app.renor.app';

/**
 * Addresses people type or guess that have no page of their own (the 4 December 2026 audit found
 * each returning 404). Temporary (307), so a page added at one of them later takes over cleanly.
 * Sign-up and sign-in live in the Renor app, not on this site. tests/unit/redirects.test.ts checks
 * these entries.
 */
function commonPathRedirects(): Redirects {
  return [
    { source: '/pricing', destination: '/renor/plans', permanent: false },
    { source: '/changelog', destination: '/renor/whats-new', permanent: false },
    { source: '/features', destination: '/renor/capabilities', permanent: false },
    { source: '/install', destination: '/renor/install', permanent: false },
    { source: '/signup', destination: RENOR_APP, permanent: false },
    { source: '/login', destination: RENOR_APP, permanent: false },
  ];
}

/**
 * Permanent (308) redirects for moved pages, so old links and bookmarks keep working.
 * The store moved from /store to /plugins on 22 October 2026 when it became the Renor
 * Plugin Store. tests/unit/plugins.test.ts checks these entries.
 * The build-in-public series is spelled Zero to Proof: its page moved from the misspelt
 * /zero-to-prove on 31 October 2026. tests/unit/renor-brand.test.tsx checks that entry.
 */
export const userRedirects: Redirects = [
  { source: '/store', destination: '/plugins', permanent: true },
  { source: '/store/:slug', destination: '/plugins/:slug', permanent: true },
  { source: '/zero-to-prove', destination: '/zero-to-proof', permanent: true },
  ...commonPathRedirects(),
];

/**
 * Static export: plain files for a host that runs no server code (Cloudflare Pages). Only
 * `npm run build:static` (scripts/build-static.mjs) sets NEXT_PUBLIC_RENOR_STATIC_EXPORT=1, and it
 * builds a staged copy without the server-only routes. Vercel never sets it, so what Vercel
 * builds and serves is unchanged. headers() and redirects() still run in this mode: Next writes
 * them to its routes manifest, and the static build turns them into Cloudflare's _headers and
 * _redirects files (scripts/cloudflare-pages.mjs). docs/CLOUDFLARE-READINESS.md has the plan.
 */
export const staticExport = process.env.NEXT_PUBLIC_RENOR_STATIC_EXPORT === '1';

/** Image options merged into next.config.ts `images`: a static host has no image optimizer. */
export const userImageOptions: NonNullable<NextConfig['images']> = staticExport
  ? { unoptimized: true }
  : {};

/**
 * Server code the static build swaps for a browser version (same exports, no API behind it).
 * Keys are import specifiers exactly as written in the source.
 */
export const staticExportAliases: Record<string, string> = {
  '@/lib/business/receptionist/guide-transport':
    './src/lib/business/receptionist/guide-transport.static.ts',
};

const staticExportOptions: NextConfig = staticExport
  ? {
      output: 'export',
      turbopack: {
        resolveAlias: staticExportAliases,
        // The staged copy lives inside the repo and uses the repo's node_modules.
        ...(process.env.RENOR_STATIC_ROOT ? { root: process.env.RENOR_STATIC_ROOT } : {}),
      },
    }
  : {};

/** Package-level Next options (transpilePackages, experimental.optimizePackageImports, …). */
export const userNextConfig: NextConfig = {
  ...staticExportOptions,
  async redirects() {
    return userRedirects;
  },
};
