// @polsia:user-owned — Release 9 is prepared behind one switch (src/lib/business/release-9.ts).
//
// With the switch off (the default), no Release 9-only claim renders on any page, in the
// structured data or in the Renor Guide. With it on, the release notes, the build-log entry, the
// capabilities and the feature cards all appear, and the two unproven items stay labelled as
// unproven. Plans are always worded by the model the founder approved on 28 November 2026: chat,
// live calls, your own keys and local models are free for everyone; Lifetime is one payment, no
// renewal, for the heavier work; hosted AI is a separate plan.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
// Stylesheets are not under test, and the PostCSS pipeline does not run in Vitest.
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/product-tour.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

const RELEASE_9 = '../../src/lib/business/release-9';
/** A real-looking ISO date for the "on" state; any valid date works. */
const LIVE_ON = '2026-12-03';

/** Visible text and attribute-free markup of a rendered page. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

type PageModule = { default: () => React.ReactElement };

const PAGES = {
  home: '../../src/app/(setup)/page',
  renor: '../../src/app/(custom)/renor/page',
  capabilities: '../../src/app/(custom)/renor/capabilities/page',
  whatsNew: '../../src/app/(custom)/renor/whats-new/page',
  plans: '../../src/app/(custom)/renor/plans/page',
} as const;

/** The full build log as /zero-to-proof renders it (the page itself imports a blurred photo). */
async function renderBuildLog(): Promise<string> {
  const { BuildLog } = await import('../../src/components/custom/build-log');
  const { MILESTONES } = await import('../../src/lib/business/ecosystem');
  return renderToStaticMarkup(createElement(BuildLog, { entries: MILESTONES }));
}

async function renderPage(key: keyof typeof PAGES): Promise<string> {
  const mod = (await import(/* @vite-ignore */ PAGES[key])) as PageModule;
  return renderToStaticMarkup(createElement(mod.default));
}

/** Loads the site with the switch set to `liveOn`, fresh, so every module re-reads it. */
async function withSwitch(liveOn: string | null) {
  vi.resetModules();
  vi.doMock(RELEASE_9, async (importOriginal) => {
    const original = await importOriginal<typeof import('../../src/lib/business/release-9')>();
    return { ...original, RELEASE_9_LIVE_ON: liveOn, RELEASE_9_LIVE: liveOn !== null };
  });
  const release9 = await import('../../src/lib/business/release-9');
  return release9;
}

afterEach(() => {
  vi.doUnmock(RELEASE_9);
  vi.resetModules();
});

describe('the switch', () => {
  it('is off by default: Release 9 is not live until someone says so', async () => {
    vi.resetModules();
    const release9 = await import('../../src/lib/business/release-9');
    expect(release9.RELEASE_9_LIVE_ON).toBeNull();
    expect(release9.RELEASE_9_LIVE).toBe(false);
  });

  it('is one value in one file, and its "on" value is a real ISO date', async () => {
    const { readFileSync } = await import('node:fs');
    const path = await import('node:path');
    const source = readFileSync(
      path.resolve(__dirname, '../../src/lib/business/release-9.ts'),
      'utf-8',
    );
    expect(source.match(/export const RELEASE_9_LIVE_ON\b/g)).toHaveLength(1);
    expect(source).toContain('export const RELEASE_9_LIVE: boolean = RELEASE_9_LIVE_ON !== null;');
    expect(Number.isNaN(Date.parse(`${LIVE_ON}T00:00:00Z`))).toBe(false);
  });
});

describe('with the switch off, no Release 9-only claim renders', () => {
  it.each(Object.keys(PAGES) as (keyof typeof PAGES)[])('on %s', async (key) => {
    const { RELEASE_9_ONLY_PHRASES } = await withSwitch(null);
    const html = await renderPage(key);
    const text = textOf(html);
    for (const phrase of RELEASE_9_ONLY_PHRASES) {
      expect(text, `${key}: “${phrase}”`).not.toContain(phrase);
      // The structured data (JSON-LD) is inside the markup, not the visible text.
      expect(html, `${key} markup: “${phrase}”`).not.toContain(phrase);
    }
  });

  it('in the build log on Zero to Proof', async () => {
    const { RELEASE_9_ONLY_PHRASES } = await withSwitch(null);
    const text = textOf(await renderBuildLog());
    for (const phrase of RELEASE_9_ONLY_PHRASES) expect(text, `“${phrase}”`).not.toContain(phrase);
    expect(text).toContain('Release 7: quicker, and one continuous Chat');
  });

  it('in the data every page and the Guide read from', async () => {
    const { RELEASE_9_ONLY_PHRASES } = await withSwitch(null);
    const { CAPABILITIES, CAPABILITY_AREAS } = await import('../../src/lib/business/capabilities');
    const { FEATURES } = await import('../../src/lib/business/launch');
    const { MILESTONES, RENOR_AREAS } = await import('../../src/lib/business/ecosystem');
    const { RELEASES, LATEST_RELEASE } = await import('../../src/lib/business/releases');
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const { identityGraph } = await import('../../src/lib/business/search-identity');
    const everything = JSON.stringify({
      CAPABILITIES,
      CAPABILITY_AREAS,
      FEATURES,
      MILESTONES,
      RENOR_AREAS,
      RELEASES,
      KNOWLEDGE,
      graph: identityGraph(),
    });
    for (const phrase of RELEASE_9_ONLY_PHRASES)
      expect(everything, `“${phrase}”`).not.toContain(phrase);
    expect(LATEST_RELEASE.title).toBe('Release 7');
    expect(RELEASES.map((release) => release.id)).not.toContain('release-9');
  });
});

