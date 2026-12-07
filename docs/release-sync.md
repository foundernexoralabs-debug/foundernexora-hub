# Release sync: keeping renor.app true to the Renor app

The Renor app is the source of truth for what Renor can do. This site repeats those claims in
several places: the capability registry, What's new, the build log, the feature cards, the Renor
Guide and the structured data that search engines read. Release sync keeps all of them in step with
the release that is live on app.renor.app.

## The pieces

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
| Next-release switch | `src/lib/business/release-9.ts` | The app's next release, prepared ahead. `RELEASE_9_LIVE_ON = null` keeps all of it off. |

## The release gate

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

## The process, for every app release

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

## Rules for statuses

- **Errors:** a site status higher than the app's; a usable site line for an app id the live
  release does not have; a site line below an app capability that is `verified-production`; or a
  different release name. Each one fails the test.
- **Warnings:** the site is more careful than the app. For example, the site says `preview` where
  the app says `live` with only `tests-only` or `partial` evidence. This matches the site's
  definition of live, which needs a real run, and it is reviewed on the next release.
- **Notes:** an app capability the site does not mention, or a site line with no app id. These are
  informational.

## Today (4 December 2026)

- Production is **Release 8** (app commit a6c6c8ce, live since 30 November 2026).
- The app does not serve `/capabilities.json` yet (404), so the live check falls back to
  `/version.json`.
- The snapshot was generated from the app's manifest builder on `lane/r9-capmanifest` at
  39f40b26. It was then filtered to Release 8, which left out `chat.key-card`, `code.plan-first`
  and `youtube.channel-connect`. Statuses and evidence are as of that Release 9 build.
- Release 9 (draft PR 252) is prepared behind `RELEASE_9_LIVE_ON = null` and is not advertised.

## Replacing the hand-filtered snapshot (plan)

Release 9 serves `/capabilities.json`; Release 8 does not. When Release 9 is live on app.renor.app:

1. Run `npm run sync:app-snapshot`. The snapshot becomes production's manifest, with the app's
   commit (`appVersion`) and the time. The hand-filtered Release 8 file and its `omitted` list are
   gone.
2. In the same change, set `RELEASE_9_LIVE_ON` to the day it went live, and set
   `CAPABILITIES_CHECKED` to Release 9. Move each registry status to where the app's manifest puts it.
3. Run `npx vitest run`. `app-sync.test.ts` then checks the production source: its address, a
   40-character app commit and the fetch time.
4. Merge to `main`. The gate compares every capability with production, and publishes only if
   the site is in step.

Until that change is made, the gate refuses to publish renor.app once Release 9 is live, by design.
Release 8 stays published in the meantime.
