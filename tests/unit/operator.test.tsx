// @polsia:user-owned — the home page's operator story never claims more than the app does
// (src/lib/business/operator.ts, src/components/custom/operator.tsx).
//
// The hero says Renor "does the steps with the tools it has". Each tool must be a real registry
// line, shown at the status production gives it now (capped, never raised), with its proof.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CAPABILITIES } from '../../src/lib/business/capabilities';
import { OPERATOR_TOOLS, operatorTools } from '../../src/lib/business/operator';
import { POSITIONING_LEDE } from '../../src/lib/business/workspace-story';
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

async function home(): Promise<string> {
  const mod = await import('../../src/app/(setup)/page');
  return renderPageModule(mod);
}

describe('the tools Renor acts through', () => {
  it('each is a real registry line, so it has a real status', () => {
    expect(OPERATOR_TOOLS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(CAPABILITIES.map((line) => line.id));
    for (const tool of OPERATOR_TOOLS) expect(ids, tool.capability).toContain(tool.capability);
    expect(operatorTools(CAPABILITIES)).toHaveLength(OPERATOR_TOOLS.length);
  });

  it('a tool whose line is missing is left out, never shown without a status', () => {
    const without = CAPABILITIES.filter((line) => line.id !== OPERATOR_TOOLS[0]?.capability);
    expect(operatorTools(without).map((tool) => tool.id)).not.toContain(OPERATOR_TOOLS[0]?.id);
  });

  it('the hero names the operator loop: plans, acts with tools, asks, checks, receipts', () => {
    expect(POSITIONING_LEDE).toMatch(/plans the steps/);
    expect(POSITIONING_LEDE).toMatch(/tools/);
    expect(POSITIONING_LEDE).toMatch(/asks before/);
    expect(POSITIONING_LEDE).toMatch(/checks the result/);
    expect(POSITIONING_LEDE).toMatch(/receipts/);
  });
});

describe('the home page', () => {
  it('shows every tool at the status production gives it', async () => {
    stubLiveApp(productionFiles());
    const html = await home();
    for (const tool of operatorTools(CAPABILITIES))
      expect(html).toContain(`data-tool-status="${tool.id}:${tool.line.status}"`);
  });

  it('lowers a tool the day production lowers it', async () => {
    const files = productionFiles();
    const manifest = structuredClone(files['/capabilities.json']) as {
      capabilities: { id: string; status: string }[];
    };
    // Production stops listing the app capability behind "Code and apps" as live.
    const code = manifest.capabilities.find((c) => c.id === 'code.multi-file');
    expect(code?.status).toBe('live');
    if (code) code.status = 'preview';
    stubLiveApp(productionFiles({ manifest }));
    const html = await home();
    expect(html).toContain('data-tool-status="code:preview"');
  });

  it('says where the statuses were read, or that they are the last check', async () => {
    stubLiveApp(productionFiles());
    expect(await home()).toMatch(/Statuses read from app\.renor\.app on/);
    vi.resetModules();
    stubAppDown();
    const html = await home();
    expect(html).toMatch(/Statuses as last checked on 22 December 2026/);
    expect(html).toContain('data-proof-ledger="snapshot"');
  });
});
