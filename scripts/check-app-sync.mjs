#!/usr/bin/env node
// @polsia:user-owned — release sync, live side: compare the app's capability manifest on
// production with the snapshot committed to this site. On a release build it is a gate.
//
// Three outcomes, always reported apart:
//   in step     the app is readable and matches the committed snapshot
//   drift       the app is readable and differs (release, a capability, its status or evidence,
//               or the snapshot is not production's own manifest while the app serves one)
//   unreadable  neither /capabilities.json nor /version.json could be read
//
// Two modes:
//   development (default: local builds, CI on pull requests, Vercel previews)
//     prints the outcome and never fails, so an app outage never blocks ordinary work.
//   release gate (`--gate`, SYNC_GATE=1, SYNC_STRICT=1, or VERCEL_ENV=production)
//     drift      → exit 1: the site would publish claims the live app contradicts.
//     unreadable → exit 2, unless SYNC_UNREADABLE=warn is set for a known app outage, which is
//                  printed. Nothing can be checked, so by default the gate does not pass.
//
//   npm run check:app-sync        runs before every `npm run build`: development mode, and the
//                                 release gate on Vercel's production build of renor.app
//   npm run check:release-gate    the release gate by hand (deploy.yml runs it too)
//   APP_URL=https://… …           check another deployment (a preview, say)
//
// The site-side rules (registry vs snapshot) are in tests/unit/app-sync.test.ts; the process is
// docs/release-sync.md. The gate's own cases are in tests/unit/app-sync-gate.test.ts.
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

/** One line to standard output. */
const print = (line = '') => process.stdout.write(`${line}\n`);

const TIMEOUT_MS = 8000;
const DEFAULT_SNAPSHOT = new URL(
  '../src/lib/business/app-capabilities.snapshot.json',
  import.meta.url,
);

export const OUTCOME = Object.freeze({
  IN_STEP: 'in-step',
  DRIFT: 'drift',
  UNREADABLE: 'unreadable',
});
export const EXIT = Object.freeze({ OK: 0, DRIFT: 1, UNREADABLE: 2 });

/** Is this run the release gate? Production builds always are. */
export function gateModeFor(env = {}, argv = []) {
  if (argv.includes('--gate')) return true;
  if (env.SYNC_GATE === '1' || env.SYNC_STRICT === '1') return true;
  return env.VERCEL_ENV === 'production';
}

/** What the gate does when the app cannot be read: 'fail' (default) or 'warn' (explicit). */
export function unreadablePolicyFor(env = {}) {
  return env.SYNC_UNREADABLE === 'warn' ? 'warn' : 'fail';
}

