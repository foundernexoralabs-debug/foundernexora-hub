// @vitest-environment node
// @polsia:user-owned — Renor partner pages and kits say only what is known, stay hidden while in
// draft, and point their QR code at the right page.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { decodeQrPng, qrPng, qrSvg } from '../../scripts/partner-kit/qr';
import { PartnerPage } from '../../src/components/custom/partner';
import { sohail } from '../../src/content/partners/sohail';
import { FEATURES } from '../../src/lib/business/launch';
import {
  approvalProblems,
  findPartner,
  isDraft,
  listedPartners,
  missingFields,
  PARTNER_MESSAGE_TEXT,
  PARTNERS,
  type PartnerProfile,
  partnerMetadata,
  partnerPageUrl,
  partnerRobots,
  partnerSeoRoutes,
  partnerView,
  RENOR_APP,
  RENOR_INTRO,
  RENOR_LIVE_FEATURES,
  RENOR_SUMMARY,
} from '../../src/lib/business/partners';
import { navItems } from '../../src/lib/nav';

// Vitest has no CSS pipeline; the orb's stylesheet is irrelevant to what the page says.
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');
const kitDir = path.join(root, 'partner-kits/sohail');

/** Visible text of server-rendered markup. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const renderPage = (partner: PartnerProfile) =>
  renderToStaticMarkup(createElement(PartnerPage, { partner }));

/** Everything known: used to prove each section appears once its data exists. */
const complete: PartnerProfile = {
  ...sohail,
  status: 'approved',
  publicName: 'Example Name',
  instagramHandle: 'example.handle',
  intro: 'An introduction written by the partner.',
  photo: {
    src: '/partners/example/portrait.jpg',
    width: 960,
    height: 1200,
    alt: 'Portrait of Example Name',
    permission: { grantedBy: 'Example Name', date: '2026-12-01' },
  },
  event: {
    noun: 'Fight',
    date: '2027-03-13',
    name: 'Example Event',
    venue: 'Example Venue',
    officialUrl: 'https://example.com/event',
  },
  charity: { name: 'Example Charity', url: 'https://example.org/give' },
  partnershipSummary: 'What both sides agreed to say about the partnership.',
};

/* ── The data ────────────────────────────────────────────────────────── */

describe('Sohail’s data file', () => {
  it('is a draft at /partners/sohail', () => {
    expect(sohail.status).toBe('draft');
    expect(findPartner('sohail')).toBe(sohail);
    expect(PARTNERS).toContain(sohail);
  });

  it('holds no fact he has not sent: every unknown field is null', () => {
    expect(sohail.publicName).toBeNull();
    expect(sohail.instagramHandle).toBeNull();
    expect(sohail.intro).toBeNull();
    expect(sohail.photo).toBeNull();
    expect(sohail.kind).toBe('athlete');
    expect(sohail.organisation).toBeNull();
    expect(sohail.website).toBeNull();
    expect(sohail.projects).toEqual([]);
    expect(sohail.event).toEqual({
      noun: 'Fight',
      date: null,
      name: null,
      venue: null,
      officialUrl: null,
    });
    expect(sohail.charity).toEqual({ name: null, url: null });
    expect(sohail.partnershipSummary).toBeNull();
  });

  it('lists exactly the fields still needed', () => {
    expect(missingFields(sohail).map((field) => field.key)).toEqual([
      'publicName',
      'instagramHandle',
      'intro',
      'photo',
      'event.date',
      'event.name',
      'event.venue',
      'event.officialUrl',
      'charity.name',
      'charity.url',
      'partnershipSummary',
    ]);
    expect(missingFields(complete)).toEqual([]);
  });
});

/* ── Null fields render nothing ──────────────────────────────────────── */