describe('with the switch on, Release 9 renders', () => {
  it('at the top of What’s new: the founder’s note, every group, and what is still being proven', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const text = textOf(await renderPage('whatsNew'));
    expect(text).toContain('Release 9 is live now.');
    expect(text).toContain(release9.RELEASE_9_INTRO);
    for (const group of release9.RELEASE_9_GROUPS) {
      expect(text).toContain(group.title);
      for (const note of group.notes) expect(text).toContain(textOf(note));
    }
    expect(text).toContain('Still being proven with real AI providers');
    for (const item of release9.RELEASE_9_STILL_PROVING) expect(text).toContain(item);
    expect(text).toContain('3 December 2026');
    expect(text).toContain(release9.RELEASE_8_NOTE);
    // Release 9 sits above Release 7.
    expect(text.indexOf('Release 9')).toBeLessThan(text.indexOf('Release 7'));
  });

  it('on the home page: the release link and the newest build-log entry', async () => {
    await withSwitch(LIVE_ON);
    const html = await renderPage('home');
    const text = textOf(html);
    expect(text).toContain('What’s new in Release 9');
    expect(html).toContain('href="/renor/whats-new#release-9"');
    expect(text).toContain('Release 9: your things follow you, and work keeps going');
  });

  it('on /renor/capabilities and in the structured data', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const html = await renderPage('capabilities');
    const text = textOf(html);
    for (const capability of release9.RELEASE_9_CAPABILITIES) {
      expect(text, capability.id).toContain(textOf(capability.name));
      expect(capability.status, capability.id).toBe('preview');
    }
    for (const updated of Object.values(release9.RELEASE_9_CAPABILITY_TEXT))
      expect(text).toContain(textOf(updated));
    const { identityGraph } = await import('../../src/lib/business/search-identity');
    const graph = JSON.stringify(identityGraph());
    expect(graph).toContain('Your Mac keeps working');
    expect(graph).toContain('Keys that follow your account');
  });

  it('as feature cards on /renor, before anything planned', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const text = textOf(await renderPage('renor'));
    for (const feature of release9.RELEASE_9_FEATURES) expect(text).toContain(feature.title);
    const { FEATURES } = await import('../../src/lib/business/launch');
    const lastNew = Math.max(
      ...release9.RELEASE_9_FEATURES.map((f) => FEATURES.findIndex((x) => x.id === f.id)),
    );
    const firstPlanned = FEATURES.findIndex((feature) => feature.status === 'planned');
    expect(lastNew).toBeLessThan(firstPlanned);
  });

  it('in the build log on Zero to Proof, dated the day it went live', async () => {
    await withSwitch(LIVE_ON);
    const { MILESTONES } = await import('../../src/lib/business/ecosystem');
    expect(MILESTONES[0]?.date).toBe(LIVE_ON);
    const text = textOf(await renderBuildLog());
    expect(text).toContain('Release 9: your things follow you, and work keeps going');
  });

  it('in the Renor Guide', async () => {
    await withSwitch(LIVE_ON);
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const entry = KNOWLEDGE.find((item) => item.id === 'release-9');
    expect(entry?.answer).toMatch(/Still being proven with real AI providers/);
    expect(entry?.source.href).toBe('/renor/whats-new#release-9');
    expect(KNOWLEDGE.find((item) => item.id === 'latest-release')?.answer).toMatch(
      /^Release 9 is the newest Renor release/,
    );
  });
});

