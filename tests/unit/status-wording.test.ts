// @polsia:user-owned — one status word everywhere (review pack, 6 December 2026).
//
// Renor is open to everyone, free to start, in preview. The site once called the same thing a
// "private beta" on /renor while the home page said "preview", and the /renor feature cards said
// "Beta" where /renor/capabilities said "Preview". Now the product's status is "preview" in every
// piece of copy, the tester programme is "Become a tester", and the feature cards take their
// labels from the registry's STATUS.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CAPABILITIES } from '../../src/lib/business/capabilities';
import { STATUS } from '../../src/lib/business/ecosystem';
import {
  BETA_SUBJECT,
  betaRequestBody,
  FEATURE_STATUS,
  FEATURES,
  LAUNCH_GRAPHICS,
  LAUNCH_SOCIAL_IMAGE,
  STORYBOARD,
} from '../../src/lib/business/launch';
import { navItems } from '../../src/lib/nav';

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return filesUnder(full);
    return /\.(tsx?|md|html|json|txt)$/.test(entry) ? [full] : [];
  });
}

/** Status words that contradict "in preview" when used as copy. */
const OTHER_STATUS = [/private beta/i, /\bbeta (?:tester|testers|programme|program|list)\b/i];

describe('status wording', () => {
  const copyFiles = [
    ...filesUnder(path.join(root, 'src')),
    ...filesUnder(path.join(root, 'docs/launch-kit')),
  ];

  it('never calls Renor a private beta, anywhere in the site or the launch kit', () => {
    for (const file of copyFiles) {
      const text = readFileSync(file, 'utf-8');
      for (const pattern of OTHER_STATUS) {
        expect(pattern.test(text), `${path.relative(root, file)}: ${pattern}`).toBe(false);
      }
    }
  });

  it('never shows "Beta" as a status label, so /renor and /renor/capabilities agree', () => {
    for (const file of copyFiles.filter((f) => /\.(tsx?|html)$/.test(f))) {
      // `Beta` on its own, as a word: not BetaInvite, BETA_EMAIL or the #beta anchor.
      expect(/\bBeta\b/.test(readFileSync(file, 'utf-8')), path.relative(root, file)).toBe(false);
    }
  });

  it('says "In preview" in the /renor eyebrow, as the home page and the footer do', () => {
    expect(read('src/app/(custom)/renor/page.tsx')).toContain('Renor by FounderLab · In preview');
    expect(read('src/app/(setup)/page.tsx')).toContain('Renor is in preview');
    // The footer's line lives with the other header and footer strings, in every language.
    expect(read('src/lib/i18n/messages/en.ts')).toContain("inPreview: 'Renor is in preview.'");
    expect(read('src/components/custom/site-nav.tsx')).toContain('{messages.inPreview}');
  });

  it('names the tester programme the same way in every place that links to it', () => {
    const footer = navItems.find((item) => item.href === '/renor#beta');
    expect(footer?.label).toBe('Become a tester');
    expect(read('src/components/custom/home.tsx')).toContain('>Become a tester</Link>');
    expect(read('src/app/(custom)/renor/page.tsx')).toContain('Become a tester <ArrowDown');
    expect(read('src/lib/business/explore.ts')).toContain("title: 'Become a tester'");
    expect(BETA_SUBJECT).toBe('Renor testers: request to join');
    expect(betaRequestBody()).toContain('I would like to become a Renor tester.');
  });

  it('describes the launch graphics and the film end card with the preview status', () => {
    expect(LAUNCH_SOCIAL_IMAGE.alt).toMatch(/Free to start, in preview\.$/);
    for (const graphic of LAUNCH_GRAPHICS) expect(graphic.alt).toContain('In preview');
    expect(read('docs/launch-kit/source/graphic.html')).toContain('Free to start · In preview');
    expect(STORYBOARD.at(-1)?.onScreen).toBe('Renor by FounderLab. Free to start, in preview.');
  });
});

describe('feature card statuses come from the registry', () => {
  it('label preview and planned cards with the registry STATUS labels', () => {
    expect(Object.keys(FEATURE_STATUS)).toEqual(['available', 'preview', 'planned']);
    expect(FEATURE_STATUS.preview.label).toBe(STATUS.preview.label);
    expect(FEATURE_STATUS.planned.label).toBe(STATUS.planned.label);
  });

  it('never marks a card above what its capabilities have reached', () => {
    for (const feature of FEATURES) {
      const statuses = CAPABILITIES.filter((c) => c.feature === feature.id).map((c) => c.status);
      expect(statuses.length, feature.id).toBeGreaterThan(0);
      if (feature.status === 'available') expect(statuses, feature.id).toContain('live');
      if (feature.status === 'preview') {
        expect(
          statuses.some((status) => status !== 'planned'),
          feature.id,
        ).toBe(true);
      }
      if (feature.status === 'planned') {
        expect(new Set(statuses), feature.id).toEqual(new Set(['planned']));
      }
    }
  });
});