describe('the data model renders nothing for null fields', () => {
  it('gives no partner, fight or charity section while those facts are null', () => {
    expect(partnerView(sohail)).toEqual({
      profile: null,
      event: null,
      projects: [],
      charity: null,
      partnershipSummary: null,
    });
  });

  it('renders only Renor and the draft banner for today’s data', () => {
    const html = renderPage(sohail);
    const text = textOf(html);
    for (const id of ['partner-profile', 'partner-event', 'partner-charity', 'partner-intro'])
      expect(html, id).not.toContain(`data-testid="${id}"`);
    expect(html).not.toContain('instagram.com');
    expect(text).not.toMatch(/\bnull\b|\bundefined\b|NaN/);
    // Outside the draft-only banner (which lists what is missing), nothing about him renders.
    const outsideBanner = html.slice(html.indexOf('</aside>'));
    expect(textOf(outsideBanner)).not.toMatch(/Meet |Fight details|Charity|Instagram/);
    expect(outsideBanner).not.toMatch(/Sohail|Boxing/i);
  });

  it('never ships placeholder prose', () => {
    for (const partner of [sohail, complete]) {
      const text = textOf(renderPage(partner));
      expect(text).not.toMatch(/lorem|ipsum|TBC|TBA|TODO|placeholder|coming soon|\[|\]|xx/i);
    }
  });

  it('renders each section once its data exists', () => {
    const html = renderPage(complete);
    const text = textOf(html);
    for (const id of ['partner-profile', 'partner-event', 'partner-charity', 'partner-intro'])
      expect(html, id).toContain(`data-testid="${id}"`);
    expect(text).toContain('Meet Example Name');
    expect(text).toContain('Fight details');
    expect(text).toContain('Renor’s first athlete partner');
    expect(text).toContain('Saturday 13 March 2027');
    expect(html).toContain('href="https://www.instagram.com/example.handle/"');
    expect(html).toContain('href="https://example.com/event"');
    expect(html).toContain('href="https://example.org/give"');
    expect(text).toContain('it does not mean Example Name uses or endorses any particular Renor');
  });

  it('keeps partial data from rendering half a section', () => {
    // Fight facts or a summary without a public name have no one to belong to.
    const noName = { ...complete, publicName: null };
    expect(partnerView(noName).profile).toBeNull();
    expect(partnerView(noName).event).toBeNull();
    expect(partnerView(noName).partnershipSummary).toBeNull();
    // A charity needs both its name and an https link.
    expect(partnerView({ ...complete, charity: { name: 'X', url: null } }).charity).toBeNull();
    expect(
      partnerView({ ...complete, charity: { name: null, url: 'https://x.org' } }).charity,
    ).toBeNull();
    expect(
      partnerView({ ...complete, charity: { name: 'X', url: 'http://x.org' } }).charity,
    ).toBeNull();
    // Only the known fight facts render.
    const linkOnly = {
      ...complete,
      event: {
        noun: 'Fight',
        date: null,
        name: null,
        venue: null,
        officialUrl: 'https://example.com/e',
      },
    };
    const text = textOf(renderPage(linkOnly));
    expect(text).toContain('Official event page');
    expect(text).not.toMatch(/Date|Venue|Event (?!page)/);
    // A blank string counts as unknown.
    expect(partnerView({ ...complete, publicName: '   ' }).profile).toBeNull();
  });

  it('keeps the charity link separate from the partnership and clearly optional', () => {
    const html = renderPage(complete);
    const partnership = html.slice(html.indexOf('id="partnership"'), html.indexOf('id="charity"'));
    expect(partnership).not.toContain('example.org');
    expect(textOf(html.slice(html.indexOf('id="charity"')))).toMatch(/Optional · Charity/);
  });
});

/* ── Hidden while in draft ───────────────────────────────────────────── */

describe('a draft stays out of search and navigation', () => {
  let previous: string | undefined;
  beforeEach(() => {
    previous = process.env.SKIP_ENV_VALIDATION;
    process.env.SKIP_ENV_VALIDATION = '1';
    vi.resetModules();
  });
  afterEach(() => {
    if (previous === undefined) delete process.env.SKIP_ENV_VALIDATION;
    else process.env.SKIP_ENV_VALIDATION = previous;
    vi.resetModules();
  });

  it('marks the page noindex and nofollow', () => {
    expect(isDraft(sohail)).toBe(true);
    const metadata = partnerMetadata(sohail);
    expect(metadata.robots).toMatchObject({ index: false, follow: false });
    expect(metadata.alternates?.canonical).toBe('/partners/sohail');
  });

  it('leaves the page out of /sitemap.xml', async () => {
    const { default: sitemap } = await import('../../src/app/sitemap');
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    // The program page is listed; no partner page is while every partner is a draft.
    expect(paths).toContain('/partners');
    expect(paths.some((p) => p.startsWith('/partners/'))).toBe(false);
    expect(partnerSeoRoutes()).toEqual([]);
  });

  it('is not linked from the navigation', () => {
    // Only the program page, /partners, is in the navigation: never a partner's own page.
    expect(navItems.some((item) => item.href.startsWith('/partners/'))).toBe(false);
  });

  it('shows the draft banner', () => {
    expect(textOf(renderPage(sohail))).toContain('Draft — awaiting approval');
  });

  it('goes public only once approved, with no banner and a sitemap entry', () => {
    expect(partnerRobots(complete)).toBeUndefined();
    expect(partnerMetadata(complete).robots).toBeUndefined();
    expect(partnerSeoRoutes([sohail, { ...complete, slug: 'example' }])).toEqual([
      { path: '/partners/example', priority: 0.5 },
    ]);
    expect(renderPage(complete)).not.toContain('Draft — awaiting approval');
  });

  it('refuses to approve a partner without a public name', () => {
    const premature = { ...sohail, status: 'approved' as const };
    expect(approvalProblems(premature)).toContain('publicName is required');
    expect(() => listedPartners([premature])).toThrow(/publicName is required/);
    expect(approvalProblems(complete)).toEqual([]);
    expect(() => listedPartners()).not.toThrow();
  });
});

