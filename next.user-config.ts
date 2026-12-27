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

/** Package-level Next options (transpilePackages, experimental.optimizePackageImports, …). */
export const userNextConfig: NextConfig = {
  async redirects() {
    return userRedirects;
  },
};
