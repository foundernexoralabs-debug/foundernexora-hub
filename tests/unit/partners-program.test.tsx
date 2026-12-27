// @polsia:user-owned — the Renor Partners program: /partners lists approved partners only, shows
// an honest empty state, never links a draft, promises nothing that is not decided, and gives a
// real way to apply (an email written in the browser, with every question in it). Every kind of
// partner renders on the per-partner page.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PartnersRoute, { metadata } from '../../src/app/(custom)/partners/page';
import { PartnerPage } from '../../src/components/custom/partner';
import { PartnerApplyForm } from '../../src/components/custom/partner-apply';
import { PartnersProgramPage } from '../../src/components/custom/partners-program';
import { PARTNER_REGISTRY } from '../../src/content/partners/registry';
import { sohail } from '../../src/content/partners/sohail';
import { CONTACT_EMAIL } from '../../src/lib/business/ecosystem';
import {
  APPLICATION_EMAIL,
  APPLICATION_QUESTIONS,
  type ApplicationDraft,
  applicationMailto,
  applicationSubject,
  applicationText,
  CONSENT_TEXT,
  EMPTY_APPLICATION,
  normaliseLink,
  validateApplication,
} from '../../src/lib/business/partner-application';
import {
  PROGRAM_ASKS,
  PROGRAM_AUDIENCE,
  PROGRAM_EMPTY_STATE,
  PROGRAM_GETS,
  PROGRAM_GOOD_TO_KNOW,
  PROGRAM_STATUS,
  PROGRAM_STEPS,
} from '../../src/lib/business/partner-program';
import {
  approvedPartners,
  isFirstOfKind,
  listedPartners,
  missingFields,
  PARTNER_KIND_INFO,
  PARTNER_KINDS,
  PARTNER_MESSAGE_TEXT,
  PARTNERS,
  type PartnerKind,
  type PartnerProfile,
  partnerCards,
  partnerLine,
  partnerMetadata,
  partnerSentence,
  partnerSeoRoutes,
  partnerView,
} from '../../src/lib/business/partners';
import { navItems } from '../../src/lib/nav';

// Vitest has no CSS pipeline; the orb's stylesheet is irrelevant to what the page says.
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

/** Visible text of server-rendered markup. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/ ([,.:;])/g, '$1')
    .trim();

/** A filled-in, approved partner of any kind, for tests only: never part of the registry. */
function example(kind: PartnerKind, overrides: Partial<PartnerProfile> = {}): PartnerProfile {
  return {
    slug: `example-${kind}`,
    status: 'approved',
    kind,
    workingName: `Example ${kind}`,
    focus: null,
    publicName: `Example ${PARTNER_KIND_INFO[kind].label} Name`,
    organisation: `Example ${kind} organisation`,
    website: `https://www.example.com/${kind}/`,
    instagramHandle: `example.${kind}`,
    intro: `An introduction written by the ${kind} partner.`,
    photo: null,
    event: {
      date: '2027-03-13',
      name: `Example ${kind} event`,
      venue: 'Example Venue',
      officialUrl: 'https://example.com/event',
    },
    projects: [
      {
        name: `Example ${kind} project`,
        description: 'What the project is.',
        url: 'https://example.com/project',
      },
    ],
    charity: { name: null, url: null },
    partnershipSummary: `What both sides agreed to say about the ${kind} partnership.`,
    ...overrides,
  };
}

const everyKind = PARTNER_KINDS.map((kind) => example(kind));
const draft = example('creator', {
  slug: 'draft-creator',
  status: 'draft',
  workingName: 'Hidden Working Name',
  publicName: 'Hidden Draft Name',
});

const renderProgram = (partners: readonly PartnerProfile[]) =>
  renderToStaticMarkup(createElement(PartnersProgramPage, { cards: partnerCards(partners) }));

const liveHtml = renderToStaticMarkup(createElement(PartnersRoute));
const live = textOf(liveHtml);

/* ── The registry ────────────────────────────────────────────────────── */