/* ── Renor, accurately ───────────────────────────────────────────────── */

describe('what the page says about Renor', () => {
  it('names only features that are Available today', () => {
    expect(RENOR_LIVE_FEATURES.length).toBeGreaterThanOrEqual(4);
    for (const feature of RENOR_LIVE_FEATURES)
      expect(FEATURES.find((entry) => entry.id === feature.id)?.status, feature.id).toBe(
        'available',
      );
  });

  it('reuses the /renor introduction word for word', () => {
    const source = read('src/app/(custom)/renor/page.tsx').replace(/\s+/g, ' ');
    expect(source).toContain(RENOR_INTRO);
  });

  it('carries the core message, the approved description and the product link', () => {
    const html = renderPage(sohail);
    const text = textOf(html);
    expect(text).toContain(PARTNER_MESSAGE_TEXT);
    expect(text).toContain(RENOR_SUMMARY);
    expect(RENOR_APP.url).toBe('https://app.renor.app');
    expect(html).toContain('href="https://app.renor.app"');
    // Every new-tab link is safe and announced.
    for (const anchor of html.match(/<a [^>]*target="_blank"[^>]*>/g) ?? [])
      expect(anchor).toContain('rel="noopener noreferrer"');
  });
});

/* ── The digital pack ────────────────────────────────────────────────── */

/** PNG width and height from the IHDR chunk. */
function pngSize(file: string) {
  const buffer = readFileSync(file);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

describe('the partner kit', () => {
  const url = partnerPageUrl(sohail);

  it('points the QR code at the page URL', async () => {
    expect(url).toBe('https://renor.app/partners/sohail');
    expect(decodeQrPng(await qrPng(url))).toBe(url);
  });

  it('ships a QR PNG and SVG that encode the page URL', async () => {
    expect(decodeQrPng(readFileSync(path.join(kitDir, 'renor-sohail-qr.png')))).toBe(url);
    expect(read('partner-kits/sohail/renor-sohail-qr.svg')).toBe(await qrSvg(url));
  });

  it('ships the graphics at their sizes, the story with a QR code that reads back', () => {
    expect(pngSize(path.join(kitDir, 'renor-sohail-square-1080.png'))).toEqual({
      width: 1080,
      height: 1080,
    });
    const story = path.join(kitDir, 'renor-sohail-story-1080x1920.png');
    expect(pngSize(story)).toEqual({ width: 1080, height: 1920 });
    expect(decodeQrPng(readFileSync(story))).toBe(url);
  }, 30_000);

  it('copies the approved logo files unchanged', () => {
    const pairs = [
      ['public/assets/renor/founderlab-energy-orb.png', 'logo/renor-orb-440.png'],
      ['src/app/apple-icon.png', 'logo/renor-icon-180.png'],
      ['src/app/icon.png', 'logo/renor-icon-64.png'],
      ['src/app/icon.svg', 'logo/renor-icon.svg'],
    ];
    for (const [from, to] of pairs)
      expect(
        readFileSync(path.join(kitDir, to as string)).equals(
          readFileSync(path.join(root, from as string)),
        ),
        to,
      ).toBe(true);
  });

  it('lists every file in its README, and every listed file exists', () => {
    const readme = read('partner-kits/sohail/README.md');
    const files = [
      ...readdirSync(kitDir).filter((name) => name !== 'README.md' && name !== 'logo'),
      ...readdirSync(path.join(kitDir, 'logo')).map((name) => `logo/${name}`),
    ];
    for (const file of files) expect(readme, file).toContain(`\`${file}\``);
    for (const [, file] of readme.matchAll(/^\| `([^`]+)` \|/gm))
      expect(existsSync(path.join(kitDir, file as string)), file).toBe(true);
    for (const field of missingFields(sohail)) expect(readme).toContain(`\`${field.key}\``);
  });

  it('has no partner fact written into the graphic template', () => {
    const template = read('scripts/partner-kit/graphic.html');
    expect(template).not.toMatch(/sohail|boxing|boxer|fight night/i);
  });
});
