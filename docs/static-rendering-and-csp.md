# Static rendering and the Content-Security-Policy

On 15 December 2026 the free Vercel team that hosts renor.app reached 100% of its 4 hours of
Fluid Active CPU for the rolling 30 days. This website used 32 minutes (13.3%) of it. Nothing
on the site needs a server per page view, yet every page was rendered on a server for every
visitor. This change makes every public page static, and ships a real CSP.

## What made every page dynamic

`src/app/layout.tsx` read the request headers (`await headers()`) to pick up a per-request
CSP nonce. A request-time API in the root layout makes every route under it dynamic, so all
20 public HTML routes were server-rendered per request and sent `Cache-Control: private,
no-store`. Vercel answered each page view, and each client-side navigation, with a function
invocation, and nothing was cached on the CDN (`x-vercel-cache: MISS` on renor.app).

The nonce did not even reach the page. `proxy.ts` sits at the repository root, but the app
lives in `src/app`, and Next.js looks for the proxy beside `app/`, in `src/`. Turbopack
compiles the root file, but the build never registers it (the proxy manifests are empty),
so it never ran. On 15 December 2026 renor.app served **no Content-Security-Policy header
at all**, and its HTML carried no `nonce` attribute. The layout's header read cost CPU on
every view and bought nothing.

## What changed

| Piece | Before | After |
|---|---|---|
| Root layout | `await headers()` for the nonce | Reads nothing from the request |
| Public pages | Dynamic (ƒ), rendered per request | `export const dynamic = 'force-static'`, prerendered at build (○ / ●) |
| CSP | Meant to come from `proxy.ts`; never sent | One fixed header for every route from `next.config.ts` `headers()` (`buildStaticCsp`) |
| `proxy.ts` | Matched every page, never ran | Kept for the Polsia ownership map; does nothing; matcher narrowed to `/admin/:path*` |
| Static files and metadata routes | Were outside the proxy anyway (it never ran) | Same: static, CDN-served |

Still dynamic, on purpose: `/admin/reports` (private triage, reads its access key per
request), `/api/receptionist`, `/api/reports`, `/api/reports/admin` and `/health`.

### Route table (`next build`)

Before (`9b272f9`):

```
┌ ƒ /                        ├ ƒ /plugins                 ├ ƒ /renor/capabilities
├ ƒ /_not-found              ├ ƒ /plugins/[slug]          ├ ƒ /renor/integrations
├ ƒ /accessibility           ├ ƒ /privacy                 ├ ƒ /renor/plans
├ ƒ /company                 ├ ƒ /projects                ├ ƒ /renor/whats-new
├ ƒ /contact                 ├ ƒ /renor                   ├ ƒ /terms
├ ƒ /launch-kit              ├ ƒ /renor/billing           └ ƒ /zero-to-proof
├ ƒ /launch-kit/storyboard
```

After:

```
┌ ○ /                        ├ ○ /plugins                 ├ ○ /renor/capabilities
├ ○ /_not-found              ├ ● /plugins/[slug] (2)      ├ ○ /renor/integrations
├ ○ /accessibility           ├ ○ /privacy                 ├ ○ /renor/plans
├ ○ /company                 ├ ○ /projects                ├ ○ /renor/whats-new
├ ○ /contact                 ├ ○ /renor                   ├ ○ /terms
├ ○ /launch-kit              ├ ○ /renor/billing           └ ○ /zero-to-proof
├ ○ /launch-kit/storyboard
```

The metadata routes (`robots.txt`, `sitemap.xml`, `manifest.webmanifest`, icons and Open
Graph images) were static before and stay static.

## The CSP, and the trade-off

