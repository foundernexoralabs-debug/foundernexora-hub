// @polsia:user-owned — the connected-workspace story (workspace-story.ts) stays honest:
// statuses come from the capability registry, every picture is a real dated capture that exists
// in public/, the receipts and captions say which release they came from, planned work only ever
// appears as direction, older /renor anchors still land on the right workflow, and the copy
// keeps to the site's rules (no "bot", no hype, no "four rooms", no generic filler).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CAPABILITIES } from '../../src/lib/business/capabilities';
import { RELEASE_9_ONLY_PHRASES } from '../../src/lib/business/release-9';
import {
  CAPTURE,
  CAPTURE_LINE,
  CAPTURE_LINE_SHORT,
  CAPTURES,
  captureSrc,
  direction,
  LOOP,
  leadSentence,
  POSITIONING,
  RECEIPTS,
  registryCapabilities,
  TEST_BUILD,
  WORKFLOWS,
  workflowIndexFromHash,
  workflowStatus,
} from '../../src/lib/business/workspace-story';
import { renderPageModule, stubLiveApp } from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

async function render(page: 'home' | 'renor'): Promise<string> {
  const file = page === 'home' ? '../../src/app/(setup)/page' : '../../src/app/(custom)/renor/page';
  stubLiveApp();
  const mod = (await import(/* @vite-ignore */ file)) as Parameters<typeof renderPageModule>[0];
  return renderPageModule(mod);
}

describe('statuses come from the registry', () => {
  it('lists only capabilities the registry has, with the registry’s own status', () => {
    for (const workflow of WORKFLOWS) {
      const listed = registryCapabilities(workflow.capabilities);
      expect(listed.length, workflow.id).toBeGreaterThan(0);
      for (const capability of listed) {
        const entry = CAPABILITIES.find((item) => item.id === capability.id);
        expect(entry?.status, capability.id).toBe(capability.status);
      }
      // The workflow's badge is its core (first listed) capability's status.
      expect(workflowStatus(workflow)).toBe(listed[0]?.status);
    }
  });

  it('shows planned work only as direction', () => {
    expect(direction().every((capability) => capability.status === 'planned')).toBe(true);
    expect(direction().length).toBe(CAPABILITIES.filter((c) => c.status === 'planned').length);
  });
});

describe('every picture is a real, dated capture', () => {
  it('exists in public/ in a light and a dark version', () => {
    for (const capture of Object.values(CAPTURES)) {
      for (const scheme of ['light', 'dark'] as const) {
        const file = path.join(root, 'public', captureSrc(capture, scheme));
        expect(existsSync(file), file).toBe(true);
      }
      expect(capture.alt.length, capture.file).toBeGreaterThan(40);
    }
  });

  it('says where and when it was captured, and never names a release beside it', () => {
    // A release name beside a picture reads as "the release live now" once the app moves on
    // (founder, 15 December 2026). The capture date is the honest, permanent fact.
    expect(CAPTURE_LINE).toContain('app.renor.app');
    expect(CAPTURE_LINE).toContain(CAPTURE.label);
    expect(CAPTURE_LINE).not.toMatch(/Release \d/);
    expect(CAPTURE_LINE_SHORT).not.toMatch(/Release \d/);
    expect(Number.isNaN(Date.parse(`${CAPTURE.iso}T00:00:00Z`))).toBe(false);
  });

  it('labels the invented businesses as invented wherever they appear', () => {
    for (const capture of Object.values(CAPTURES)) {
      for (const name of ['Larkspur Cycles', 'Harbour Lane Bikes']) {
        if (capture.alt.includes(name) && capture.note.includes(name))
          expect(capture.note, capture.file).toMatch(/invented example/);
      }
    }
  });

  it('quotes receipts from a capture that shows them', () => {
    for (const receipt of RECEIPTS) {
      const words = receipt.quote.split(/[^\w/]+/).filter((word) => word.length > 3);
      const shown = words.filter((word) => receipt.capture.alt.includes(word));
      expect(shown.length, receipt.quote).toBeGreaterThan(0);
    }
  });
});

describe('deep links', () => {
  it('open the right workflow, including the old tour anchors', () => {
    expect(workflowIndexFromHash('#build-app')).toBe(0);
    expect(workflowIndexFromHash('#code-ai')).toBe(0);
    expect(workflowIndexFromHash('#code')).toBe(0);
    expect(workflowIndexFromHash('#website-builder')).toBe(1);
    expect(workflowIndexFromHash('#builder')).toBe(1);
    expect(workflowIndexFromHash('#project-office')).toBe(2);
    expect(workflowIndexFromHash('#access')).toBe(3);
    expect(workflowIndexFromHash('#chat')).toBe(4);
    expect(workflowIndexFromHash('#beta')).toBeNull();
    expect(workflowIndexFromHash('')).toBeNull();
  });

  it('every id and alias is unique', () => {
    const anchors = WORKFLOWS.flatMap((workflow) => [workflow.id, ...workflow.aliases]);
    expect(new Set(anchors).size).toBe(anchors.length);
  });
});