describe('the partner registry', () => {
  it('is the one list every page reads, with unique, URL-safe slugs', () => {
    expect(PARTNERS).toBe(PARTNER_REGISTRY);
    expect(PARTNERS).toContain(sohail);
    const slugs = PARTNERS.map((partner) => partner.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const partner of PARTNERS) expect(PARTNER_KINDS).toContain(partner.kind);
  });

  it('refuses a slug used twice', () => {
    expect(() => listedPartners([sohail, { ...sohail }])).toThrow(/used twice/);
  });

  it('has a content file for every entry and no partner fact outside them', () => {
    for (const partner of PARTNERS)
      expect(read(`src/content/partners/${partner.slug}.ts`)).toContain(`slug: '${partner.slug}'`);
    for (const file of [
      'src/components/custom/partner.tsx',
      'src/components/custom/partners-program.tsx',
      'src/lib/business/partner-program.ts',
      'src/app/(custom)/partners/page.tsx',
    ])
      expect(read(file), file).not.toMatch(/sohail|boxing|boxer/i);
  });
});

/* ── /partners lists approved partners only ──────────────────────────── */

describe('/partners lists approved partners only', () => {
  it('returns approved partners and nothing else', () => {
    expect(approvedPartners([draft, ...everyKind]).map((partner) => partner.slug)).toEqual(
      everyKind.map((partner) => partner.slug),
    );
    expect(approvedPartners([draft, sohail])).toEqual([]);
    expect(partnerCards([draft, sohail])).toEqual([]);
  });

  it('shows a card for each approved partner, linked to their page', () => {
    const html = renderProgram([draft, ...everyKind]);
    expect(html).toContain('data-testid="partner-list"');
    expect(html).not.toContain('data-testid="partner-empty"');
    expect(html.match(/data-testid="partner-card"/g)).toHaveLength(everyKind.length);
    for (const partner of everyKind) {
      expect(html).toContain(`href="/partners/${partner.slug}"`);
      expect(textOf(html)).toContain(partner.publicName);
    }
  });

  it('never links, names or hints at a draft partner', () => {
    const html = renderProgram([draft, ...everyKind]);
    expect(html).not.toContain('/partners/draft-creator');
    expect(html).not.toContain(draft.workingName);
    expect(textOf(html)).not.toContain(draft.publicName);
    // Today's registry: the only partner is a draft, so no partner page is linked at all.
    expect(liveHtml).not.toMatch(/href="\/partners\/[^"]/);
    expect(liveHtml).not.toMatch(/sohail|boxing/i);
  });

  it('shows the empty state when there are no approved partners', () => {
    for (const html of [liveHtml, renderProgram([]), renderProgram([draft])]) {
      expect(html).toContain('data-testid="partner-empty"');
      expect(html).not.toContain('data-testid="partner-list"');
      expect(html).not.toContain('data-testid="partner-card"');
      expect(textOf(html)).toContain(PROGRAM_EMPTY_STATE.title);
    }
    expect(PROGRAM_EMPTY_STATE.title).toBe('The first partners are being prepared.');
  });

  it('keeps drafts out of the sitemap list even beside approved partners', () => {
    expect(partnerSeoRoutes([draft, ...everyKind]).map((route) => route.path)).toEqual(
      everyKind.map((partner) => `/partners/${partner.slug}`),
    );
  });
});

/* ── What the program page says ──────────────────────────────────────── */

