// @vitest-environment node
// @polsia:user-owned — the release-sync gate (Atlas review on PR #25, 6 Dec 2026). The check used
// to exit 0 on drift and on an unreadable app unless someone set SYNC_STRICT=1 by hand, so a
// normal production build could publish a site the live app contradicts. These cases hold the
// gate: in step passes; readable drift fails a release build; an unreadable app is reported
// apart and fails a release build unless SYNC_UNREADABLE=warn says otherwise; development builds
// never fail. The end-to-end cases run the real script against a local app.
import { execFile } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  EXIT,
  evaluateAppSync,
  exitCodeFor,
  gateModeFor,
  OUTCOME,
  unreadablePolicyFor,
} from '../../scripts/check-app-sync.mjs';
import { productionSnapshot } from '../../scripts/sync-app-snapshot.mjs';

type Reply = { status: number; body: unknown };
const capability = (id: string, status: string, state = 'tests-only') => ({
  id,
  status,
  verification: { state },
});
const manifest = (release: string, capabilities = [capability('chat.conversation', 'live')]) => ({
  schema: 1,
  release: { name: release },
  capabilities,
});
const snapshotOf = (
  release: string,
  kind = 'production',
  capabilities?: ReturnType<typeof capability>[],
) => ({
  ...manifest(release, capabilities),
  source: { kind },
});
const reader =
  (replies: Record<string, Reply>) =>
  async (path: string): Promise<{ status: number; body: unknown }> =>
    replies[path] ?? { status: 404, body: null };
const unreachable = async () => ({ status: 0, body: null, error: 'connect ECONNREFUSED' });

describe('the outcome', () => {
  it('matching app and snapshot: in step, by every capability and by release name', async () => {
    const full = await evaluateAppSync({
      read: reader({ '/capabilities.json': { status: 200, body: manifest('Release 9') } }),
      snapshot: snapshotOf('Release 9'),
    });
    expect(full).toMatchObject({ outcome: OUTCOME.IN_STEP, via: 'capabilities', drift: [] });
    const byName = await evaluateAppSync({
      read: reader({ '/version.json': { status: 200, body: { release: 'Release 8' } } }),
      snapshot: snapshotOf('Release 8', 'filtered-from-generated'),
    });
    expect(byName).toMatchObject({ outcome: OUTCOME.IN_STEP, via: 'version', drift: [] });
  });

  it('a readable version mismatch is drift', async () => {
    const result = await evaluateAppSync({
      read: reader({ '/version.json': { status: 200, body: { release: 'Release 9' } } }),
      snapshot: snapshotOf('Release 8', 'filtered-from-generated'),
    });
    expect(result.outcome).toBe(OUTCOME.DRIFT);
    expect(result.drift).toEqual(['release: app "Release 9", snapshot "Release 8"']);
  });

  it('a readable capability, status or evidence mismatch is drift', async () => {
    const live = manifest('Release 9', [
      capability('chat.conversation', 'preview'),
      capability('code.multi-file', 'live', 'verified-preview'),
      capability('chat.key-card', 'live'),
    ]);
    const snapshot = snapshotOf('Release 9', 'production', [
      capability('chat.conversation', 'live'),
      capability('code.multi-file', 'live', 'tests-only'),
      capability('youtube.short-clips', 'preview'),
    ]);
    const result = await evaluateAppSync({
      read: reader({ '/capabilities.json': { status: 200, body: live } }),
      snapshot,
    });
    expect(result.outcome).toBe(OUTCOME.DRIFT);
    expect(result.drift).toEqual([
      'status: chat.conversation live -> preview',
      'evidence: code.multi-file tests-only -> verified-preview',
      'new in the app: chat.key-card (live)',
      'gone from the app: youtube.short-clips',
    ]);
  });

  it('a snapshot filtered by hand is drift once the app serves its own manifest', async () => {
    const result = await evaluateAppSync({
      read: reader({ '/capabilities.json': { status: 200, body: manifest('Release 9') } }),
      snapshot: snapshotOf('Release 9', 'filtered-from-generated'),
    });
    expect(result.outcome).toBe(OUTCOME.DRIFT);
    expect(result.drift[0]).toMatch(
      /not from production; replace it with npm run sync:app-snapshot/,
    );
  });

  it('an unreachable app is its own outcome, never in step and never drift', async () => {
    const result = await evaluateAppSync({ read: unreachable, snapshot: snapshotOf('Release 8') });
    expect(result).toMatchObject({ outcome: OUTCOME.UNREADABLE, drift: [], via: null });
    expect(result.notes.join(' ')).toMatch(/ECONNREFUSED/);
  });
});

