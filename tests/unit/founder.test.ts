// @polsia:user-owned — founder presence: only the three approved photos, at their real sizes,
// with the approved alt text and line, and nothing invented.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOUNDER, FOUNDER_PHOTO_READY, FOUNDER_PHOTOS } from '../../src/lib/business/founder';

const publicDir = path.resolve(__dirname, '../../public');

/** Width and height from a PNG's IHDR chunk. */
function pngSize(file: string) {
  const bytes = readFileSync(file);
  expect(bytes.subarray(1, 4).toString('latin1')).toBe('PNG');
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe('founder', () => {
  it('ships exactly the three approved photos', () => {
    expect(readdirSync(path.join(publicDir, 'founder')).sort()).toEqual([
      'founder_hero_wide_1600x900.png',
      'founder_portrait_1200.png',
      'founder_round_400.png',
    ]);
  });

  it('declares each photo at its real pixel size', () => {
    for (const photo of Object.values(FOUNDER_PHOTOS)) {
      const file = path.join(publicDir, photo.src.slice(1));
      expect(existsSync(file), file).toBe(true);
      expect(pngSize(file)).toEqual({ width: photo.width, height: photo.height });
    }
  });

  it('shows the photos only when all three exist', () => {
    const allThere = Object.values(FOUNDER_PHOTOS).every((photo) =>
      existsSync(path.join(publicDir, photo.src.slice(1))),
    );
    expect(FOUNDER_PHOTO_READY).toBe(allThere);
  });

  it('uses the approved name, alt text and line', () => {
    expect(FOUNDER.name).toBe('Ahmad');
    expect(FOUNDER.alt).toBe('Ahmad, founder of FounderLab, in front of the Renor blue orb glow');
    expect(FOUNDER.byline).toBe('Ahmad · Founder');
    expect(FOUNDER.line).toBe('Building the next generation of intelligent systems.');
    expect(FOUNDER.intro).toContain('turn intelligence into useful action');
    expect(FOUNDER.intro).toContain('AI-native technology company');
  });

  it('makes no retired or invented claims', () => {
    const text = JSON.stringify(FOUNDER);
    expect(text).not.toMatch(/run by AI agents/i);
    expect(text).not.toMatch(/\bbots?\b/i);
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it('keeps the story paragraphs as a TODO for the founder, not invented text', () => {
    const source = readFileSync(
      path.resolve(__dirname, '../../src/lib/business/founder.ts'),
      'utf-8',
    );
    expect(source).toContain('TODO(owner)');
    expect(source).not.toMatch(/export const FOUNDER_STORY/);
  });
});

// Founder decision (9–10 Nov 2026): the public display name is exactly "Ahmad".
// The live site still said "Ahmed"; nothing on the site may use another spelling.
describe('founder name spelling', () => {
  it('no source file uses "Ahmed" or "Ahmet"', async () => {
    const { execSync } = await import('node:child_process');
    const hits = execSync('git grep -n -I -E "Ahmed|Ahmet" -- src public || true', {
      encoding: 'utf8',
    }).trim();
    expect(hits).toBe('');
  });
});