/** A JSON reader for one app origin: `{ status, body }`, `body` null when missing or not JSON. */
export function jsonReader(appUrl, fetchImpl = fetch) {
  const origin = String(appUrl).replace(/\/+$/, '');
  return async (path) => {
    try {
      const response = await fetchImpl(`${origin}${path}`, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return { status: response.status, body: null };
      const type = response.headers.get('content-type') || '';
      if (!type.includes('json')) return { status: response.status, body: null };
      return { status: response.status, body: await response.json() };
    } catch (error) {
      return {
        status: 0,
        body: null,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  };
}

/** Drift between the live manifest and the committed snapshot, as plain lines. */
export function manifestDrift(live, snapshot) {
  const drift = [];
  if (live.release?.name !== snapshot.release?.name)
    drift.push(`release: app "${live.release?.name}", snapshot "${snapshot.release?.name}"`);
  const before = new Map(snapshot.capabilities.map((c) => [c.id, c]));
  const after = new Map((live.capabilities || []).map((c) => [c.id, c]));
  for (const [id, capability] of after) {
    const old = before.get(id);
    if (!old) drift.push(`new in the app: ${id} (${capability.status})`);
    else if (old.status !== capability.status)
      drift.push(`status: ${id} ${old.status} -> ${capability.status}`);
    else if (old.verification?.state !== capability.verification?.state)
      drift.push(`evidence: ${id} ${old.verification?.state} -> ${capability.verification?.state}`);
  }
  for (const id of before.keys()) if (!after.has(id)) drift.push(`gone from the app: ${id}`);
  return drift;
}

/**
 * Compare the app with the snapshot. `read(path)` returns `{ status, body, error? }`.
 * Returns the outcome, the drift lines, what was read and plain notes for the log.
 */
export async function evaluateAppSync({ read, snapshot }) {
  const notes = [];
  const manifest = await read('/capabilities.json');
  if (manifest.body?.schema === 1 && Array.isArray(manifest.body.capabilities)) {
    const drift = manifestDrift(manifest.body, snapshot);
    // Once the app serves its manifest, the snapshot must be that manifest, not one filtered by hand.
    if (snapshot.source?.kind !== 'production')
      drift.push(
        `snapshot: made "${snapshot.source?.kind ?? 'unknown'}", not from production; replace it with npm run sync:app-snapshot`,
      );
    return {
      outcome: drift.length ? OUTCOME.DRIFT : OUTCOME.IN_STEP,
      drift,
      via: 'capabilities',
      notes,
    };
  }
  notes.push(
    `/capabilities.json not served (${manifest.status || manifest.error}); checking /version.json.`,
  );
  const version = await read('/version.json');
  if (typeof version.body?.release === 'string') {
    const drift =
      version.body.release === snapshot.release?.name
        ? []
        : [`release: app "${version.body.release}", snapshot "${snapshot.release?.name}"`];
    return {
      outcome: drift.length ? OUTCOME.DRIFT : OUTCOME.IN_STEP,
      drift,
      via: 'version',
      notes,
    };
  }
  notes.push(`/version.json not readable (${version.status || version.error}).`);
  return { outcome: OUTCOME.UNREADABLE, drift: [], via: null, notes };
}

/** The exit code for an outcome in a mode. Development never fails. */
export function exitCodeFor(outcome, { gate, unreadablePolicy = 'fail' }) {
  if (outcome === OUTCOME.IN_STEP || !gate) return EXIT.OK;
  if (outcome === OUTCOME.DRIFT) return EXIT.DRIFT;
  return unreadablePolicy === 'warn' ? EXIT.OK : EXIT.UNREADABLE;
}

/** Run the check and print it. Returns the exit code. */
export async function runAppSync({
  env = process.env,
  argv = process.argv,
  log = print,
  fetchImpl = fetch,
} = {}) {
  const appUrl = (env.APP_URL || 'https://app.renor.app').replace(/\/+$/, '');
  const snapshotUrl = env.APP_SYNC_SNAPSHOT
    ? pathToFileURL(env.APP_SYNC_SNAPSHOT)
    : DEFAULT_SNAPSHOT;
  const snapshot = JSON.parse(await readFile(snapshotUrl, 'utf8'));
  const gate = gateModeFor(env, argv);
  const unreadablePolicy = unreadablePolicyFor(env);
  log(
    `App sync (${gate ? 'release gate' : 'development'}): ${appUrl} vs committed snapshot (${snapshot.release.name}).`,
  );

  const result = await evaluateAppSync({ read: jsonReader(appUrl, fetchImpl), snapshot });
  for (const note of result.notes) log(`  ${note}`);
  const code = exitCodeFor(result.outcome, { gate, unreadablePolicy });

  if (result.outcome === OUTCOME.IN_STEP) {
    const scope = result.via === 'capabilities' ? 'every capability' : 'release name only';
    log(`  In step (${scope}): nothing to update.`);
  } else if (result.outcome === OUTCOME.DRIFT) {
    for (const line of result.drift) log(`  DRIFT ${line}`);
    log('  Update the snapshot, the registry and What’s new together: docs/release-sync.md.');
    log(
      gate
        ? '  FAIL: the release gate does not pass while the site and the app disagree.'
        : '  Development build: not failing.',
    );
  } else {
    log('  UNREADABLE: the app could not be read, so nothing was compared.');
    if (!gate) log('  Development build: not failing.');
    else if (unreadablePolicy === 'warn')
      log('  SYNC_UNREADABLE=warn is set: passing the release gate unchecked, by explicit choice.');
    else
      log(
        '  FAIL: the release gate does not pass unchecked (set SYNC_UNREADABLE=warn only for a known app outage).',
      );
  }
  return code;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  runAppSync().then(
    (code) => process.exit(code),
    (error) => {
      print(`App sync check could not run: ${error instanceof Error ? error.message : error}`);
      process.exit(gateModeFor(process.env, process.argv) ? EXIT.UNREADABLE : EXIT.OK);
    },
  );
}