describe('the policy', () => {
  it('a production build is the release gate; previews, CI and local builds are not', () => {
    expect(gateModeFor({ VERCEL_ENV: 'production' }, [])).toBe(true);
    expect(gateModeFor({ VERCEL_ENV: 'preview' }, [])).toBe(false);
    expect(gateModeFor({ CI: 'true' }, [])).toBe(false);
    expect(gateModeFor({}, ['node', 'check-app-sync.mjs', '--gate'])).toBe(true);
    expect(gateModeFor({ SYNC_STRICT: '1' }, [])).toBe(true);
  });

  it('the gate fails on drift and on an unreadable app; development never fails', () => {
    const gate = { gate: true, unreadablePolicy: unreadablePolicyFor({}) };
    expect(exitCodeFor(OUTCOME.IN_STEP, gate)).toBe(EXIT.OK);
    expect(exitCodeFor(OUTCOME.DRIFT, gate)).toBe(EXIT.DRIFT);
    expect(exitCodeFor(OUTCOME.UNREADABLE, gate)).toBe(EXIT.UNREADABLE);
    expect(EXIT.UNREADABLE).not.toBe(EXIT.DRIFT);
    // Only an explicit choice lets an unreadable app through the gate.
    const outage = {
      gate: true,
      unreadablePolicy: unreadablePolicyFor({ SYNC_UNREADABLE: 'warn' }),
    };
    expect(exitCodeFor(OUTCOME.UNREADABLE, outage)).toBe(EXIT.OK);
    expect(exitCodeFor(OUTCOME.DRIFT, outage)).toBe(EXIT.DRIFT);
    for (const outcome of Object.values(OUTCOME))
      expect(exitCodeFor(outcome, { gate: false })).toBe(EXIT.OK);
  });
});

