#!/usr/bin/env node
// @polsia:user-owned — release sync, live side: compare the app's capability manifest on
// production with the snapshot committed to this site, and print any drift.
//
//   npm run check:app-sync            prints drift; never fails (also runs before `npm run build`)
//   SYNC_STRICT=1 npm run check:app-sync   exits 1 on drift or when the app cannot be read
//   APP_URL=https://… npm run check:app-sync   checks another deployment (a preview, say)
//
// Reads https://app.renor.app/capabilities.json. Until the app serves it (404, or HTML from the
// app's fallback), it reads /version.json and compares only the release name. The site-side rules
// (registry vs snapshot) are in tests/unit/app-sync.test.ts; the process is docs/release-sync.md.
import { readFile } from 'node:fs/promises';

const APP_URL = (process.env.APP_URL || 'https://app.renor.app').replace(/\/+$/, '');
const STRICT = process.env.SYNC_STRICT === '1';
const TIMEOUT_MS = 8000;
const SNAPSHOT = new URL('../src/lib/business/app-capabilities.snapshot.json', import.meta.url);

const log = (line = '') => process.stdout.write(`${line}\n`);

/** GET a JSON document, or null when it is missing, not JSON, or unreachable. */
async function getJson(path) {
  try {
    const response = await fetch(`${APP_URL}${path}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return { status: response.status, body: null };
    const type = response.headers.get('content-type') || '';
    if (!type.includes('json')) return { status: response.status, body: null };
    return { status: response.status, body: await response.json() };
  } catch (error) {
    return { status: 0, body: null, error: error instanceof Error ? error.message : String(error) };
  }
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

async function main() {
  const snapshot = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
  log(`App sync: ${APP_URL} vs committed snapshot (${snapshot.release.name}).`);

  let drift = [];
  let unreadable = false;
  const manifest = await getJson('/capabilities.json');
  if (manifest.body?.schema === 1 && Array.isArray(manifest.body.capabilities)) {
    drift = manifestDrift(manifest.body, snapshot);
  } else {
    log(
      `  /capabilities.json not served (${manifest.status || manifest.error}); checking /version.json.`,
    );
    const version = await getJson('/version.json');
    if (typeof version.body?.release === 'string') {
      if (version.body.release !== snapshot.release.name)
        drift.push(`release: app "${version.body.release}", snapshot "${snapshot.release.name}"`);
    } else {
      unreadable = true;
      log(`  /version.json not readable (${version.status || version.error}).`);
    }
  }

  if (drift.length === 0 && !unreadable) {
    log('  In step: nothing to update.');
    return 0;
  }
  for (const line of drift) log(`  DRIFT ${line}`);
  if (drift.length)
    log('  Update the snapshot, the registry and What’s new together: docs/release-sync.md.');
  if (STRICT) return 1;
  log('  Not failing the build (set SYNC_STRICT=1 to fail on drift).');
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      log(`App sync check could not run: ${error instanceof Error ? error.message : error}`);
      process.exit(STRICT ? 1 : 0);
    },
  );
}