describe('Release 9 copy stays honest', () => {
  it('never claims the two unproven items as proven, done or fixed for good', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const notes = release9.RELEASE_9_GROUPS.flatMap((group) => group.notes).join(' ');
    // The first-message fix and the self-repair loop appear only under "still being proven".
    expect(notes).not.toMatch(/first message/i);
    expect(notes).not.toMatch(/repair/i);
    expect(release9.RELEASE_9_STILL_PROVING).toHaveLength(2);
    for (const item of release9.RELEASE_9_STILL_PROVING)
      expect(item).toMatch(/not yet been confirmed with real AI providers/);
  });

  it('has no fake numbers, testimonials or hype, and never says "bot"', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const copy = JSON.stringify({
      intro: release9.RELEASE_9_INTRO,
      groups: release9.RELEASE_9_GROUPS,
      proving: release9.RELEASE_9_STILL_PROVING,
      caps: release9.RELEASE_9_CAPABILITIES,
      features: release9.RELEASE_9_FEATURES,
      milestone: release9.release9Milestone(LIVE_ON),
    });
    expect(copy).not.toMatch(/\bbots?\b/i);
    expect(copy).not.toMatch(
      /revolutionar|game[- ]chang|blazing|10x|lightning[- ]fast|best[- ]in[- ]class/i,
    );
    expect(copy).not.toMatch(/\d+\s?%|\b\d{2,}[,\d]* (?:users|customers|teams|people)\b/i);
    expect(copy).not.toMatch(/testimonial|“[^”]*” —/i);
    // No placeholder years: the only year in the copy is the one the switch carries.
    expect(copy.match(/\b20\d\d\b/g) ?? []).toEqual(
      (copy.match(/\b20\d\d\b/g) ?? []).filter((year) => year === LIVE_ON.slice(0, 4)),
    );
    // Gmail and Calendar writes need setup that is not done: they are not announced.
    expect(copy).not.toMatch(/Gmail|Calendar/);
  });
});