describe('the real script against a local app', () => {
  let server: Server;
  let origin = '';
  let replies: Record<string, Reply> = {};
  const dir = mkdtempSync(join(tmpdir(), 'app-sync-gate-'));
  const script = new URL('../../scripts/check-app-sync.mjs', import.meta.url).pathname;

  beforeAll(async () => {
    server = createServer((request, response) => {
      const reply = replies[request.url ?? ''];
      if (!reply) {
        response.writeHead(404, { 'content-type': 'text/html' }).end('<!doctype html>');
        return;
      }
      response
        .writeHead(reply.status, { 'content-type': 'application/json' })
        .end(JSON.stringify(reply.body));
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

  const run = (env: Record<string, string>, args: string[] = []) =>
    new Promise<{ code: number; out: string }>((resolve) => {
      const clean = Object.fromEntries(
        Object.entries(process.env).filter(
          ([key]) => !/^(VERCEL_ENV|SYNC_|APP_URL|APP_SYNC_SNAPSHOT)/.test(key),
        ),
      );
      execFile(
        process.execPath,
        [script, ...args],
        { env: { ...clean, ...env } as NodeJS.ProcessEnv, encoding: 'utf8' },
        (error: Error | null, stdout: string) =>
          resolve({
            code: error ? Number((error as { code?: number }).code ?? 1) : 0,
            out: stdout,
          }),
      );
    });
  const snapshotFile = (body: unknown) => {
    const file = join(dir, `snapshot-${Math.random().toString(36).slice(2)}.json`);
    writeFileSync(file, JSON.stringify(body));
    return file;
  };

  it('matching: passes the gate', async () => {
    replies = { '/capabilities.json': { status: 200, body: manifest('Release 9') } };
    const result = await run(
      { APP_URL: origin, APP_SYNC_SNAPSHOT: snapshotFile(snapshotOf('Release 9')) },
      ['--gate'],
    );
    expect(result.code).toBe(0);
    expect(result.out).toMatch(/In step \(every capability\)/);
  });

  it('readable version mismatch: a production build fails, a development build does not', async () => {
    replies = { '/version.json': { status: 200, body: { release: 'Release 9' } } };
    const snapshot = snapshotFile(snapshotOf('Release 8', 'filtered-from-generated'));
    const production = await run({
      APP_URL: origin,
      APP_SYNC_SNAPSHOT: snapshot,
      VERCEL_ENV: 'production',
    });
    expect(production.code).toBe(1);
    expect(production.out).toMatch(/DRIFT release: app "Release 9", snapshot "Release 8"/);
    const development = await run({
      APP_URL: origin,
      APP_SYNC_SNAPSHOT: snapshot,
      VERCEL_ENV: 'preview',
    });
    expect(development.code).toBe(0);
    expect(development.out).toMatch(/Development build: not failing/);
  });

  it('readable capability status mismatch: fails the gate', async () => {
    replies = {
      '/capabilities.json': {
        status: 200,
        body: manifest('Release 9', [capability('chat.conversation', 'preview')]),
      },
    };
    const result = await run(
      { APP_URL: origin, APP_SYNC_SNAPSHOT: snapshotFile(snapshotOf('Release 9')) },
      ['--gate'],
    );
    expect(result.code).toBe(1);
    expect(result.out).toMatch(/DRIFT status: chat.conversation live -> preview/);
  });

  it('unreachable: reported apart, fails the gate (exit 2) unless SYNC_UNREADABLE=warn, never fails development', async () => {
    const closed = 'http://127.0.0.1:1';
    const snapshot = snapshotFile(snapshotOf('Release 8'));
    const gated = await run({ APP_URL: closed, APP_SYNC_SNAPSHOT: snapshot }, ['--gate']);
    expect(gated.code).toBe(2);
    expect(gated.out).toMatch(/UNREADABLE/);
    expect(gated.out).not.toMatch(/DRIFT/);
    const outage = await run(
      { APP_URL: closed, APP_SYNC_SNAPSHOT: snapshot, SYNC_UNREADABLE: 'warn' },
      ['--gate'],
    );
    expect(outage.code).toBe(0);
    expect(outage.out).toMatch(/SYNC_UNREADABLE=warn is set/);
    const development = await run({ APP_URL: closed, APP_SYNC_SNAPSHOT: snapshot });
    expect(development.code).toBe(0);
  });

  it('the production build itself blocks promotion on a deliberate mismatch', async () => {
    // Run the exact prebuild command from package.json, as Vercel's production build does.
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    replies = { '/version.json': { status: 200, body: { release: 'Release 99' } } };
    const snapshot = snapshotFile(snapshotOf('Release 8', 'filtered-from-generated'));
    const clean = Object.fromEntries(
      Object.entries(process.env).filter(
        ([key]) => !/^(VERCEL_ENV|SYNC_|APP_URL|APP_SYNC_SNAPSHOT)/.test(key),
      ),
    );
    const production: Record<string, string> = {
      VERCEL_ENV: 'production',
      APP_URL: origin,
      APP_SYNC_SNAPSHOT: snapshot,
    };
    const result = await new Promise<{ code: number; out: string }>((resolve) => {
      execFile(
        'sh',
        ['-c', pkg.scripts.prebuild],
        {
          cwd: new URL('../..', import.meta.url).pathname,
          env: { ...clean, ...production } as NodeJS.ProcessEnv,
          encoding: 'utf8',
        },
        (error: Error | null, stdout: string) =>
          resolve({
            code: error ? Number((error as { code?: number }).code ?? 1) : 0,
            out: stdout,
          }),
      );
    });
    expect(result.code).toBe(1);
    expect(result.out).toMatch(/release gate/);
    expect(result.out).toMatch(/DRIFT release: app "Release 99"/);
  });

  it('the committed snapshot passes against an app on the same release name', async () => {
    const committed = JSON.parse(
      readFileSync(
        new URL('../../src/lib/business/app-capabilities.snapshot.json', import.meta.url),
        'utf8',
      ),
    );
    replies = { '/version.json': { status: 200, body: { release: committed.release.name } } };
    const result = await run({ APP_URL: origin }, ['--gate']);
    expect(result.code).toBe(0);
  });
});

describe('replacing the snapshot with production’s manifest', () => {
  it('refuses until the app serves /capabilities.json', async () => {
    const result = await productionSnapshot({ read: reader({}), appUrl: 'https://app.renor.app' });
    expect(result.refused).toMatch(/not served with schema 1/);
    expect(result.snapshot).toBeUndefined();
  });

  it('keeps the manifest exactly as served and records its source', async () => {
    const served = {
      ...manifest('Release 9', [capability('chat.conversation', 'live')]),
      source: { kind: 'app' },
    };
    const result = await productionSnapshot({
      read: reader({
        '/capabilities.json': { status: 200, body: served },
        '/version.json': {
          status: 200,
          body: { id: '82567802bbcfd63d42d12845789a4ef621b6c4f1', release: 'Release 9' },
        },
      }),
      appUrl: 'https://app.renor.app',
      now: () => new Date('2026-12-08T10:00:00.000Z'),
    });
    expect(result.snapshot).toEqual({
      schema: 1,
      release: { name: 'Release 9' },
      capabilities: served.capabilities,
      source: {
        kind: 'production',
        url: 'https://app.renor.app/capabilities.json',
        appVersion: '82567802bbcfd63d42d12845789a4ef621b6c4f1',
        fetchedAt: '2026-12-08T10:00:00.000Z',
      },
    });
  });
});

describe('one production publisher', () => {
  const root = new URL('../..', import.meta.url);
  const workflows = new URL('.github/workflows/', root);

  it('no GitHub workflow publishes: Vercel’s Git integration is the only path to production', () => {
    const files = readdirSync(workflows).filter((name) => /\.ya?ml$/.test(name));
    expect(files).not.toContain('deploy.yml');
    for (const file of files) {
      const text = readFileSync(new URL(file, workflows), 'utf8');
      expect(text, file).not.toMatch(
        /vercel\s+(deploy|build)\b[^\n]*--prod|vercel\s+--prod|VERCEL_TOKEN/,
      );
    }
  });

  it('the build’s prebuild is the gate, with no flag that could turn it off', () => {
    const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
    expect(pkg.scripts.prebuild).toBe('node scripts/check-app-sync.mjs');
    expect(pkg.scripts.build).toBe('next build');
  });
});
