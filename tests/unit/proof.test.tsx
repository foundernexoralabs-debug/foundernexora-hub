// @polsia:user-owned — proof beside every status, read from the app's own records
// (src/lib/business/proof.ts).
//
// 16 December 2026: the site defined "live" as "its core workflow has passed a real run", but six
// lines it called live had only automated tests or a partial run behind them in the app's own
// manifest. The definition now promises only what a status means (in the app for everyone), and
// how far each line is proven is shown beside it, read from the manifest, weakest record first.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import snapshotJson from '../../src/lib/business/app-capabilities.snapshot.json';
import type { AppManifest } from '../../src/lib/business/app-sync';
import { CAPABILITIES, CAPABILITY_STATUS } from '../../src/lib/business/capabilities';
import { parseManifest } from '../../src/lib/business/live-release';
import {
  lineProof,
  PROOF,
  PROOF_ORDER,
  proofDate,
  proofSummary,
} from '../../src/lib/business/proof';
import { productionFiles, renderPageModule, stubAppDown, stubLiveApp } from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/product-tour.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const snapshot = parseManifest(snapshotJson) as AppManifest;
const REAL_RUN = new Set(['verified-production', 'verified-preview', 'partial']);

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

describe('what a status promises', () => {
  it('"live" promises a real run only if every live line has one in the app’s records', () => {
    const liveWithoutRealRun = CAPABILITIES.filter((line) => line.status === 'live').filter(
      (line) => {
        const proof = lineProof(line, snapshot);
        return proof !== null && !REAL_RUN.has(proof.state);
      },
    );
    if (/real run/i.test(CAPABILITY_STATUS.live.description))
      expect(liveWithoutRealRun.map((line) => line.id)).toEqual([]);
    // Today some live lines are proven by tests alone, so the definition must not promise a run.
    expect(liveWithoutRealRun.length).toBeGreaterThan(0);
    expect(CAPABILITY_STATUS.live.description).not.toMatch(/real run/i);
    expect(CAPABILITY_STATUS.live.description).toMatch(/proven/i);
  });

  it('the home page’s live tile does not promise a real run either', () => {
    const source = readFileSync(
      path.resolve(__dirname, '../../src/components/custom/workspace.tsx'),
      'utf-8',
    );
    expect(source).not.toMatch(/passed a real run/);
  });
});

describe('reading proof from a manifest', () => {
  const manifest: AppManifest = {
    schema: 1,
    release: { name: 'Release 99', date: '2026-12-20' },
    capabilities: [
      {
        id: 'a.prod',
        area: 'chat',
        name: 'A',
        status: 'live',
        verification: { state: 'verified-production', lastVerified: '2026-12-04' },
        since: null,
      },
      {
        id: 'a.tests',
        area: 'chat',
        name: 'B',
        status: 'live',
        verification: { state: 'tests-only', lastVerified: null },
        since: null,
      },
    ],
  };

  it('a line standing for several app capabilities shows the weakest proof, never the strongest', () => {
    expect(lineProof({ appIds: ['a.prod', 'a.tests'] }, manifest)).toEqual({
      state: 'tests-only',
      lastVerified: null,
    });
    expect(lineProof({ appIds: ['a.prod'] }, manifest)).toEqual({
      state: 'verified-production',
      lastVerified: '2026-12-04',
    });
  });

  it('shows no proof for a site-only line, an unknown id, or without a manifest', () => {
    expect(lineProof({}, manifest)).toBeNull();
    expect(lineProof({ appIds: ['a.gone'] }, manifest)).toBeNull();
    expect(lineProof({ appIds: ['a.prod'] }, null)).toBeNull();
  });

  it('counts every state, strongest first, and how many have had a real run', () => {
    const summary = proofSummary(snapshot);
    expect(summary.states.map((s) => s.state)).toEqual([...PROOF_ORDER]);
    expect(summary.states.reduce((sum, s) => sum + s.count, 0)).toBe(summary.total);
    expect(summary.total).toBe(snapshot.capabilities.length);
    const realRuns = snapshot.capabilities.filter((c) => REAL_RUN.has(c.verification.state));
    expect(summary.realRuns).toBe(realRuns.length);
  });

  it('labels every state in plain words and formats dates without inventing one', () => {
    for (const state of PROOF_ORDER) expect(PROOF[state].label.length).toBeGreaterThan(5);
    expect(proofDate('2026-12-04')).toBe('4 Dec 2026');
    expect(proofDate(null)).toBeNull();
    expect(proofDate('soon')).toBeNull();
  });
});

describe('the pages show it', () => {
  it('capabilities: each line carries its proof from production, and the ledger counts it', async () => {
    stubLiveApp(productionFiles());
    const mod = await import('../../src/app/(custom)/renor/capabilities/page');
    const html = await renderPageModule(mod);
    const text = textOf(html);
    const summary = proofSummary(snapshot);
    expect(html).toContain('data-proof-ledger="production"');
    for (const { state, count } of summary.states)
      if (count > 0) expect(html).toContain(`data-proof-count="${state}:${count}"`);
    // A line proven by tests alone says so beside its badge, and so does one proven in production.
    expect(html).toMatch(/class="proof-chip[^"]*" data-proof="tests-only"/);
    expect(text).toMatch(/Proven by automated tests/);
    expect(text).toMatch(/Proven in production · 4 Dec 2026/);
  });

  it('capabilities: when production cannot be read, the proof is the snapshot’s, said as such', async () => {
    stubAppDown();
    const mod = await import('../../src/app/(custom)/renor/capabilities/page');
    const html = await renderPageModule(mod);
    expect(html).toContain('data-proof-ledger="snapshot"');
    expect(textOf(html)).toMatch(/as last checked on 22 December 2026/i);
  });

  it('home: the honest-status band shows the same ledger, read from production', async () => {
    stubLiveApp(productionFiles());
    const mod = await import('../../src/app/(setup)/page');
    const html = await renderPageModule(mod);
    expect(html).toContain('data-proof-ledger="production"');
  });
});