describe('pricing follows the model the founder approved on 28 November 2026', () => {
  const HEAVIER = [
    'Code AI and the Website Builder without the weekly limit',
    'More projects',
    'Background jobs on your Mac',
    'Agents working in parallel',
  ];

  it('chat, live calls, your own keys and local models are free for everyone, with no credits', async () => {
    vi.resetModules();
    const { FREE_FOR_EVERYONE, PLANS } = await import('../../src/lib/business/plans');
    expect(FREE_FOR_EVERYONE.summary).toBe(
      'Chat, live calls, your own keys and local models are free for everyone.',
    );
    expect([...FREE_FOR_EVERYONE.includes]).toEqual([
      'Chat, conversation and live calls',
      'Your own API keys',
      'Local models, such as Ollama or LM Studio',
    ]);
    expect(FREE_FOR_EVERYONE.note).toBe(
      'No credits are used when the answer comes from your own key or a local model.',
    );
    // Free stays open and free; nothing about it is priced or paused.
    const free = PLANS.find((plan) => plan.id === 'free');
    expect(free?.state).toBe('open');
    expect(free?.price.amount).toBe(0);
  });

  it('Lifetime is one payment, no renewal, for the heavier work; hosted AI is a separate plan', async () => {
    vi.resetModules();
    const { HOSTED_AI_NOTICE, LIFETIME } = await import('../../src/lib/business/plans');
    expect([...LIFETIME.terms]).toEqual(['One payment', 'No renewal', 'Heavier work unlocked']);
    expect(LIFETIME.headline).toBe('One payment, no renewal. It unlocks the heavier work.');
    expect(LIFETIME.summary).toBe(
      'One payment, no renewal: Code AI and the Website Builder without the weekly limit, more projects, background jobs on your Mac and agents working in parallel.',
    );
    expect([...LIFETIME.includes]).toEqual(HEAVIER);
    expect(LIFETIME.hostedAi).toBe(HOSTED_AI_NOTICE);
    expect(HOSTED_AI_NOTICE).toBe('Hosted AI, Renor’s own online providers, is a separate plan.');
    const all = JSON.stringify(LIFETIME);
    expect(all).not.toMatch(
      /forever|for life|unlimited|lifetime updates|future (?:plugin|update)/i,
    );
    // The superseded 25 November rule: Lifetime is not "local models only", and own keys are not
    // a separate plan. What is free for everyone is never listed as something Lifetime sells.
    expect(all).not.toMatch(/local models|API key|not included|separate plans/i);
    for (const line of LIFETIME.includes)
      expect(line).not.toMatch(/chat|live call|own key|Ollama|LM Studio/i);
    // Not on sale: no price, no checkout, an early list by email.
    expect(LIFETIME.state).toBe('not-on-sale');
    expect(all).not.toMatch(/£\s?\d/);
    expect(LIFETIME.action.kind).toBe('early-list');
    expect(LIFETIME.action.href).toMatch(/^mailto:/);
  });

  it('the plans page says it in those words, and calls the monthly plans paused', async () => {
    await withSwitch(null);
    const html = await renderPage('plans');
    const text = textOf(html);
    const cardOf = (id: string) => {
      const start = html.indexOf(`aria-labelledby="plan-${id}"`);
      return textOf(html.slice(start, html.indexOf('</article>', start)));
    };
    const lifetimeCard = cardOf('lifetime');
    expect(lifetimeCard).toContain('Not on sale yet');
    expect(lifetimeCard).not.toMatch(/forever|unlimited|£\s?\d/i);
    for (const term of ['One payment', 'No renewal', 'Heavier work unlocked'])
      expect(lifetimeCard).toContain(term);
    for (const line of HEAVIER) expect(lifetimeCard).toContain(line);
    expect(lifetimeCard).toContain('Hosted AI, Renor’s own online providers, is a separate plan.');
    expect(lifetimeCard).toContain('Price published when it goes on sale');
    // The Free card says what is free for everyone.
    const freeCard = cardOf('free');
    expect(freeCard).toContain('Free for everyone, always');
    for (const line of [
      'Chat, conversation and live calls',
      'Your own API keys',
      'Local models, such as Ollama or LM Studio',
      'No credits are used when the answer comes from your own key or a local model.',
    ])
      expect(freeCard).toContain(line);
    // The paused monthly cards do not repeat it, and the old rule is gone from the whole page.
    expect(cardOf('pro')).not.toContain('Free for everyone, always');
    expect(text).toContain(
      'Chat, live calls, your own keys and local models are free for everyone.',
    );
    expect(text).not.toMatch(
      /Local models only|not included in Lifetime|on your own local models/i,
    );
    expect(text).toContain('Monthly plans · paused');
    expect(text).not.toMatch(/forever/i);
    expect(text).not.toMatch(/Recommended/);
    // Hosting and publishing charges are not decided: no price and no date for them anywhere.
    expect(text).not.toMatch(/(?:hosting|publishing)[^.]*(?:£\s?\d|per month|from \d)/i);
  });

  it('every other place that names Lifetime uses the same rule', async () => {
    await withSwitch(LIVE_ON);
    const { CAPABILITIES } = await import('../../src/lib/business/capabilities');
    const { FEATURES } = await import('../../src/lib/business/launch');
    const { PLAN_FAQ } = await import('../../src/lib/business/plans');
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const release9 = await import('../../src/lib/business/release-9');
    const mentions = [
      CAPABILITIES.find((c) => c.id === 'access-paid-plans')?.text,
      FEATURES.find((f) => f.id === 'billing')?.text,
      PLAN_FAQ.find((item) => /Lifetime/.test(item.q))?.a,
      KNOWLEDGE.find((entry) => entry.id === 'plan-lifetime')?.answer,
      KNOWLEDGE.find((entry) => entry.id === 'plans-overview')?.answer,
      release9.RELEASE_9_GROUPS.flatMap((group) => group.notes).find((note) =>
        note.startsWith('Lifetime'),
      ),
    ];
    for (const mention of mentions) {
      expect(mention).toBeDefined();
      expect(mention).toMatch(/one payment/i);
      expect(mention).toMatch(/no renewal/i);
      expect(mention).toMatch(/Code AI and the Website Builder without the weekly limit/);
      expect(mention).toMatch(/more projects/i);
      expect(mention).toMatch(/background jobs on your Mac/i);
      expect(mention).toMatch(/agents (?:working )?in parallel/i);
      expect(mention).not.toMatch(/forever|unlimited/i);
      expect(mention).not.toMatch(
        /local models only|on your own local models|not included in Lifetime/i,
      );
    }
    // The FAQ and the Guide also say what is free, and that hosted AI is separate.
    for (const answer of [mentions[2], mentions[3], mentions[4]]) {
      expect(answer).toContain(
        'Chat, live calls, your own keys and local models are free for everyone.',
      );
      expect(answer).toContain('Hosted AI, Renor’s own online providers, is a separate plan.');
    }
    expect(PLAN_FAQ.find((item) => /free for everyone/i.test(item.q))?.a).toMatch(
      /No credits are used when the answer comes from your own key or a local model\.$/,
    );
    // The Release 9 notes carry the free rule too, and the Guide's standing instruction matches.
    expect(release9.RELEASE_9_GROUPS.flatMap((group) => group.notes)).toContain(
      'Chat, live calls, your own keys and local models are free for everyone.',
    );
    const guide = readFileSync(
      path.resolve(__dirname, '../../src/lib/business/receptionist/answer.ts'),
      'utf-8',
    );
    expect(guide).toMatch(/your own API keys and local models are free for everyone/);
    expect(guide).toMatch(/hosted AI is a separate plan/);
    expect(guide).not.toMatch(/local models only|API keys are separate plans/);
  });
});
