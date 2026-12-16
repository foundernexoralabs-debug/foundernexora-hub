# Cloudflare readiness: renor.app first, the app later

Prepared on 16 December 2026, before any change to DNS, hosting or accounts. Nothing in this
document has been done to a live system. Every step that touches DNS, the registrar, Vercel,
Cloudflare, Supabase or an OAuth provider is the founder's, and is marked **Founder**.

**Why.** The free Vercel team is paused for Active CPU, and renor.app (this website) and
app.renor.app (the app) are both down because they share that team. The reviewer (Atlas) asked
for the public website to move first, so Renor keeps a public presence that does not depend on
the app. Supabase stays. No paid service is introduced.

**Where things stand.**

| Piece | State |
|---|---|
| Website as a static site | **Ready.** `npm run build:static` → `.static-out/`. Checked in Chromium on two servers (results in §3). |
| `_headers` and `_redirects` | **Generated** from `next.config.ts`, and a unit test keeps them equal (§3.2). |
| What Vercel serves | **Unchanged** (§3.4). |
| App API on Workers | **Studied, not ported.** Every route loads and answers on workerd with a 70-line adapter. ffmpeg is blocked, and four other changes are needed (§4). |
| Auth, OAuth, CORS, cookies | **Nothing changes** while the hostnames stay the same (§5). |
| DNS cut-over | **Founder.** renor.app is an apex domain, so the nameservers have to move to Cloudflare (§6). |

---

## 1. Terms and limits (sourced 16 December 2026)

Each line is quoted or paraphrased from the official page linked beside it, read on
16 December 2026. Re-read the pages before signing up: terms change. Cloudflare's own banner
says *"An updated version of this agreement goes into effect January 15, 2027."*

### 1.1 Commercial use

