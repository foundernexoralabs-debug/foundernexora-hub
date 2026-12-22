# Release sync: keeping renor.app true to the Renor app

The Renor app is the source of truth for what Renor can do. This site repeats those claims in
several places: the capability registry, What's new, the build log, the feature cards, the Renor
Guide and the structured data that search engines read. Release sync keeps all of them in step with
the release that is live on app.renor.app.

It works in two layers:

1. **Live, at request time (since 15 December 2026).** The pages that name the current release or
   show capability statuses read them from production itself, refreshed at most every six hours. Nothing
   has to be edited or redeployed for the site to name a new release.
2. **Committed, at review time.** The snapshot, the registry and What's new are updated through the
   process below, and the release gate keeps a website deploy from contradicting the app.

**The build log follows production too (19 December 2026).** The build log on the home page and
`/zero-to-proof` is written by hand (`MILESTONES` in `ecosystem.ts`). When production names a
release the log has no entry for, the pages add one on top, dated and described from production's
own `/version.json` notes (`buildLogFor` in `src/lib/business/build-log.ts`), and every release
entry links to that release's notes on What's new. So a new release reaches the hero, What's new
and the build log within six hours with no edit. Only a production read adds an entry: a release
that is merged but not live appears nowhere on the site.

## Why the live layer exists

On 15 December 2026 the founder opened renor.app on a college computer and it said "Release 8"
28 times, while production was on Release 10. Release 8 had been typed into the pages, and the
last change published to renor.app was merged on 7 December, the day before Release 9 shipped.
Nothing on the site could notice that the app had moved on, and the release gate only runs when the
site is built. The live layer removes the cause: no page types the current release any more.

## What production serves (checked 15 December 2026)

| File | Cache-Control | What the site reads |
|---|---|---|
| `https://app.renor.app/capabilities.json` | `public, max-age=0, must-revalidate` | `schema: 1`, `release { name, date }`, and every capability with `status`, `verification` and plain-words `limits`. Built by the app from `src/release/capabilities.js`. |
| `https://app.renor.app/version.json` | `no-store` | `{ id, builtAt, release, date, notes }`: the deployed commit and the live release's own notes. |
| `https://app.renor.app/manifest.webmanifest` | | The app's install manifest (`display: standalone`). |
| `https://app.renor.app/guides/install` | | The app's install guide, readable before sign-in. |

All are served with `access-control-allow-origin: *`. On that day both JSON files named
Release 10 (`2026-12-11`, app commit `bbe05e4c`), with 57 capabilities.

## The live layer

| Piece | Where | What it does |
|---|---|---|
| Reader | `src/lib/business/live-release.ts` | `readLiveRelease()` fetches both files with a 5 second limit, validates them, and returns `live` (name, date, notes, commit, manifest) or `unavailable` with the reason. It never throws. |
| Caching (ISR) | the same fetch, and `export const revalidate = 21600` with `dynamic = 'force-static'` on the pages | The fetch goes through Next's data cache with `revalidate: 21600` (six hours) and the tag `app-release`. The home page, What's new and Capabilities export the same `revalidate`, so they are rendered at build time and refreshed at most once every six hours. Production is never asked once per visit. Six hours, not one (16 December 2026): each regeneration is a function run on the free team's Fluid CPU; at most 12 a day across the three pages instead of 72. A redeploy names a new release at once. |
| Honest fallback | `currentReleaseName()` | Only a production read gives a release name. When production cannot be read (paused deployment, timeout, an unexpected body), the pages name **no** release. The committed snapshot is never shown as the current release. |
| Home | `src/app/(setup)/page.tsx` | The hero pill says "Release N is live · What's new" from production, or "What's new in Renor" when production cannot be read. |
| What's new | `src/app/(custom)/renor/whats-new/page.tsx`, `whatsNewEntries()` in `releases.ts` | Marks "Live now" only on the release production names. A release production names that `releases.ts` does not list yet is shown on top in the app's own words (its `/version.json` notes). |
| Capabilities | `src/app/(custom)/renor/capabilities/page.tsx`, `capWithProduction()`, `unlistedAppCapabilities()` | Each status is capped at what production says now, so a release that lowers a status shows lowered before the registry is edited. What production lists that the registry does not describe yet is shown under "Also in Release N", in the app's words, with its first limit. `NOT_ANNOUNCED` holds back what the site deliberately does not announce (the YouTube channel connection). When production cannot be read, the page says the statuses are as last checked, and names no release. |
| Captions | `src/lib/business/workspace-story.ts` | Screenshots carry their capture date ("captured 4 December 2026"), not a release: a release beside a picture read as "the release live now". |
| Guide | `src/lib/business/receptionist/knowledge.ts` | Says which release's notes the site has, and that What's new marks the live one; it does not claim a release is live. |
| Tests | `tests/unit/live-release.test.tsx` | A stale snapshot can't be shown as current; a fetch failure gives the honest fallback; the capability list and statuses render from production's data; the pages are ISR, not per visit. |