The policy now sent on every route (`buildStaticCsp` in `src/lib/csp.ts`):

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' blob: data: https:; font-src 'self' data:; connect-src 'self';
frame-src https://www.youtube-nocookie.com;
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
upgrade-insecure-requests
```

(`connect-src` also lists `NEXT_PUBLIC_API_URL` when set; development adds `'unsafe-eval'`.)

**Why `frame-src` names one host (19 December 2026).** "Watch it work" (home page and
`/zero-to-proof`) plays real films from the Zero to Proof channel. Each film's cover is a
picture kept on this site, so a page load requests nothing from YouTube. When a visitor presses
play, the cover is replaced by YouTube's privacy-enhanced player, served from
`www.youtube-nocookie.com`, in a frame. Without a `frame-src` line, `default-src 'self'` blocks
every frame, so that one host is allowed and nothing else: not `youtube.com` (the player that
sets cookies before play), no wildcard. No script host is added: a frame runs in its own
origin and cannot run code in the page. `tests/unit/csp.test.ts` locks the list
(`FRAME_SOURCES` in `src/lib/csp.ts`) to exactly this host. If the line is ever lost (a
template upgrade re-stamps `csp.ts`), the films still work through the "Watch on YouTube"
link beside each one; only the in-page player stops.

**Why `script-src` allows inline scripts.** Next.js streams each page's React Server
Components payload as inline `<script>` tags whose content differs per page and per build.
A static header cannot allow them by nonce, because a nonce needs a server render per
request (the very cost being removed). It cannot list their hashes either, because the
hashes are unknown until the build has run and `next.config.ts` headers are fixed before
it. The remaining choice for a static site is `'unsafe-inline'`.

**What that gives up**, compared with the strict nonce policy the template intended: if an
attacker could inject HTML into a page, an inline `<script>` in it would run. A nonce
policy would block it.

**What still holds:**
- No script from any other host can load (`script-src 'self'`), so an injected
  `<script src="https://…">` is blocked; no `eval` in production; no plugins
  (`object-src 'none'`); no `<base>` hijack; forms post only to the site; no framing.
- There is nothing to inject into. Every page is built from this repository at build time,
  and React escapes all rendered text. The only raw-HTML sink is the JSON-LD in
  `src/components/custom/structured-data.tsx`, built from constants with `<` escaped.
  `tests/unit/static-rendering.test.ts` fails if `dangerouslySetInnerHTML` appears in any
  other file.
- Visitor input (the Renor Guide, report forms, the admin triage) is rendered by React as
  text, never as HTML.

**Net effect on live security:** renor.app goes from no CSP to this policy, so the live site
is safer than before, while not as strict as the nonce policy the template described.

If a route ever needs a strict nonce (a page rendered per request that shows untrusted
HTML), add `src/proxy.ts` with a matcher for that route only and use `buildCsp(nonce)`.
Never match every page: each matched page view is a function invocation.

## Keeping it static

`tests/unit/static-rendering.test.ts` fails when:
- the root layout reads `headers()`, `cookies()`, `draftMode()`, `connection()` or
  `searchParams`, or passes a nonce;
- a public page lacks `force-static` (or `revalidate`), or says `force-dynamic`;
- any page, layout or shared component calls a request-time API;
- `src/proxy.ts` (or `src/middleware.ts`) appears, or the root proxy matches more than
  `/admin/*`;
- the CSP header stops being the fixed `buildStaticCsp` policy for every route.

Values on a prerendered page are fixed at build time. The footer year is the build's year
until the next deploy (the span carries `suppressHydrationWarning`, so a visit on New Year's
Day shows no hydration error).

## Pages whose data changes: use ISR, not dynamic rendering

When a page needs live data (for example the release-sync work reading the app's release
manifest), keep `force-static` and add incremental static regeneration:

```ts
export const dynamic = 'force-static';
export const revalidate = 21600; // regenerate at most once every six hours
```

or fetch with `fetch(url, { next: { revalidate: 21600 } })`. Keep the interval long: each
regeneration is a function run (the release pages use six hours, `LIVE_RELEASE_REVALIDATE`). The page is still served from
the CDN; Vercel regenerates it in the background at most once per interval, whatever the
traffic. Do not use `force-dynamic`, `cookies()`, `headers()` or `searchParams` on a public
page.

## Checking it after deploy

```
curl -sI https://renor.app/ | grep -iE 'content-security-policy|x-vercel-cache|cache-control'
```

Expect the CSP header, `x-vercel-cache: HIT` (or `PRERENDER` on the first request after a
deploy), and no `private, no-store`. In Vercel, Observability → Functions should no longer
list page routes, only `/api/*`, `/admin/reports` and `/health`.
