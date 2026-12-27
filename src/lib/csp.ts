// @polsia:framework-owned — Builds the site's Content-Security-Policy.
//
// TWO POLICIES (15 December 2026, to keep renor.app on Vercel's free CPU allowance —
// docs/static-rendering-and-csp.md has the full trade-off):
//
//   1. buildStaticCsp() — THE policy, for every route. A fixed string sent by
//      next.config.ts headers(), so pages are prerendered once at build time and served
//      from Vercel's CDN with no function invocation per page view.
//      script-src is 'self' 'unsafe-inline': Next.js streams each page's RSC payload as
//      inline <script> tags whose content differs per page and per build, so neither a
//      nonce (needs a per-request render) nor a fixed list of hashes (unknown before the
//      build) can allow them in a static header. Everything else stays locked: no
//      third-party script hosts, no eval in production, object-src 'none', base-uri,
//      form-action and frame-ancestors locked to the site.
//      Compensating control: React escapes all rendered text, and
//      tests/unit/static-rendering.test.ts allows dangerouslySetInnerHTML in ONE audited
//      file (structured-data.tsx: JSON-LD with `<` escaped).
//
//   2. buildCsp(nonce) — the strict template policy (per-request nonce + 'strict-dynamic').
//      Nothing applies it today. It was meant to run from proxy.ts on every page, but Next
//      never loaded that root proxy.ts (the app is in src/), so renor.app had no CSP at all
//      until policy 1 shipped. Use it only for a route that is rendered per request anyway,
//      from src/proxy.ts with a matcher scoped to that route.
//
// style-src allows 'unsafe-inline' in both (and carries NO nonce): Radix/shadcn primitives
// position and animate via runtime inline style attributes, which are not nonce-eligible.
// CSP spec note: a nonce on a directive makes 'unsafe-inline' IGNORED, so to allow inline
// styles we deliberately do NOT put a nonce on style-src.
//
// The posture is locked by tests/unit/csp.test.ts.

/**
 * The only origins a page may put in a frame: YouTube's privacy-enhanced player, for "Watch it
 * work" (src/components/custom/watch-player.tsx). It is loaded only when a visitor presses play
 * on a film; no page frames anything on load. Scripts stay limited to the site's own origin: a
 * frame cannot run code in the page. Without this line `default-src 'self'` blocks every frame.
 * tests/unit/csp.test.ts locks the list to exactly this one host.
 */
export const FRAME_SOURCES: readonly string[] = ['https://www.youtube-nocookie.com'];

function policy(scriptSrc: string, apiUrl: string): string {
  return `
    default-src 'self';
    script-src ${scriptSrc};
    style-src 'self' 'unsafe-inline';
    img-src 'self' blob: data: https:;
    font-src 'self' data:;
    connect-src 'self' ${apiUrl};
    frame-src ${FRAME_SOURCES.join(' ')};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Strict per-request policy: nonce + 'strict-dynamic'. For a per-request route only (see above). */
export function buildCsp(nonce: string, isDev: boolean, apiUrl = ''): string {
  return policy(`'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`, apiUrl);
}

/**
 * Static policy for every route, sent from next.config.ts headers() so pages stay static.
 * Allows inline scripts (Next's per-page RSC payload) but no third-party script host and,
 * in production, no eval.
 */
export function buildStaticCsp(isDev: boolean, apiUrl = ''): string {
  return policy(`'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`, apiUrl);
}