The committed registry still says what each line means; the live layer only ever lowers a status
or adds what production lists, so the site can never claim more than the app.

## The committed layer

### The pieces

| Piece | Where | What it does |
|---|---|---|
| App manifest | `https://app.renor.app/capabilities.json` (schema 1) | Built by the app from `src/release/capabilities.js`. Gives the release name and, for each capability id, its status (`live`, `preview` or `planned`), its evidence and the release it arrived in (`since`). Until the app serves it, `/version.json` gives the release name. |
| Snapshot | `src/lib/business/app-capabilities.snapshot.json` | A committed copy of the manifest for the release that is live. Its `source` block says how it was made. |
| Registry | `src/lib/business/capabilities.ts` | What the site claims. Each line names the app ids it stands for in `appIds`. `CAPABILITIES_CHECKED` names the release it was checked against. |
| Comparison | `src/lib/business/app-sync.ts` | Pure rules: the site never claims more than the app, never under-claims something verified in production, and names the same release. |
| Unit test | `tests/unit/app-sync.test.ts` | Fails on any contradiction between the registry, What's new and the snapshot. |
| Live check and release gate | `scripts/check-app-sync.mjs` | Compares production's manifest with the snapshot. It reports one of three outcomes: in step, drift, or unreadable. It runs before every `npm run build` and warns. On a production build it is the release gate (below). |
| Snapshot update | `scripts/sync-app-snapshot.mjs` (`npm run sync:app-snapshot`) | Saves production's `/capabilities.json` over the snapshot, exactly as served, with its address, the app's `/version.json` id and the time. It refuses until the app serves the manifest. |
| Gate tests | `tests/unit/app-sync-gate.test.ts` | Cover all three outcomes, both modes, and the real script against a local app. |
| Next-release switch | `src/lib/business/release-9.ts` | Release 9, prepared ahead behind one switch; on since 8 December 2026 (`RELEASE_9_LIVE_ON = '2026-12-08'`). |

### The release gate

The website and the app ship separately, so publication has to wait for the site to agree with
the app. The check behaves differently by build:

| Build | Mode | In step | Drift (app readable, differs) | Unreadable (neither endpoint read) |
|---|---|---|---|---|
| Local, CI on pull requests, Vercel previews | development | pass | warn, pass | warn, pass |
| `VERCEL_ENV=production`, `--gate`, `SYNC_GATE=1` or `SYNC_STRICT=1` | release gate | pass | **fail, exit 1** | **fail, exit 2** |
| Release gate with `SYNC_UNREADABLE=warn` | release gate, known app outage | pass | **fail, exit 1** | pass, printed as unchecked |

**What counts as drift:**
- a different release name;
- a capability that is new, gone, or whose status or evidence changed;
- once the app serves `/capabilities.json`, a snapshot whose `source.kind` is not `production`. This means a snapshot filtered by hand never passes the gate against a manifest the app serves itself.