| Question | Answer | Source |
|---|---|---|
| Does the Free plan forbid commercial use? | **No clause forbids it.** The Self-Serve Subscription Agreement (which covers Free services) has no commercial-use restriction. The Website and Online Services Terms do not apply to products under that agreement. The Developer Platform terms (Workers, Pages) say *"Unlike most Cloudflare products, the Developer Platform can be used to host content."* | [Self-Serve Subscription Agreement](https://www.cloudflare.com/terms/), [Website and Online Services Terms](https://www.cloudflare.com/website-terms/) (effective 1 August 2025), [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) (last updated 14 December 2026) |
| Card data | §2.2.1(h): you may not *"process or collect personal or business credit card information on any web property that is receiving Free Services."* renor.app links out to a hosted checkout (Plug&Pay) and the app uses Stripe Checkout on stripe.com, so no card field is on a Cloudflare-served page. **Keep it that way.** | [SSA §2.2.1(h)](https://www.cloudflare.com/terms/) |
| Free services can end | §2.6: Free Services last until *"termination of the Free Service by Cloudflare in our sole discretion"*, and *"We will have no liability for any harm or damage arising out of or in connection with any Free Services."* §8 allows suspension *"at any time, with or without notice."* This is the reason for the rollback plan in §6.4. | [SSA §2.6, §8](https://www.cloudflare.com/terms/) |
| Usage burden | Developer Platform terms §1: Cloudflare *"may temporarily limit your storage and/or the number of requests"* if use would burden the network. SSA §2.2.1(c) forbids circumventing usage limits. | [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/), [SSA](https://www.cloudflare.com/terms/) |
| pages.dev names | Developer Platform terms §7: Cloudflare may rename `*.pages.dev` / `*.workers.dev` subdomains with at least a week's notice. **Custom domains are not affected.** Never link to the pages.dev address. | [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) |

### 1.2 Pages (the website)

| Limit (Free) | Value | Source |
|---|---|---|
| Static requests | *"On both free and paid plans, requests to static assets are free and unlimited."* | [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| Builds | 500 a month, 1 at a time, 20-minute timeout | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Files | 20,000 per site, 25 MiB per file. This site: **281 files, 20 MB**, largest image well under 25 MiB. | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| Custom domains | 100 per project | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |
| `_headers` | 100 rules, 2,000 characters a line. This site: **6 rules**, longest line 301 characters. | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [headers](https://developers.cloudflare.com/pages/configuration/headers/) |
| `_redirects` | 2,000 static + 100 dynamic, 1,000 characters a rule. This site: **7 static + 1 dynamic**. | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [redirects](https://developers.cloudflare.com/pages/configuration/redirects/) |
| Pages Functions | Count against the Workers Free quota (below). **This site uses none.** | [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| Overage | Static assets have no quota to exceed. | as above |

### 1.3 Workers (the app's API, later)

| Limit (Free) | Value | Source |
|---|---|---|
| Requests | 100,000 a day, reset at midnight UTC. Over it: **Error 1027**, or the Worker is bypassed if the route is set to fail open. No charge on Free. | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [pricing](https://developers.cloudflare.com/workers/platform/pricing/) |
| CPU | **10 ms per HTTP request.** Waiting on the network does not count. Over it: **Error 1102** *"Worker exceeded resource limits"*. | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Duration | *"There is no hard limit on duration for HTTP-triggered Workers."* | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Memory | 128 MB per isolate | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Subrequests | 50 per request (1,000 to Cloudflare services); 6 connections open at once | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Startup | 1 second of global-scope code | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Worker size | 64 MiB uncompressed; no compressed limit | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Request body | 100 MB on a Free zone (413 above) | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Streaming | No streaming limit; response body size not enforced | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Environment variables | 64 per Worker, 5 KB each | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| Paid plan | $5 a month minimum. **Not proposed.** | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) |

### 1.4 Node.js on Workers

From [Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/),
[node:fs](https://developers.cloudflare.com/workers/runtime-apis/nodejs/fs/) and
[node:http](https://developers.cloudflare.com/workers/runtime-apis/nodejs/http/):

- `nodejs_compat` is **on by default** for compatibility dates from 2026-08-04.
- **`child_process` is a non-functional stub.** The probe in §4.2 confirms it: `spawn` throws *"The child_process.spawn method is not implemented"*. ffmpeg cannot run.
- **`fs` is a virtual in-memory file system:**
  - `/bundle` is read-only and holds only the bundled modules;
  - `/tmp` is writable but *"unique to each request"*, and counts against the 128 MB of memory.
  - Files a Vercel function reads with `includeFiles` are not there.
- `crypto`, `buffer`, `stream`, `http`/`https`, `net`, `zlib` and `process` are listed as supported. `dns` and `tls` are partial.
- `http.createServer` works through `httpServerHandler` from `cloudflare:node`, so Node `(req, res)` handlers can run with only a thin adapter.

---

## 2. What was built (this branch)

| File | What it does |
|---|---|
| `scripts/build-static.mjs` (`npm run build:static`) | Copies the project into `.static-build/`, so the working tree is never changed, even if the build is interrupted. Removes the server-only routes, runs `next build` with `output: 'export'`, writes `_headers` and `_redirects`, and puts the result in **`.static-out/`**. |
| `scripts/cloudflare-pages.mjs` | Translates Next `headers()` and `redirects()` into Cloudflare's formats, exactly or not at all (it refuses regex segments, `has`/`missing` conditions and a second wildcard). Also holds `SERVER_ONLY_PATHS`. |
| `deploy/cloudflare-pages/_headers`, `_redirects` | Reviewed copies of the generated files. `npm run cf:generate` rewrites them. |
| `scripts/serve-static.mjs` (`npm run serve:static`) | Serves `.static-out/` with Pages' rules: clean URLs, `_redirects` before `_headers`, `404.html`, and Pages' default headers. |
| `tests/e2e/static-site.mjs` (`npm run verify:static`) | The browser check in §3.1. Set `BASE_URL` to check any running server, such as wrangler, a pages.dev preview or production. |
| `tests/unit/cloudflare-pages.test.ts`, `tests/unit/static-guide.test.ts` | 38 unit tests (§3.2). |
| `next.user-config.ts` | `NEXT_PUBLIC_RENOR_STATIC_EXPORT=1` turns on `output: 'export'`, unoptimized images and one build-time alias. Only `build:static` sets it. |
| `src/lib/business/receptionist/guide-transport.ts` / `.static.ts`, `static-guide.ts` | **The Renor Guide on a site with no server.** The panel talks to a transport module. The server build uses the API, as before. The static build swaps in a browser transport that answers in offline mode (the same `answerQuestion()` with no model) and sends reports by email with a reference number. These are the same answers and the same email route the API gives when no model or report store is configured. |
| `src/app/{opengraph-image,robots,sitemap,manifest}` | `export const dynamic = 'force-static'`. They were already static; the export requires the declaration. |

**Why `.static-out/` and not `out/`.** The export contains a `.ts` file:
`_next/static/media/orb.worker.*.ts`, and tsconfig's `**/*.ts` would type-check it. A dot
folder is skipped, as `.next` is.

**Server-only routes left out of the static site:**

| Route | On the static site |
|---|---|
| `/api/receptionist`, `/api/reports` | The Guide works in the browser instead. |
| `/api/reports/admin`, `/admin/reports` | No triage page; reports arrive by email. |
| `/health` | Not needed by Pages. |

---

## 3. Website verification (local, 16 December 2026)

### 3.1 Browser check

Build used for the check:
`NEXT_PUBLIC_APP_URL=https://renor.app SEO_INDEXABLE=true npm run build:static`, which gives
production URLs in the sitemap and an indexable robots.txt. The browser was the pre-installed
Chromium (Playwright 1.63).

| Check | `scripts/serve-static.mjs` | `wrangler pages dev` 4.160.0 (Cloudflare's own asset server, offline, no login) |
|---|---|---|
| Every sitemap route answers 200 | 19/19 | 19/19 |
| No console error, page error, failed request or same-site 4xx/5xx (desktop 1440 px and phone 390 px) | 38/38 page views | 38/38 |
| No sideways scroll at either width | pass | pass |
| Headers on pages, a JS chunk, `/opengraph-image`, `/sitemap.xml`, `/robots.txt` are exactly the Next config's (CSP, HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, CORP) | pass | pass |
| Generated OG/Twitter images typed `image/png` (Pages would otherwise send `application/octet-stream`) | pass | pass |
| 8 redirects: status and target (`/signup`, `/login` → `https://app.renor.app`, 307; `/store/:slug` → `/plugins/:slug`, 308; …) | 8/8 | 8/8 |
| Clean URLs: `/company.html` and `/company/` → 308 `/company` (as Vercel does) | pass | pass |
| `<html lang>` in the HTML file and after hydration | pass (English only; see below) | pass |
| Same-site links answer 200 | 119/119 | 119/119 |
| Links to the app are `https://app.renor.app…` | 9 distinct, all https | same |
| The Guide answers *"How much does Pro cost?"* with its *Plans* source, and a report returns a reference and an email link, with **0 requests to `/api/*`** | pass | pass |
| Missing page → 404 with the site's own page | pass | pass |

The verifier catches what it should. With the CSP line removed from a copy's `_headers`, it
failed 23 checks. With `/pricing` removed from `_redirects`, it failed 1.

**Language routes.** `claude/site-cpu`, the base of this branch, has no language routes, so the
check ran on English only. To test the static export with languages, `claude/site-languages`
was merged into a scratch copy. Its two conflicts were resolved with the language branch's
version, and the copy was not committed. Results:

- **What works.** 67 routes (48 translated) build and answer 200. 134/134 page views are clean,
  52 hreflang alternates answer 200, and 21 app links carry `?lang=`.
- **Finding for whoever integrates the two branches.** Every translated page's HTML file
  says `lang="en"`:
  - The language branch sets `<html lang>` per request (from Next's request store in
    `src/lib/locale.ts`). `claude/site-cpu` prerenders every page, so there is no request
    and the value falls back to English.
  - The browser fixes it after hydration, but crawlers and screen readers read the file
    first. The same happens on Vercel once both branches merge, so it is not specific to
    Cloudflare.
  - The language branch's own `tests/e2e/languages.mjs` fails on exactly this (24 checks),
    and so does this branch's verifier on the merge (48 HTML-file checks).
  - The fix belongs in the language lane, e.g. a `[lang]` root layout that renders `<html>`
    with its own `lang`. The hydrated value was also late on `/hi`, `/ps` and `/fa` in one of
    two runs.

**Pre-existing, also on Vercel:**

- **Orb worker shipped as TypeScript.** Turbopack ships the orb worker as a raw `.ts` media
  file (`new Worker(new URL('./orb.worker.ts', import.meta.url))`), so the worker never
  starts and the orb draws on the main thread. It fails silently, with no console error.
- **A link to a Vercel address.** One page links to `https://zero-to-proof-links.vercel.app`
  (`src/lib/business/ecosystem.ts`). It is down whenever the Vercel account that hosts it is
  down.

### 3.2 Unit tests

These are in `tests/unit/cloudflare-pages.test.ts` (30) and `tests/unit/static-guide.test.ts`
(8).

- **No drift.** The reviewed `_headers` and `_redirects` are rendered from `next.config.ts`
  itself.
  - A changed redirect or header in the Next config fails the test until
    `npm run cf:generate` runs. Both were tried: changing `/features` failed 1 test, and
    changing `X-Frame-Options` failed 2.
  - `build:static` fails as well if its own output differs.
- **Translation.**
  - Pattern mapping and named-splat renaming.
  - 307/308, as Next uses them.
  - Refusal of what Cloudflare cannot express.
  - Ordering: fixed paths move first only when no earlier pattern would catch them.
  - Cloudflare's limits, and image type detection.
- **Server-only routes.** Every `route.ts` and every `force-dynamic` page is in
  `SERVER_ONLY_PATHS`, and no public page is.
- **Static Guide.**
  - It gives the same answer as the API's offline mode, and still refuses prompt injection.
  - Reports go by email with a valid reference, invalid reports get field errors, and
    nothing calls `fetch`.
  - The panel reaches the API only through the swappable transport.

**Fail-before.** At `be443dc` (the base), both test files fail. They cannot load
`scripts/cloudflare-pages.mjs` and `static-guide.ts`, which do not exist there.

### 3.3 Project checks (this branch)

| Command | Result |
|---|---|
| `npm run lint` (Biome) | exit 0, 242 files, no fixes |
| `npm run typecheck` | exit 0 |
| `npm test` (Vitest) | **46 files, 711 tests passed** (base: 44 files, 673) |
| `npm run build` (Vercel's build) | exit 0; route table identical to the base |
| `npm run build:static` | exit 0; 32 static routes, 281 files, 20 MB |

### 3.4 What Vercel serves: unchanged

`npm run build` was compared before and after this branch:

- **Route table:** identical. The same 35 routes, with `/admin/reports`, `/api/*` and
  `/health` still dynamic.
- **Routes manifest:** identical `headers` and `redirects`.
- **Client JavaScript:**
  - 1,097,841 bytes before and 1,097,857 after (+16 bytes, from `createReference` now using
    Web Crypto).
  - The same 61 files.
  - No static-Guide code: the transport swap is a build-time alias, so the server build
    never sees the browser version.

---

## 4. App API on Workers: compatibility study (read and probed, not ported)

App worktree: `release/11-overnight`.

- **Shape.** The API is nine CommonJS handlers (`api/*.js`, `(req, res)`, Vercel helpers)
  over `api/_lib/**`.
- **Auth on every route.** `Authorization: Bearer <Supabase access token>`, checked with one
  `fetch` to `SUPABASE_URL/auth/v1/user` (network wait, not CPU).
- **No route sets or reads a cookie.**
- **CORS** comes from `api/_lib/apiSecurity.js`. It allows:
  - the same origin, from `Host` / `X-Forwarded-Host`;
  - `FOUNDERLAB_PRODUCTION_ORIGIN` and `FOUNDERLAB_ALLOWED_ORIGINS`;
  - Vercel preview hosts, by prefix or suffix.
- **Rate limits** go to Upstash Redis over REST (`fetch`), which works on Workers.

### 4.1 Per route

"Lines" counts the route and every local module it loads (static scan:
`scratchpad/api-study/analyze.mjs`). "Load" is the global-scope CPU of the module in Node 22,
which Workers caps at 1 s.

| Route | Lines / load | Node APIs | Streaming | Typical CPU work | External calls | Auth / cookies | Rating |
|---|---|---|---|---|---|---|---|
| **ai** | 14,867 / 21 ms | `crypto` (randomBytes), `Buffer`, `fs` (station notices read `docs/**` and `core/capabilities/**` at run time; Vercel `includeFiles`), **undici Agent with a guarded DNS lookup** (`publicHost.js`, SSRF guard), `net.BlockList`, `dns` | **Yes: SSE** via `res.write` (`streamUtils.js`), with a `: ping` keep-alive | Prompt assembly, provider routing, token estimates, quota and spend checks. Mostly I/O-bound; prompt assembly is **not measured** against 10 ms | OpenAI, Anthropic, Google Generative Language, Groq, xAI, OpenRouter, ElevenLabs, user-set custom endpoints, Supabase, Upstash | Bearer; `X-FounderLab-User-Keys` header (the user's own keys); no cookies | **Needs adapter**: the SSE adapter (proved in §4.2), bundle the docs and registry files as text/JSON modules, and replace the undici-Agent SSRF guard (§4.3) |
| **billing** | 7,337 / 10.5 ms | `crypto` (HMAC-SHA256, `timingSafeEqual`), `Buffer`, stream (reads the raw body) | No | Stripe webhook signature check, plan maths | Stripe API, Supabase, Upstash | Bearer; Stripe webhook is unauthenticated plus signature | **Needs adapter**: the adapter must keep the **raw body** for `/api/billing/webhook` (the probe adapter parses JSON first, which would break the signature check) |
| **deploy** | 4,145 / 4 ms | `crypto`, `Buffer` | No | Small; validates and hands off | Supabase, Upstash | Bearer | **Workers-ready with the shared adapter** (loads and answers 401 unauthenticated on workerd) |
| **oauth** | 10,596 / 11 ms | `crypto` (HMAC state, AES vault), Web Crypto, `Buffer`, undici + `dns` + `net` (MCP URL guard, loaded lazily), SSE parsing of MCP responses | Reads SSE from MCP servers; does not stream to the client | HMAC/AES per call; small | Google, Slack, GitHub, Supabase (REST and Management API), user-added MCP servers, Upstash | Bearer. The OAuth `state` is an HMAC, **not a cookie**. Redirect target: `CONNECTOR_OAUTH_REDIRECT_URI`, or `https://<host>/` | **Needs adapter**: works as-is for status, start and callback (status probed in §4.2). The MCP and GitHub proxy need the SSRF-guard replacement (§4.3) |
| **runtime** | 46,071 / 5 ms | `crypto` (randomBytes, tokens), `Buffer` | No (Mac wake/tell lines are short `fetch` calls) | Lease and job bookkeeping; small per call | Supabase REST and Realtime broadcast, Upstash | Bearer (owner), runtime tokens (Mac worker) | **Workers-ready with the shared adapter** (probed in §4.2) |
| **search** | 5,470 / 7 ms | `crypto`, undici, `dns`, `net` (public-host guard) | No | **HTML parsing of fetched pages**: must be measured against 10 ms | Brave, Tavily, Wikipedia, Hacker News, StackExchange, Open-Meteo, CoinGecko, Frankfurter, arbitrary public URLs | Bearer | **Needs adapter**: SSRF guard (§4.3), and CPU must be measured on real Workers |
| **share** | 5,188 / 4 ms | `crypto`, Web Crypto, `Buffer` | No | Small | Supabase, Upstash | Bearer | **Workers-ready with the shared adapter** |
| **tts** | 8,388 / 16 ms | `crypto`, `Buffer`, stream | **Yes: audio** (`res.write(chunk)`, `audio/mpeg`) | Small; relays bytes | ElevenLabs, Google, Supabase, Upstash | Bearer | **Needs adapter**: streamed bytes through `res.write`, which works (§4.2), but the audio path is untested |
| **youtube** | 17,696 / 78 ms | **`child_process` (ffmpeg via `ffmpeg-static`)**, `fs`, `os`, `path` (temp files), `Buffer`, streams, undici, `dns`, `net`; `ytdl-core`, `youtube-transcript` | Yes | **ffmpeg encoding, scene detection, clip rendering** | YouTube Data and Analytics APIs, Google OAuth, Supabase Storage, user render worker | Bearer; signed approvals | **Blocked** for every ffmpeg path: no `child_process` (proved in §4.2). Metadata, transcript and account actions would need the adapter. The render path moves to the browser or the founder's Mac render worker, which the route already supports |

**Rating key:**

- *Workers-ready with the shared adapter*: runs unchanged behind the adapter.
- *Needs adapter*: also needs the item named.
- *Blocked*: cannot run on Workers.

**Bundling.** All nine routes bundle for Workers. Each was built with
`wrangler deploy --dry-run` (no login, nothing uploaded):

| Route | Bundle | gzip |
|---|---|---|
| ai | 2,228 KiB | 472 KiB |
| billing | 555 KiB | 113 KiB |
| deploy | 426 KiB | 84 KiB |
| oauth | 2,034 KiB | 431 KiB |
| runtime | 1,511 KiB | 371 KiB |
| search | 1,865 KiB | 392 KiB |
| share | 470 KiB | 97 KiB |
| tts | 581 KiB | 119 KiB |
| youtube | 2,508 KiB | 534 KiB |

All are far under the 64 MiB limit. Bundling is not running: see §4.2.

### 4.2 Probe on workerd (offline)

`wrangler dev --local` 4.160.0, compatibility date 2026-11-01 with `nodejs_compat`. Supabase was
a local mock on 127.0.0.1, so no real project was touched. All nine routes were mounted,
unchanged, behind the adapter in Appendix A.

| Probe | Result |
|---|---|
| Global scope of all 9 routes on workerd | **Loads.** Every route answers; none crashes at startup. |
| Unauthenticated `POST {}` to each route | ai, billing, deploy, search, share, tts and youtube **401 `AUTHENTICATION_REQUIRED`**; runtime 503 `RUNTIME_NOT_CONFIGURED` (correct with no runtime secret); oauth 400 (no action) |
| CORS preflight from `https://app.renor.app` | **204**, with `Access-Control-Allow-Origin: https://app.renor.app`, methods and headers. oauth needs `?action=` on the preflight, as on Vercel. |
| `runtime` `{"action":"list"}` / `attention` | **200** `{"ok":true,"available":false,…}` |
| `oauth` `status` for slack, email and google-calendar, single and batch, with a Bearer token | **200** `not-configured`: auth `fetch` to the Supabase mock, the in-memory rate limit and the provider check all run |
| `oauth` with no token | **401**. From `https://evil.example`: **403 `CORS_ORIGIN_DENIED`** |
| `process.env` | Populated from `[vars]`: the handlers read `SUPABASE_URL` and the others with no change |
| SSE through `res.write` | **Streams.** Three events arrive about 400 ms apart, not buffered to the end |
| `child_process.spawn('ffmpeg')` | **Throws** *"The child_process.spawn method is not implemented"* |
| `fs` | `/tmp` write and read work within a request. `docs/changelog.md` (an `includeFiles` file) **does not exist**. `/bundle` holds 1 entry |

**CPU per request.** workerd's local observability has a `cpu_time_ms` field, but it reported
**0 for every request**, so local workerd cannot measure CPU. The same handlers were measured
in Node 22 with `process.cpuUsage()` (`scratchpad/api-study/workerd-probe/cpu-node.cjs`, the same
code with an in-process fake Supabase, 300 warm requests each):

| Request | First request on a fresh process | Warm p50 | Warm p95 | Warm max |
|---|---|---|---|---|
| runtime `list` | 0.7–0.9 ms | 0.01 ms | 0.03 ms | 0.9 ms |
| oauth `status`, 1 provider | 0.1 ms | 0.03 ms | 0.08 ms | 5.3 ms |
| oauth `status`, batch of 3 | **17.8–18.5 ms** | 0.03 ms | 0.17 ms | 1.3 ms |

The first batch `status` on a fresh process used about 18 ms of CPU. That is over the 10 ms Free
limit, and comes from lazy module loading and first-time compilation. Whether workerd charges
the same on a fresh isolate is **not verified**, because CPU can only be read on a real
Worker. Before any route moves, measure it on a free account with Workers Logs or
`wrangler tail` (CPU time per invocation). Lazy-loaded modules on the first request are the
thing to watch.

### 4.3 What a port needs

1. **One adapter, shared by all routes** (Appendix A, about 70 lines), on `httpServerHandler`.
   It must keep the raw body for the Stripe webhook, and add the Vercel helpers the handlers
   use: `req.query`, `req.body`, `req.cookies`, `res.status`, `res.json`, `res.send` and
   `res.redirect`.
2. **SSRF guard.** `publicHost.js` and the MCP URL guard pin each connection's resolved IP
   with an undici `Agent` and a custom `lookup`. Workers' `fetch` has no connect-time lookup
   hook. Replace it with:
   - a DNS-over-HTTPS resolve plus a `BlockList`-style check before `fetch`;
   - Workers' own refusal of private addresses, which must be verified, not assumed;
   - an allowlist for MCP hosts.
   This needs a security review. Do not ship it unreviewed.
3. **Files read at run time.** `docs/changelog.md`, `docs/audits/claude-code-parity.md` and
   `core/capabilities/**` must become bundled text or JSON modules (Wrangler `rules`) or
   build-time imports.
4. **ffmpeg** stays off Workers: in-browser encoding (`ffmpeg.wasm`) or the founder's Mac
   render worker (the youtube route already reports `requirement` when no worker is
   connected).
5. **Vercel-specific environment:** `VERCEL_URL`, `VERCEL_ENV`, and the preview host
   prefix/suffix lists used by CORS. Replace them with `FOUNDERLAB_ALLOWED_ORIGINS` entries
   for the pages.dev preview host.
6. **Front end on Pages.** `vercel.json` translates to `_redirects` / `_headers`:
   - the SPA fallback is native on Pages when there is no `404.html`;
   - the two API rewrites (`/api/youtube/:route*`, `/api/billing/webhook`) become Worker
     routes;
   - the old-domain redirects (`founderlab-ai01.vercel.app` → `app.renor.app`) match on
     **host**, which `_redirects` cannot express. They live on the old Vercel project or a
     Bulk Redirect.

---

## 5. Auth, OAuth, cookies, CORS and headers

**Rule: if the hostnames stay `renor.app` and `app.renor.app`, nothing in auth changes.** The
domain stays the same; only what answers for it changes.

### 5.1 Website (renor.app)

- **No auth, no cookies.** Nothing on the site sets a cookie. The Guide keeps its conversation
  in `sessionStorage`, and the theme lives in `localStorage`.
- **The site calls no app API.** CSP `connect-src 'self'`.
- **Links to the app** are plain links to `https://app.renor.app`.
- **Moving renor.app to Pages changes no Supabase, Google, GitHub, Slack or Stripe setting.**
- **Security headers** are byte-for-byte the Next config's (§3.1).
- **Pages adds three defaults.**
  - `Access-Control-Allow-Origin: *`. Public pages and assets with no credentials, so this
    is harmless. `! Access-Control-Allow-Origin` in `_headers` removes it; that was tested
    with wrangler.
  - `Referrer-Policy` and `X-Content-Type-Options`. The site's own `_headers` values replace
    these; the replacement was verified, with no duplicated values.

### 5.2 App (app.renor.app), when it moves

| Setting | Where | Keep the hostname app.renor.app | Change the hostname |
|---|---|---|---|
| Site URL | Supabase → Authentication → URL Configuration | no change (`https://app.renor.app`) | set to the new origin |
| Redirect URLs | same page | no change (`https://app.renor.app/**`). **Add** `https://*.<pages-project>.pages.dev/**` only to sign in on Pages previews | add `https://<new-host>/**` |
| Google sign-in, Authorised redirect URI | Google Cloud → Google Auth Platform → Clients | no change (`https://cxbslrsxncqlxnswrggf.supabase.co/auth/v1/callback`: Google returns to Supabase, never to Renor) | no change |
| Google, Authorised JavaScript origins | same client | no change | add the new origin |
| GitHub sign-in, Authorization callback URL | GitHub → Settings → Developer settings → OAuth Apps | no change (the Supabase callback) | no change; Homepage URL is cosmetic |
| Connector OAuth (Slack, Google Calendar/Gmail, YouTube) redirect URI | Each provider's console; app env `CONNECTOR_OAUTH_REDIRECT_URI` | no change. The redirect is `https://app.renor.app/` (derived from the request host, or the env var if set) | add `https://<new-host>/` in each provider console, or set `CONNECTOR_OAUTH_REDIRECT_URI` |
| CORS allowlist | App env `FOUNDERLAB_PRODUCTION_ORIGIN`, `FOUNDERLAB_ALLOWED_ORIGINS` | no change. Same-origin calls pass via `Host` (probed) | set `FOUNDERLAB_PRODUCTION_ORIGIN` to the new origin |
| Vercel preview CORS | `FOUNDERLAB_VERCEL_PREVIEW_HOST_SUFFIXES` / `_PREFIXES` | not used on Cloudflare | add the pages.dev preview origin to `FOUNDERLAB_ALLOWED_ORIGINS` |
| Stripe webhook endpoint | Stripe Dashboard → Developers → Webhooks | no change (`https://app.renor.app/api/billing/webhook`); the signing secret moves as a Worker secret | update the endpoint URL |
| Stripe Checkout / Portal return URLs | Derived from the request `Origin` / `FOUNDERLAB_PRODUCTION_ORIGIN` | no change | follows `FOUNDERLAB_PRODUCTION_ORIGIN` |
| Cookies | none (Supabase session in `localStorage`; Bearer tokens to the API) | none | none |
| Security headers | `vercel.json` `headers` → `_headers` | translate | translate |

The settings and current values are from `docs/google-sign-in-setup.md` and
`docs/founder-book/sign-in-providers.md` in the app repo. **Nothing was edited.** The founder
should open each page and confirm before the app moves. For the website move, none of them is
touched.

---

## 6. Website cut-over runbook

### 6.1 The constraint

- **The apex needs the nameservers on Cloudflare.** renor.app is an **apex** domain, and
  Cloudflare Pages serves an apex custom domain only when the domain is a Cloudflare zone,
  with its nameservers pointing to Cloudflare. Pages' own docs say: *"you will need to add
  your site as a Cloudflare zone"* and *"configure your nameservers to point to Cloudflare's
  nameservers"* ([custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)).
- **A subdomain could stay on Vercel DNS.** It would take a single CNAME there. That would
  bring back `www.renor.app`, but not `renor.app`.
- **The Free plan supports the zone move.** It is the "full setup", the only setup available
  on Free or Pro
  ([full setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)). The
  domain stays registered with Vercel; only the nameservers change.

### 6.2 Prerequisites

1. **Founder: check Vercel access while the team is paused (blocking).** Open Vercel →
   Domains → renor.app, and confirm three things:
   - the **Nameservers** tab can be edited;
   - the **DNS Records** tab can be read;
   - the domain is not in a transfer lock or past expiry.
   If the paused team blocks domain settings, ask Vercel support, or **Move** the domain to
   another team the founder owns (Vercel → Domains → ⋯ → Move). Moving keeps DNS records
   ([docs](https://vercel.com/docs/domains/working-with-domains/transfer-your-domain)).
2. **Founder: export every DNS record of renor.app** from Vercel (DNS Records tab, or
   `vercel dns ls renor.app`):
   - the app's record (`app.renor.app`);
   - `www`;
   - **MX, SPF, DKIM and DMARC** (email);
   - verification TXT records (Google Search Console, Bing, Supabase SMTP or a mail sender);
   - CAA.
   Keep the export: it is the rollback.
3. **Founder: check DNSSEC.** If renor.app has a DS record (`dig DS renor.app +short` shows
   one), it must be **turned off at the registrar before the nameserver change**. Otherwise
   *"Changing nameservers while DNSSEC is active can cause your domain to become
   unreachable"*
   ([full setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)).
4. **Founder: create a Cloudflare account (Free)** and enable two-factor authentication.
5. **Founder: create a Pages project** from the website's GitHub repo:
   - Build command: `npm run build:static`
   - Build output directory: `.static-out`
   - Environment variables (Production):
     - `NEXT_PUBLIC_APP_URL=https://renor.app`
     - `SEO_INDEXABLE=true`
     - `NODE_VERSION=22`
     - the same `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` values as on Vercel,
       if set
   - Optional: `SYNC_GATE=1` with `SYNC_UNREADABLE=warn`, to keep the release-sync gate on
     while the app is down (founder decision 4).
   - Production branch: the branch that holds this work after review.
6. **Verify the pages.dev deployment before any DNS change:**
   `BASE_URL=https://<project>.pages.dev npm run verify:static`. Run it after
   `npm run build:static` locally, so the sitemap matches. All checks must pass. Preview
   URLs carry `X-Robots-Tag: noindex`, which is expected.

### 6.3 Cut-over (Founder, about 30 minutes plus propagation)

1. In Cloudflare, **add a site** `renor.app`, on the Free plan. Review the imported records
   against the export, line by line, and add whatever the scan missed. **Every record except
   the website stays "DNS only" (grey cloud).** That includes the app's record (pointing to
   Vercel) and all mail records.

   | Type | Name | Content | Proxy |
   |---|---|---|---|
   | CNAME (flattened) | `renor.app` | created by Pages in step 2 (`<project>.pages.dev`) | Proxied |
   | CNAME | `www` | `<project>.pages.dev`, after adding `www.renor.app` as a custom domain in Pages; or a Redirect Rule `www` → apex | Proxied |
   | CNAME or A | `app` | **exactly what Vercel DNS has today** (Vercel shows the target in the project's Domains settings) | **DNS only** |
   | MX / TXT / CAA / … | as exported | as exported | DNS only |
   | CAA (only if CAA records exist) | `renor.app` | add `0 issue "letsencrypt.org"`, `0 issue "pki.goog"`, `0 issue "ssl.com"` (Cloudflare's CAs), keeping Vercel's | — |

2. In the Pages project → **Custom domains**, add `renor.app` (and `www.renor.app`). Add the
   domain in Pages **before** any manual CNAME: a manual record without the domain attached
   gives 522 errors ([docs](https://developers.cloudflare.com/pages/configuration/custom-domains/)).
3. At **Vercel → Domains → renor.app → Nameservers → Edit**, replace Vercel's nameservers
   with the **two Cloudflare assigned**. Copy them exactly; Cloudflare's assignments cannot
   be changed ([Vercel](https://vercel.com/docs/domains/managing-nameservers),
   [Cloudflare](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)).
4. Wait for Cloudflare's "active" email (up to 24 h; usually much less) and for the Pages
   certificate to show **Active**. `.app` is on the HSTS preload list, so the site cannot be
   reached over plain HTTP. An outage before the certificate is active is expected.

### 6.4 Verification after the switch

```sh
dig NS renor.app +short                 # Cloudflare's two nameservers
dig app.renor.app +short                # unchanged: Vercel's target
dig MX renor.app +short                 # unchanged
curl -sI https://renor.app | head -20   # 200, server: cloudflare, the CSP and HSTS lines
BASE_URL=https://renor.app npm run verify:static   # every check passes
```

Then send a test email to and from any renor.app address.

### 6.5 Rollback

Fastest first:

1. **Point the record back, within Cloudflare: minutes.**
   - Remove `renor.app` from the Pages project's custom domains.
   - Set `renor.app` to Vercel's apex record from the export (Vercel's usual apex record is
     `A 76.76.21.21`; use the exported value), **DNS only**.
   - This only helps once the Vercel team is serving again.
2. **Give the nameservers back to Vercel: up to 48 h.** Vercel → Domains → renor.app →
   Nameservers → **Restore Original Nameservers**
   ([docs](https://vercel.com/docs/domains/managing-nameservers)). Vercel DNS keeps the
   records it had, but check the DNS Records tab against the export first.
3. **If DNSSEC was on before,** turn it back on at the registrar only after the nameservers
   have settled.

The Cloudflare zone can stay in place, unused, at no cost, so step 3 of §6.3 can be repeated
later.

---

## 7. Domain recovery (the domain is registered with Vercel's registrar)

- **Who can act.** Only a **Team Owner** of the Vercel team that holds renor.app can change
  nameservers or get the transfer code. Make sure:
  - the founder is the owner;
  - two-factor authentication and its recovery codes are stored safely;
  - the account email is reachable.
- **Registrant contact.** ICANN suspends domains whose registrant email is not verified. Keep
  the registrant email current, and answer any verification email from the registrar.
- **Expiry and renewal.** Check the expiry date and auto-renew in Vercel → Domains. A paused
  team may not take payment. **The renewal is the one cost that cannot be avoided:** budget
  for it, and renew before any transfer.
- **Moving the domain within Vercel.** Domains → ⋯ → **Move** to another team or account the
  founder owns. DNS records are kept, and projects are not moved
  ([docs](https://vercel.com/docs/domains/working-with-domains/transfer-your-domain)). This
  gets the domain out of the paused team without leaving Vercel.
- **Transferring to another registrar (later; not proposed now).**
  - Domains → ⋯ → **Transfer out** shows the authorization code. Team Owners only.
  - ICANN's 60-day locks apply: after registration, after a transfer, and after a registrant
    change.
  - A transfer takes up to a week, and the receiving registrar charges a year's renewal
    ([docs](https://vercel.com/docs/domains/working-with-domains/transfer-your-domain)).
  - Separate the steps: move DNS first (§6), and transfer the registration only once the
    site is stable.
- **No glue records.** Vercel-registered domains accept only nameservers that already exist
  at the registry (no glue records). Cloudflare's assigned nameservers qualify
  ([docs](https://vercel.com/docs/domains/managing-nameservers)).

---

## 8. Risks

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Vercel's domain settings are locked while the team is paused | Unknown | Cut-over impossible | Prerequisite 1; Move the domain to another team; Vercel support |
| A DNS record is missed when the zone moves (email above all) | Medium | Lost email or verification | Export first; line-by-line review; test mail (§6.4) |
| DNSSEC left on during the nameserver change | Low if checked | Domain unreachable | Prerequisite 3 |
| App record proxied (orange) by mistake | Medium | app.renor.app breaks (Vercel certificate and host checks) | `app` record **DNS only** |
| Certificate not active at switch time (.app is HSTS-preloaded) | Medium, brief | Site unreachable for minutes to hours | Do it at a quiet hour; verify Active before announcing |
| Static Guide is offline-only | Certain | No live AI answers and no private report store on renor.app; reports go by email | Same as the API with nothing configured. A Pages Function can bring the API back later, within the Workers Free quota |
| Cloudflare ends or limits a Free service (SSA §2.6, §8) | Low | Site down | Vercel project and records kept; rollback §6.5 |
| Terms update on 15 January 2027 | Certain | Unknown changes | Re-read https://www.cloudflare.com/terms-update/ before signing up |
| Translated pages say `lang="en"` in the HTML (site-cpu plus site-languages) | Certain once merged | Search and accessibility | Fix in the language lane (§3.1) before that merge ships, on any host |
| App API CPU over 10 ms (first request, HTML parsing, prompt assembly) | Unknown | Error 1102 for that request | Measure per route on a free Worker before moving it; keep the adapter, so each route can move or move back on its own |
| SSRF guard weakened in a port | Medium if rushed | Security | Security review of §4.3 item 2 before any route that fetches user-supplied URLs moves |
| Old `*.vercel.app` links stop redirecting when Vercel is gone | Certain later | Old bookmarks 404 | Keep the Vercel project for the redirects; it needs no CPU for a redirect |

## 9. Decisions for the founder

1. **Approve the nameserver move to Cloudflare** for renor.app. Apex on Pages requires it.
   Alternatively, accept `www.renor.app` only, via one CNAME at Vercel DNS, until Vercel is
   back.
2. **www:** serve the site on both `renor.app` and `www.renor.app`, or redirect `www` to the
   apex (recommended).
3. **The Guide on the static site:** accept offline answers with email reports (built), or
   ask for a Pages Function later for live answers and the private report store. The
   function uses the Workers Free quota.
4. **The release-sync gate on Cloudflare builds:** turn it on (`SYNC_GATE=1`, with
   `SYNC_UNREADABLE=warn` while the app is down), or leave it in development mode, which
   prints but never blocks.
5. **Which branch Pages builds from,** after review: this branch merged where the
   coordinator decides.
6. **The app, later:** route-by-route with the adapter, in the order runtime → share →
   deploy → oauth → billing → tts → ai → search, with youtube rendering moving to the
   browser or Mac. This needs the CPU measurements and the SSRF review first.

## 10. Not verified

- Anything on a real Cloudflare account:
  - a Pages deploy;
  - custom domain activation;
  - certificate timing;
  - real CPU time per request (local workerd reports 0);
  - Workers' handling of private-address `fetch`.
- Whether the paused Vercel team still allows domain, nameserver and DNS changes, and whether
  Vercel DNS still answers for renor.app today. No live DNS was queried: the brief allowed
  local work and official documentation only.
- renor.app's current DNS records, DNSSEC state, CAA records and expiry date.
- The `www` behaviour on Vercel today.
- CPU of ai prompt assembly and search HTML parsing (§4.1); the audio streaming path of tts;
  the Stripe webhook through an adapter that keeps the raw body.
- Language routes on the integrated branch beyond the scratch merge in §3.1.
- Social-preview crawlers reading the OG images. The images are typed `image/png`, but no
  crawler was tried.

---

## Appendix A: the probe adapter (Vercel-style handler → Workers)

This is the code used in §4.2. It is kept here because it ran; it is not part of the website.
It is a sketch for the app port: the raw-body handling for the Stripe webhook is still to do
(§4.3 item 1).

```js
// wrangler.toml: compatibility_date = "2026-11-01", compatibility_flags = ["nodejs_compat"]
// worker.js
import { httpServerHandler } from 'cloudflare:node'
import { createApiServer } from './vercel-node-adapter.js'
import runtime from '../api/runtime.js'
import oauth from '../api/oauth.js'
export default httpServerHandler(createApiServer({ runtime, oauth }))

// vercel-node-adapter.js
const http = require('node:http')

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  const raw = Buffer.concat(chunks)
  const type = String(req.headers['content-type'] || '')
  if (raw.length === 0) return undefined
  if (type.includes('application/json')) { try { return JSON.parse(raw.toString('utf8')) } catch { return raw.toString('utf8') } }
  if (type.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(raw.toString('utf8')))
  if (type.startsWith('text/')) return raw.toString('utf8')
  return raw
}

function withVercelHelpers(req, res, body) {
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`)
  req.query = Object.fromEntries(url.searchParams)
  req.body = body
  req.cookies = Object.fromEntries(String(req.headers.cookie || '').split(';')
    .map((part) => part.split('=')).filter(([k, v]) => k && v !== undefined)
    .map(([k, ...v]) => [k.trim(), decodeURIComponent(v.join('=').trim())]))
  res.status = (code) => { res.statusCode = code; return res }
  res.json = (value) => {
    if (!res.getHeader('content-type')) res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(value)); return res
  }
  res.send = (value) => (value !== null && typeof value === 'object' && !Buffer.isBuffer(value)
    ? res.json(value) : (res.end(value), res))
  res.redirect = (a, b) => {
    const [code, location] = typeof a === 'number' ? [a, b] : [307, a]
    res.statusCode = code; res.setHeader('location', location); res.end(); return res
  }
}

function createApiServer(routes) {
  return http.createServer(async (req, res) => {
    const name = new URL(req.url, 'https://x').pathname.replace(/^\/api\//, '').split('/')[0]
    const handler = routes[name]
    if (!handler) { res.statusCode = 404; res.end('{"error":"not found"}'); return }
    try {
      withVercelHelpers(req, res, await readBody(req))
      await handler(req, res)
    } catch (error) {
      if (!res.headersSent) { res.statusCode = 500; res.end('{"error":"adapter"}') } else res.end()
    }
  })
}

module.exports = { createApiServer }
```
