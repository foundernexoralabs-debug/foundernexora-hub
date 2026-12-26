// @polsia:user-owned — the website's one public name is Renor: the product and the company.
// Guards against the retired company name creeping back into anything a visitor reads.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { brandVisual, companyName, siteDescription, siteName } from '../../src/lib/brand';

const srcDir = path.resolve(__dirname, '../../src');
const launchKitDir = path.resolve(__dirname, '../../docs/launch-kit');

/**
 * The earlier company name as copy would spell it: "FounderLab", "Founder Lab", "Founderlab",
 * "FOUNDERLAB". Lower-case identifiers (the `founderlab-energy-orb.png` file, the
 * founderlab-ai0-1.vercel.app host) and NEXT_PUBLIC_FOUNDERLAB_URL are addresses and code that
 * no visitor reads, so they do not match.
 */
const RETIRED_NAME = /\bFounder\s*Lab\b|\bFounderlab\b|\bFOUNDER\s*LAB\b/;

/**
 * The only places the earlier name may still appear, each one exact:
 *  - the build history's true sentence about the first build's name (a fact, not branding);
 *  - a comment in src/lib/env.ts, a framework-shared file whose lines outside its slots must not
 *    be hand-edited, and which no visitor sees.
 */
const ALLOWED_MENTIONS: readonly { file: string; text: string }[] = [
  {
    file: 'lib/business/ecosystem.ts',
    text: 'The first build people could open in the browser, still under the earlier name FounderLab AI.',
  },
  { file: 'lib/env.ts', text: '// FounderLab AI live app URL' },
];

/** Addresses that keep their original spelling on purpose: the public email and GitHub URLs. */
const KEPT_ADDRESSES = [
  /founder\.nexoralabs@gmail\.com/gi,
  /github\.com\/foundernexoralabs-debug\/[\w.-]+/gi,
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(tsx?|css|svg|json|md|html)$/.test(entry) ? [full] : [];
  });
}

describe('brand', () => {
  it('names the brand and the company behind it Renor, one name everywhere (24 December 2026)', () => {
    expect(siteName).toBe('Renor');
    expect(companyName).toBe('Renor');
    expect(siteDescription).toMatch(/^Renor is an AI workspace/);
    expect(brandVisual.og.tagline).toBe('Think it. Build it. Keep it.');
  });

  it('never shows the retired company name outside the kept email and repository addresses', () => {
    for (const file of sourceFiles(srcDir)) {
      let text = readFileSync(file, 'utf-8');
      for (const kept of KEPT_ADDRESSES) text = text.replace(kept, '');
      expect(/nexora/i.test(text), path.relative(srcDir, file)).toBe(false);
    }
  });

  // Founder, 24 December 2026: Renor is the one public name. Page titles, metadata, the footer,
  // the Guide's answers, structured data and the launch kit all say Renor; never "by FounderLab".
  it('never shows the earlier company name FounderLab, outside the one historic sentence', () => {
    const files = [...sourceFiles(srcDir), ...sourceFiles(launchKitDir)];
    expect(files.length).toBeGreaterThan(100);
    for (const file of files) {
      const relative = path.relative(srcDir, file);
      let text = readFileSync(file, 'utf-8');
      for (const allowed of ALLOWED_MENTIONS) {
        if (relative === allowed.file) text = text.replace(allowed.text, '');
      }
      expect(text.match(RETIRED_NAME)?.[0] ?? null, relative).toBeNull();
    }
  });

  it('keeps each allowed mention exactly where it is listed, so the exceptions cannot drift', () => {
    for (const allowed of ALLOWED_MENTIONS) {
      expect(readFileSync(path.join(srcDir, allowed.file), 'utf-8')).toContain(allowed.text);
    }
  });

  it('publishes exactly one email address: the public company email', () => {
    for (const file of sourceFiles(srcDir)) {
      const emails =
        readFileSync(file, 'utf-8').match(
          /[\w.%+-]+@[A-Za-z][\w-]*(?:\.[\w-]+)*\.[A-Za-z]{2,}\b/g,
        ) ?? [];
      for (const email of emails) {
        expect(email, path.relative(srcDir, file)).toBe('founder.nexoralabs@gmail.com');
      }
    }
  });
});