**What gates renor.app.** Vercel's Git integration publishes renor.app. Every push to `main`
starts a production build, and that build runs `npm run build`. Its `prebuild` is
`node scripts/check-app-sync.mjs`, and with `VERCEL_ENV=production` it runs as the release gate.
If the gate fails, the build fails, nothing is promoted, and the site already live stays as it is.
On 6 December 2026, the production build of `40a13cd3` (deployment
`dpl_5eGCCSQTqFE9we4iQN5kG7MERrdS`) logged `App sync (release gate): … In step (release name only)`
before `next build`. `SYNC_UNREADABLE` is a Vercel project environment variable. It is unset by
default, and the founder sets it to `warn` only for a known app outage.

**One publisher.** Vercel's Git integration is the only path to production. No GitHub workflow
deploys. The old `.github/workflows/deploy.yml` never deployed, because the repository had no
`VERCEL_TOKEN` secret, and every run since 31 October 2026 failed. It was removed on 6 December
2026 rather than given a token: one publisher means one production credential, one status signal,
and no two deployments racing. `tests/unit/app-sync-gate.test.ts` holds this. It checks that no
workflow publishes, and that the production build's `prebuild` is the gate and fails on drift.

**Rollback.** Promote the previous production deployment in Vercel (Instant Rollback). Nothing in
this repository has to change, and the gate does not run on a rollback because nothing is built.

Development builds never fail on the app's state, so an app outage does not block ordinary work.

### The process, for every app release

1. **The app ships.** A release is merged to the app's main branch and deployed. After that,
   `/version.json` (and `/capabilities.json`, once the app serves it) names the new release.
2. **The live check shows drift.** `npm run check:app-sync`, or any website build, prints the new
   release name and every capability that is new, changed status or changed evidence. From this
   point the release gate refuses to publish renor.app until the site is updated.
3. **Update the snapshot.** Run `npm run sync:app-snapshot`. It saves production's
   `/capabilities.json` exactly as served, with `source: { kind: 'production', url, appVersion,
   fetchedAt }`. Never hand-edit a production snapshot. A manifest built from an unreleased branch
   is only for preparing a release behind its switch: filter it with `manifestAt()` and say so in
   `source`. The gate rejects such a snapshot once the app serves its own manifest.
4. **Update the site in the same change.**
   - Set `CAPABILITIES_CHECKED` to today and the new release name.
   - Add the release to What's new (`releases.ts`) in the app's own words, from its
     `src/release/whatsNew.js`.
   - Add a build-log entry (`ecosystem.ts`).
   - Give new capabilities a line with `appIds`, and move statuses where the app moved them.
   - If the release was prepared behind a switch, set the switch to the date it went live
     instead, and fold its content in.
