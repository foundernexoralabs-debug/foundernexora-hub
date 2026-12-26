#!/usr/bin/env node
// @polsia:user-owned — release sync: replace the committed snapshot with production's own
// capability manifest, exactly as served, and record where and when it came from.
//
//   npm run sync:app-snapshot             reads https://app.renor.app
//   APP_URL=https://… npm run sync:app-snapshot
//
// It refuses (exit 1, the snapshot untouched) until the app serves /capabilities.json with
// schema 1. Release 8 does not; Release 9 does. The written file is the manifest unchanged, plus
// a `source` block: { kind: 'production', url, appVersion (the app's /version.json id), fetchedAt }.
// Then update the registry and What's new in the same change (docs/release-sync.md).
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { jsonReader } from './check-app-sync.mjs';

/** One line to standard output. */
const print = (line = '') => process.stdout.write(`${line}\n`);

const DEFAULT_SNAPSHOT = new URL(
  '../src/lib/business/app-capabilities.snapshot.json',
  import.meta.url,
);

/** The snapshot to write, or `{ refused }` saying why nothing is written. */
export async function productionSnapshot({ read, appUrl, now = () => new Date() }) {
  const manifest = await read('/capabilities.json');
  if (!(manifest.body?.schema === 1 && Array.isArray(manifest.body.capabilities)))
    return {
      refused: `${appUrl}/capabilities.json is not served with schema 1 (${manifest.status || manifest.error}). The snapshot stays as it is.`,
    };
  const version = await read('/version.json');
  const { source: _ignored, ...served } = manifest.body;
  return {
    snapshot: {
      ...served,
      source: {
        kind: 'production',
        url: `${appUrl}/capabilities.json`,
        appVersion: typeof version.body?.id === 'string' ? version.body.id : null,
        fetchedAt: now().toISOString(),
      },
    },
  };
}

async function main() {
  const appUrl = (process.env.APP_URL || 'https://app.renor.app').replace(/\/+$/, '');
  const target = process.env.APP_SYNC_SNAPSHOT
    ? pathToFileURL(process.env.APP_SYNC_SNAPSHOT)
    : DEFAULT_SNAPSHOT;
  const result = await productionSnapshot({ read: jsonReader(appUrl), appUrl });
  if (result.refused) {
    print(result.refused);
    return 1;
  }
  await writeFile(target, `${JSON.stringify(result.snapshot, null, 2)}\n`);
  const { release, capabilities, source } = result.snapshot;
  print(
    `Snapshot replaced: ${release?.name}, ${capabilities.length} capabilities, app ${source.appVersion ?? 'version unknown'}, fetched ${source.fetchedAt}.`,
  );
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      print(`Snapshot not replaced: ${error instanceof Error ? error.message : error}`);
      process.exit(1);
    },
  );
}