describe('the program page', () => {
  it('says what the program is, with its honest status', () => {
    expect(live).toContain('Renor Partners');
    expect(live).toContain(PARTNER_MESSAGE_TEXT);
    expect(PARTNER_MESSAGE_TEXT).toBe('Renor supports people who turn ambition into action.');
    expect(PROGRAM_STATUS.label).toBe('Early program');
    expect(live).toContain('Early program');
    expect(liveHtml.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it('names every kind of partner', () => {
    expect(PROGRAM_AUDIENCE.map((entry) => entry.kind)).toEqual([...PARTNER_KINDS]);
    for (const kind of PARTNER_KINDS) {
      expect(liveHtml).toContain(`data-kind="${kind}"`);
      expect(live).toContain(PARTNER_KIND_INFO[kind].plural);
      expect(live).toContain(PARTNER_KIND_INFO[kind].blurb);
    }
  });

  it('states exactly what is decided: a page, a digital pack and the logo files', () => {
    expect(PROGRAM_GETS.map((point) => point.id)).toEqual(['page', 'pack', 'logo']);
    expect(PROGRAM_GETS[0]?.title).toBe('A partner page on renor.app');
    expect(PROGRAM_GETS[1]?.text).toMatch(/graphics/i);
    expect(PROGRAM_GETS[1]?.text).toMatch(/QR/);
    expect(PROGRAM_GETS[2]?.title).toMatch(/logo files/);
    for (const point of [...PROGRAM_GETS, ...PROGRAM_ASKS]) {
      expect(live).toContain(point.title);
      expect(live).toContain(point.text);
    }
  });

  it('explains how it works in three steps, ending with the partner’s approval', () => {
    expect(PROGRAM_STEPS).toHaveLength(3);
    expect(PROGRAM_STEPS.map((step) => step.title)).toEqual([
      'Apply',
      'Renor prepares your page and pack',
      'You approve before anything goes public',
    ]);
    for (const step of PROGRAM_STEPS) expect(live).toContain(step.text);
  });

  it('states no money amount, payment term or guarantee', () => {
    expect(live).not.toMatch(/[£$€]\s?\d|\d+\s?(gbp|usd|eur|pounds|dollars)\b/i);
    expect(live).not.toMatch(
      /\b(paid|pays?|salary|fee|fees|commission|revenue|stipend|sponsorship money|per month|guarantee[ds]?|free of charge)\b/i,
    );
    // The only mentions of payment are that an application never asks for payment details.
    expect(live.match(/payment/gi)).toHaveLength(1);
    expect(live).toContain('Renor never asks for bank, ID or payment details in an application.');
    expect(live).toContain('agreed with each partner individually and is not published here');
    for (const line of PROGRAM_GOOD_TO_KNOW) expect(live).toContain(line);
  });

  it('carries no fake partners, numbers, testimonials or placeholder prose', () => {
    expect(live).not.toMatch(/lorem|ipsum|TBC|TBA|TODO|placeholder|coming soon|testimonial/i);
    expect(live).not.toMatch(/\b\d+\+?\s+(partners|athletes|creators|businesses|communities)\b/i);
    expect(live).not.toMatch(/\bnull\b|\bundefined\b|NaN/);
    expect(live).not.toMatch(/\bbots?\b/i);
    expect(liveHtml).not.toContain('<blockquote');
  });

  it('has complete metadata at its canonical address and stays indexable', () => {
    expect(metadata.alternates?.canonical).toBe('/partners');
    expect(String(metadata.description)).toContain('Renor Partners');
    expect(metadata.robots).toBeUndefined();
  });

  it('makes every new-tab link safe and every in-page link land somewhere', () => {
    for (const anchor of liveHtml.match(/<a [^>]*target="_blank"[^>]*>/g) ?? [])
      expect(anchor).toContain('rel="noopener noreferrer"');
    for (const [, id] of liveHtml.matchAll(/href="#([^"]+)"/g))
      expect(liveHtml, `#${id}`).toContain(`id="${id}"`);
  });
});

/* ── Discoverability ─────────────────────────────────────────────────── */

describe('finding the program', () => {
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

  it('is in the Company menu and the footer, as the index page only', () => {
    const entries = navItems.filter((item) => item.href.startsWith('/partners'));
    expect(entries.map((item) => [item.href, item.group, item.menu])).toEqual([
      ['/partners', 'primary', 'Company'],
      ['/partners', 'footer', 'Company'],
    ]);
    expect(entries.every((item) => item.label === 'Partners')).toBe(true);
  });

  it('puts /partners in the sitemap once, and no draft', async () => {
    const { default: sitemap } = await import('../../src/app/sitemap');
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    expect(paths.filter((entry) => entry === '/partners')).toHaveLength(1);
    for (const partner of PARTNERS.filter((entry) => entry.status !== 'approved'))
      expect(paths).not.toContain(`/partners/${partner.slug}`);
    expect(paths).not.toContain('/partners/sohail');
  });

  it('links each partner page back to the program', () => {
    const html = renderToStaticMarkup(createElement(PartnerPage, { partner: sohail }));
    expect(html).toContain('href="/partners"');
  });
});

/* ── Every kind of partner renders ───────────────────────────────────── */

describe('the partner page works for every kind', () => {
  it.each(everyKind.map((partner) => [partner.kind, partner] as const))(
    'renders a complete %s partner',
    (kind, partner) => {
      const html = renderToStaticMarkup(createElement(PartnerPage, { partner }));
      const text = textOf(html);
      const info = PARTNER_KIND_INFO[kind];
      expect(text).toContain(`Meet ${partner.publicName}`);
      expect(text).toContain(`Renor × ${partner.publicName}`);
      // With no stated focus the chip is the kind itself.
      expect(partnerView(partner, everyKind).profile?.chip).toBe(info.label);
      for (const id of [
        'partner-profile',
        'partner-intro',
        'partner-summary',
        'partner-organisation',
        'partner-event',
        'partner-projects',
      ])
        expect(html, id).toContain(`data-testid="${id}"`);
      expect(text).toContain('Event details');
      expect(text).toContain(`Example ${kind} project`);
      expect(html).toContain(`href="https://www.example.com/${kind}/"`);
      expect(text).toContain(`example.com/${kind}`);
      expect(html).toContain(`href="https://www.instagram.com/example.${kind}/"`);
      expect(html).not.toContain('Draft — awaiting approval');
      expect(text).not.toMatch(/\bnull\b|\bundefined\b|NaN|lorem|placeholder/i);
      // Nothing from another kind leaks in: no sport or fight wording unless the data says so.
      expect(text).not.toMatch(/fight|boxing|sport/i);
      if (kind !== 'athlete') expect(text).not.toMatch(/athlete/i);
    },
  );

  it('words each kind’s partnership truthfully', () => {
    for (const partner of everyKind) {
      const line = partnerLine(partner, everyKind);
      const noun = PARTNER_KIND_INFO[partner.kind].partner;
      // "Something else" is not one kind, so nobody is ever its first.
      expect(line).toBe(partner.kind === 'other' ? 'A Renor partner' : `Renor’s first ${noun}`);
      expect(String(partnerMetadata(partner, everyKind).description)).toContain(
        partnerSentence(partner, everyKind),
      );
    }
    const second = example('athlete', { slug: 'second-athlete' });
    const both = [example('athlete'), second];
    expect(isFirstOfKind(second, both)).toBe(false);
    expect(partnerLine(second, both)).toBe('A Renor athlete partner');
    expect(partnerSentence(second, both)).toBe(`${second.publicName} is a Renor athlete partner.`);
    expect(partnerSentence(sohail)).toBe('Renor’s first athlete partnership.');
  });

  it('asks each kind only for the facts that fit it', () => {
    const empty = (kind: PartnerKind) =>
      example(kind, {
        status: 'draft',
        publicName: null,
        organisation: null,
        website: null,
        instagramHandle: null,
        intro: null,
        event: { date: null, name: null, venue: null, officialUrl: null },
        projects: [],
        partnershipSummary: null,
      });
    for (const kind of PARTNER_KINDS) {
      const keys = missingFields(empty(kind)).map((field) => field.key);
      expect(keys, kind).toEqual([...PARTNER_KIND_INFO[kind].asks]);
      expect(keys[0], kind).toBe('publicName');
      expect(keys.at(-1), kind).toBe('partnershipSummary');
      // Fully filled in (bar the photo and the optional charity), nothing else is chased.
      expect(
        missingFields(example(kind))
          .map((field) => field.key)
          .filter((key) => !key.startsWith('charity')),
        kind,
      ).toEqual(['photo']);
    }
    expect(missingFields(empty('business')).map((field) => field.key)).not.toContain('event.date');
    expect(missingFields(empty('student')).map((field) => field.key)).toContain('organisation');
    expect(missingFields(empty('community')).map((field) => field.label)).toContain('Event date');
  });

  it('drops links that are not https rather than rendering them', () => {
    const unsafe = example('business', {
      website: 'http://example.com',
      projects: [{ name: 'Shop', description: null, url: 'javascript:alert(1)' }],
    });
    const view = partnerView(unsafe, [unsafe]);
    expect(view.profile?.website).toBeNull();
    expect(view.projects).toEqual([{ name: 'Shop', description: null, url: null }]);
    expect(() => listedPartners([unsafe])).toThrow(/website must be https/);
  });
});

/* ── Applying ────────────────────────────────────────────────────────── */

const filled: ApplicationDraft = {
  publicName: 'Example Name',
  kind: 'creator',
  link: 'instagram.com/example.name',
  about: 'I make short films about the town I grew up in.',
  support: 'A page to send people to before the premiere.',
  email: 'person@example.com',
  consent: true,
};

describe('applying by email', () => {
  it('asks the seven questions, in order', () => {
    expect(APPLICATION_QUESTIONS.map((question) => question.id)).toEqual([
      'publicName',
      'kind',
      'link',
      'about',
      'support',
      'email',
      'consent',
    ]);
  });

  it('puts every question in the empty email template', () => {
    const template = applicationText();
    APPLICATION_QUESTIONS.forEach((question, index) => {
      expect(template, question.id).toContain(`${index + 1}. ${question.prompt}:`);
    });
    expect(template).toContain(CONSENT_TEXT);
    for (const kind of ['athlete', 'creator', 'business', 'community', 'student', 'something else'])
      expect(template).toContain(kind);
    expect(template).toContain('do not include bank, ID or payment details');
    // Short enough for every email app to keep whole.
    expect(encodeURIComponent(template).length).toBeLessThan(1900);
  });

  it('addresses the email to the site’s existing contact address', () => {
    expect(APPLICATION_EMAIL).toBe(CONTACT_EMAIL);
    const href = applicationMailto();
    expect(href.startsWith(`mailto:${CONTACT_EMAIL}?subject=`)).toBe(true);
    const params = new URLSearchParams(href.slice(href.indexOf('?') + 1));
    expect(params.get('subject')).toBe('Renor Partners application');
    expect(params.get('body')).toBe(applicationText());
    expect(liveHtml).toContain(`href="${href.replace(/&/g, '&amp;')}"`);
  });

  it('writes the answers under their questions', () => {
    const text = applicationText(filled);
    expect(text).toContain('1. Public name (the name you would want on your page):\nExample Name');
    expect(text).toContain('\nCreator\n');
    expect(text).toContain('\nhttps://instagram.com/example.name\n');
    expect(text).toContain(filled.about);
    expect(text).toContain(filled.support);
    expect(text).toContain('\nperson@example.com\n');
    expect(text).toContain(`7. Consent:\n${CONSENT_TEXT}`);
    expect(text).not.toContain('Keep the next line');
    expect(applicationSubject(filled)).toBe('Renor Partners application: Example Name');
    // The longest valid application still fits a mailto link.
    const longest = { ...filled, about: 'a'.repeat(600), support: 'b'.repeat(400) };
    expect(validateApplication(longest)).toEqual({});
    expect(applicationMailto(longest).length).toBeLessThan(2000);
  });

  it('validates every field', () => {
    expect(validateApplication(filled)).toEqual({});
    expect(Object.keys(validateApplication(EMPTY_APPLICATION)).sort()).toEqual(
      ['about', 'consent', 'email', 'kind', 'link', 'publicName', 'support'].sort(),
    );
    const bad = (patch: Partial<ApplicationDraft>) =>
      Object.keys(validateApplication({ ...filled, ...patch }));
    expect(bad({ publicName: ' ' })).toEqual(['publicName']);
    expect(bad({ publicName: 'x'.repeat(81) })).toEqual(['publicName']);
    expect(bad({ kind: '' })).toEqual(['kind']);
    expect(bad({ kind: 'robot' as never })).toEqual(['kind']);
    expect(bad({ link: 'not a link' })).toEqual(['link']);
    expect(bad({ link: '@handle' })).toEqual(['link']);
    expect(bad({ about: 'Too short' })).toEqual(['about']);
    expect(bad({ about: 'a'.repeat(601) })).toEqual(['about']);
    expect(bad({ support: 'Help' })).toEqual(['support']);
    expect(bad({ support: 'b'.repeat(401) })).toEqual(['support']);
    expect(bad({ email: 'person@' })).toEqual(['email']);
    expect(bad({ email: 'person at example.com' })).toEqual(['email']);
    expect(bad({ consent: false })).toEqual(['consent']);
  });

  it('accepts links the way people type them, as https', () => {
    expect(normaliseLink('example.com')).toBe('https://example.com');
    expect(normaliseLink(' https://www.example.com/shop/ ')).toBe('https://www.example.com/shop');
    expect(normaliseLink('http://example.com')).toBe('https://example.com');
    expect(normaliseLink('javascript:alert(1)')).toBeNull();
    expect(normaliseLink('user:pass@example.com')).toBeNull();
    expect(normaliseLink('localhost')).toBeNull();
  });

  it('says plainly that it is an email, sends nothing to a server and asks for no bank or ID', () => {
    expect(live).toContain('Apply by email');
    expect(live).toContain('This is an email, not an upload.');
    expect(live).toContain(
      'It opens in your own email app, addressed to Renor, and you press send.',
    );
    expect(live).toContain(CONTACT_EMAIL);
    const source =
      read('src/components/custom/partner-apply.tsx') +
      read('src/lib/business/partner-application.ts');
    expect(source).not.toMatch(/fetch\(|apiFetch|XMLHttpRequest|sendBeacon|localStorage/);
    expect(liveHtml).not.toMatch(/<form[^>]*\saction=/);
    expect(liveHtml).not.toMatch(/name="(iban|account|sort-?code|passport|card)/i);
  });
});

/* ── The form, in a browser ──────────────────────────────────────────── */

describe('the application form', () => {
  let container: HTMLDivElement;
  let reactRoot: Root;
  const opened: string[] = [];

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    opened.length = 0;
    container = document.createElement('div');
    document.body.append(container);
    reactRoot = createRoot(container);
    act(() => {
      reactRoot.render(
        createElement(PartnerApplyForm, { openEmail: (href: string) => opened.push(href) }),
      );
    });
  });
  afterEach(() => {
    act(() => reactRoot.unmount());
    container.remove();
  });

  const field = <T extends HTMLElement>(name: string) => {
    const element = container.querySelector<T>(`[data-field="${name}"]`);
    if (!element) throw new Error(`no field ${name}`);
    return element;
  };
  const type = (name: string, value: string) => {
    const element = field<HTMLInputElement | HTMLTextAreaElement>(name);
    const proto =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(element, value);
    act(() => {
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const submit = () =>
    act(() => {
      container
        .querySelector('form')
        ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

  it('labels every field and has one for every question', () => {
    for (const question of APPLICATION_QUESTIONS) {
      const element = field<HTMLInputElement>(question.id);
      expect(
        element.labels?.length || element.closest('fieldset, label'),
        question.id,
      ).toBeTruthy();
    }
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(PARTNER_KINDS.length);
    expect(container.querySelector('input[type="file"], input[type="password"]')).toBeNull();
  });

  it('shows what is missing, moves focus to the first problem and opens no email', () => {
    submit();
    expect(opened).toEqual([]);
    expect(container.querySelector('[data-testid="partner-apply-ready"]')).toBeNull();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('7 answers need');
    const name = field<HTMLInputElement>('publicName');
    expect(name.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(name);
    const describedBy = name.getAttribute('aria-describedby') ?? '';
    expect(
      describedBy
        .split(' ')
        .map((id) => document.getElementById(id)?.textContent)
        .join(' '),
    ).toContain('Add the name you would want shown.');
  });

  it('writes the email and shows the success state once every answer is valid', () => {
    type('publicName', filled.publicName);
    act(() => container.querySelector<HTMLInputElement>('input[value="creator"]')?.click());
    type('link', filled.link);
    type('about', filled.about);
    type('support', filled.support);
    type('email', filled.email);
    act(() => field<HTMLInputElement>('consent').click());
    submit();

    expect(opened).toEqual([applicationMailto(filled)]);
    const ready = container.querySelector('[data-testid="partner-apply-ready"]');
    expect(ready?.textContent).toContain('One step left: press send');
    expect(ready?.textContent).toContain('nothing has been sent from this page');
    expect(ready?.querySelector('pre')?.textContent).toBe(applicationText(filled));
    expect(ready?.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(
      applicationMailto(filled),
    );
    expect(document.activeElement?.textContent).toBe('One step left: press send');
    // Editing brings the answers back, untouched.
    const edit = [...(ready?.querySelectorAll('button') ?? [])].find((button) =>
      button.textContent?.includes('Edit my answers'),
    );
    act(() => edit?.click());
    expect(field<HTMLInputElement>('publicName').value).toBe(filled.publicName);
  });
});