5. **Run the tests.** `npx vitest run` must pass. `app-sync.test.ts` fails until the snapshot, the
   registry and What's new name the same release and agree on every status. `release-9.test.tsx`
   (or the next release's equivalent) checks that the switch renders everything when it is on, and
   nothing when it is off.
6. **Publish through the gate.** The merge to `main` starts Vercel's production build, whose
   `prebuild` runs the gate. Its build log must show "In step (every capability)" once the app
   serves its manifest; until then it shows "In step (release name only)".

### Rules for statuses

- **Errors:** a site status higher than the app's; a usable site line for an app id the live
  release does not have; a site line below an app capability that is `verified-production`; or a
  different release name. Each one fails the test.
- **Warnings:** the site is more careful than the app. For example, the site says `preview` where
  the app says `live` with only `tests-only` or `partial` evidence. Reviewed on the next release.
- **Proof** (since 16 December 2026). Live no longer means "has passed a real run": six lines the
  site called live had only tests or a partial run behind them. Live means in the app for
  everyone, and beside every line is its proof, read from the app's own `verification` record
  (`src/lib/business/proof.ts`; the weakest record when a line stands for several app ids). The
  capabilities page and the home page show a ledger of all app capabilities by proof.
- **Notes:** an app capability the site does not mention, or a site line with no app id. These are
  informational.

## Today (15 December 2026)

- Production is **Release 10** (app commit `bbe05e4c`, live since 11 December 2026). Release 11 is
  in integration and is not on production.
- The app serves `/capabilities.json`, so the snapshot is production's own manifest
  (`source.kind: 'production'`), written by `npm run sync:app-snapshot` on 15 December 2026.
  The hand-filtered Release 8 snapshot is gone.
- Release 9's switch is on (`2026-12-08`), Release 10 is in What's new and the build log, and
  `CAPABILITIES_CHECKED` names Release 10. `npm run check:release-gate` reports
  "In step (every capability)".
- Pages read the live release from production (above), so when Release 11 reaches production the
  site names it within six hours, before anyone edits this repository. The committed layer is then
  updated by the process above, and the release gate holds website deploys until it is.

## Links never dead-end

**Link health** (`scripts/check-links.mjs`, `npm run check:links`). Crawls the site from `/` and
`/sitemap.xml`, follows every internal link, checks every `#fragment` names an element on its page,
and checks every link into `https://app.renor.app` once. Any answer other than 2xx or 3xx fails it,
listed with the pages that link there. Other external links are counted, not checked.

- CI (`.github/workflows/ci.yml`, "Link health"): after the build, against `next start` on the
  runner, with `--skip-app`: the site's own links and fragments only. A change to this site cannot
  fix a paused app, so the app's state must not fail every pull request (16 December 2026).
- Daily (`.github/workflows/link-health.yml`, 06:17 UTC, and on demand): against production
  renor.app, app links included. Read-only, on GitHub's included Actions minutes; a failed run
  emails the watchers. This is where a paused app is caught.
- Tests: `tests/unit/link-health.test.ts`, against two local servers (a site and an app).

**At the moment of the click** (`src/components/custom/app-link-guard.tsx`, mounted once in
`global-mounts.tsx`). Every link into the app, on every page, is checked from the visitor's browser
before it is followed: the browser loads the app's own `/favicon.svg` with a fresh query string
(`src/lib/business/app-reachability.ts`). Hovering or focusing a link starts the check, so the
click usually opens the app at once. If the icon does not load within 3.5 seconds (a paused
deployment answers 503), a designed message says "Renor is briefly unavailable.", with
**Try again** and **Open anyway** (a direct link), and it looks again every 20 seconds while open,
saying when Renor is back. If the app answered but the browser's pop-up blocker held the new tab
(common on phones after an asynchronous check), it says "Renor is ready." with the link; it never
says "back" about an app that was never away. The check is an image, not `fetch()`, because the site's
Content-Security-Policy allows images from any https origin but connections only to itself, and
it needs no server function. New-tab and new-window clicks are left to the browser. Tests:
`tests/unit/app-reachability.test.tsx`.

## Install the app, not the website

Until 15 December 2026 both addresses could be installed: this website, whose manifest said
`display: standalone`, and the app. The founder used the browser's "install this site" on
renor.app and got a copy of the website in an app window, which looked different and lower in
quality than Renor, did not sign in and did not keep any work. Two installable surfaces with one
name confused the person who built them, so they would confuse everyone.

Now there is one:

- `src/app/manifest.ts` asks for an ordinary tab (`display: 'browser'`), so browsers no longer offer
  to install renor.app as an app, and names the real app in `related_applications`
  (`https://app.renor.app/manifest.webmanifest`). The file is framework-owned; this is a deliberate,
  documented local change, held by `tests/unit/install-surface.test.ts` so a template upgrade that
  reverts it fails the tests.
- **Install Renor** is in the Renor menu and the footer, at `/renor/install` (and `/install`). The
  page explains the difference and sends people to the app's own install guide,
  `https://app.renor.app/guides/install`, which detects the device and shows its steps.