describe('the pages', () => {
  it('lead with the approved line and drop the "four rooms" framing', async () => {
    const home = textOf(await render('home'));
    expect(home).toContain(POSITIONING);
    const renor = textOf(await render('renor'));
    for (const text of [home, renor]) {
      expect(text).not.toMatch(/four rooms/i);
      for (const stage of LOOP) expect(text).toContain(stage.title);
      for (const workflow of WORKFLOWS) expect(text).toContain(workflow.title);
    }
    for (const receipt of RECEIPTS) expect(home).toContain(receipt.quote);
  });

  // The audit of 19 December 2026: "Verified results" beside business names (Harbour Lane Bikes,
  // Larkspur Cycles, Digital Bookshelf) could be read as customer cases. Every receipt now says
  // whose work it is, on the card itself, and names its test project for what it is.
  it('label every receipt as our own test build, and name no project without saying so', async () => {
    const html = await render('home');
    const home = textOf(html);
    expect(home).not.toMatch(/Verified results/i);
    expect(home).toContain('Receipts from our own test builds');
    expect(home).toContain(TEST_BUILD.line);
    expect((html.match(/data-test-build(?!s)/g) ?? []).length).toBe(RECEIPTS.length);
    const cards = html.split('data-test-build="true"').slice(1);
    expect(cards).toHaveLength(RECEIPTS.length);
    for (const [index, receipt] of RECEIPTS.entries()) {
      const card = textOf(cards[index] ?? '');
      expect(card, receipt.quote).toContain(TEST_BUILD.label);
      if (receipt.project) {
        expect(card, receipt.quote).toContain(`Test project: ${receipt.project.name}`);
        expect(receipt.project.what, receipt.project.name).toMatch(/invented|as a test/);
        // The project is named on the capture the quote comes from.
        expect(receipt.capture.alt, receipt.project.name).toContain(receipt.project.name);
      } else {
        expect(card, receipt.quote).toContain('No customer is shown');
      }
    }
    expect(JSON.stringify({ RECEIPTS, TEST_BUILD })).not.toMatch(
      /\bcustomers? (said|says|told)|case stud|testimonial|client/i,
    );
  });

  it('render every planned capability under Direction, never as available', async () => {
    const html = await render('home');
    const text = textOf(html);
    const directionText = text.slice(text.indexOf('Where Renor is heading'));
    for (const capability of direction()) expect(directionText).toContain(capability.name);
  });

  it('keep the site’s copy rules', async () => {
    const copy = JSON.stringify({ WORKFLOWS, LOOP, RECEIPTS, CAPTURES, POSITIONING });
    expect(copy).not.toMatch(/\bbots?\b/i);
    expect(copy).not.toMatch(
      /next generation|revolutionar|game[- ]chang|blazing|10x|lightning[- ]fast|best[- ]in[- ]class|seamless|cutting[- ]edge/i,
    );
    expect(copy).not.toMatch(/testimonial/i);
    for (const phrase of RELEASE_9_ONLY_PHRASES) expect(copy, phrase).not.toContain(phrase);
    const source = readFileSync(path.join(root, 'src/components/custom/workspace.tsx'), 'utf-8');
    expect(source).not.toMatch(/\bbots?\b/i);
  });
});

describe('compact on phones, complete from 640px', () => {
  it('splits a workflow’s text after its lead sentence without losing a word', () => {
    for (const workflow of WORKFLOWS) {
      const { lead, rest } = leadSentence(workflow.text);
      expect(lead.length, workflow.id).toBeGreaterThan(20);
      expect(lead, workflow.id).toMatch(/[.!?][”’"]?$/);
      expect(rest ? `${lead} ${rest}` : lead, workflow.id).toBe(workflow.text);
    }
    expect(leadSentence('One thing. Then another.')).toEqual({
      lead: 'One thing.',
      rest: 'Then another.',
    });
    expect(leadSentence('Only one sentence.')).toEqual({ lead: 'Only one sentence.', rest: '' });
  });

  it('keeps every workflow’s full text and every capability status in the markup', async () => {
    const html = await render('home');
    const text = textOf(html);
    for (const workflow of WORKFLOWS) {
      expect(text, workflow.id).toContain(workflow.text);
      for (const capability of registryCapabilities(workflow.capabilities))
        expect(text, capability.id).toContain(capability.name);
    }
    // The phone disclosures are native <details>: no script needed to open them.
    expect(html).toContain('<details class="disclosure');
    expect(html.match(/<summary/g)?.length ?? 0).toBeGreaterThanOrEqual(WORKFLOWS.length + 1);
  });
});
