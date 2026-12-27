import { describe, expect, it } from 'vitest';
import { buildCsp, buildStaticCsp, FRAME_SOURCES } from '@/lib/csp';

// Locks the platform CSP posture so a future edit can't silently re-tighten
// style-src (breaks Radix/shadcn in prod) or loosen script-src (XSS regression).
describe('buildCsp', () => {
  const scriptSrc = (csp: string) =>
    csp.split(';').find((d) => d.trim().startsWith('script-src')) ?? '';
  const styleSrc = (csp: string) =>
    csp.split(';').find((d) => d.trim().startsWith('style-src')) ?? '';

  it('keeps script-src strict in production: nonce + strict-dynamic, no unsafe-inline/eval', () => {
    const s = scriptSrc(buildCsp('abc123', false));
    expect(s).toContain("'nonce-abc123'");
    expect(s).toContain("'strict-dynamic'");
    expect(s).not.toContain("'unsafe-inline'");
    expect(s).not.toContain("'unsafe-eval'");
  });

  it('allows inline styles (style-src unsafe-inline, NO style nonce) so headless UI works in prod', () => {
    const s = styleSrc(buildCsp('abc123', false));
    expect(s).toContain("'unsafe-inline'");
    // a nonce on style-src would make 'unsafe-inline' ignored — must not be present
    expect(s).not.toContain('nonce-');
  });

  it('only adds unsafe-eval to script-src in development', () => {
    expect(scriptSrc(buildCsp('n', true))).toContain("'unsafe-eval'");
    expect(scriptSrc(buildCsp('n', false))).not.toContain("'unsafe-eval'");
  });

  it('locks the rest of the policy down', () => {
    const csp = buildCsp('n', false);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  it('appends a configured API origin to connect-src', () => {
    expect(buildCsp('n', false, 'https://api.example.com')).toContain(
      "connect-src 'self' https://api.example.com",
    );
  });
});

// The fixed policy every public route gets from next.config.ts headers(), so pages can be
// prerendered (docs/static-rendering-and-csp.md). It allows inline scripts (Next's per-page
// RSC payload) and nothing wider: no third-party script host, no eval in production, no nonce.
describe('buildStaticCsp', () => {
  const directive = (csp: string, name: string) =>
    csp
      .split(';')
      .map((d) => d.trim())
      .find((d) => d.startsWith(`${name} `)) ?? '';

  it("limits script-src to the site's own origin plus inline, with no eval in production", () => {
    expect(directive(buildStaticCsp(false), 'script-src')).toBe(
      "script-src 'self' 'unsafe-inline'",
    );
  });

  it('adds unsafe-eval only in development', () => {
    expect(directive(buildStaticCsp(true), 'script-src')).toContain("'unsafe-eval'");
  });

  it('carries no nonce, so it is the same on every request and pages stay static', () => {
    expect(buildStaticCsp(false)).not.toContain('nonce-');
    expect(buildStaticCsp(false)).toBe(buildStaticCsp(false));
  });

  it('keeps every non-script directive identical to the strict per-request policy', () => {
    const others = (csp: string) =>
      csp
        .split(';')
        .map((d) => d.trim())
        .filter((d) => !d.startsWith('script-src'));
    expect(others(buildStaticCsp(false, 'https://api.example.com'))).toEqual(
      others(buildCsp('n', false, 'https://api.example.com')),
    );
  });

  it('locks the rest of the policy down', () => {
    const csp = buildStaticCsp(false);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(directive(csp, 'style-src')).toBe("style-src 'self' 'unsafe-inline'");
  });

  // "Watch it work" plays a film in YouTube's privacy-enhanced player when a visitor presses
  // play. That one host may be framed and nothing else: no wildcard, no youtube.com (the
  // cookie-setting player), and no script host is added for it.
  it('allows frames from the privacy-enhanced YouTube player only', () => {
    expect(FRAME_SOURCES).toEqual(['https://www.youtube-nocookie.com']);
    for (const csp of [buildStaticCsp(false), buildCsp('n', false)]) {
      expect(directive(csp, 'frame-src')).toBe('frame-src https://www.youtube-nocookie.com');
      expect(csp).not.toMatch(/frame-src[^;]*\*/);
      expect(directive(csp, 'script-src')).not.toMatch(/youtube|google|ytimg/);
    }
  });
});
