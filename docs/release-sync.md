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
| Live check | `scripts/check-app-sync.mjs` (`npm run check:app-sync`) | Compares production's manifest with the snapshot and prints any drift. It runs before every `npm run build`, so before every Vercel build, and it never fails the build unless `SYNC_STRICT=1`. |
| Next-release switch | `src/lib/business/release-9.ts` | The app's next release, prepared ahead. `RELEASE_9_LIVE_ON = null` keeps all of it off. |

## The process, for every app release

1. **The app ships.** A release is merged to the app's main branch and deployed. After that,
   `/version.json` (and `/capabilities.json`, once the app serves it) names the new release.
2. **The live check shows drift.** The next website build, or `npm run check:app-sync`, prints the
   new release name and every capability that is new, changed status or changed evidence.
3. **Update the snapshot.** Save production's `/capabilities.json` over
   `app-capabilities.snapshot.json`. Never use a manifest built from an unreleased branch without
   filtering it to the live release. `manifestAt()` in `app-sync.ts` drops capabilities whose
   `since` is later, and the `source` block must then say so.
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
6. **Check production.** After the website deploys, `SYNC_STRICT=1 npm run check:app-sync` should
   print "In step".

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
