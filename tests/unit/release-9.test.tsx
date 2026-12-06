// @polsia:user-owned — Release 8 is live; the app's next release (Release 9) is prepared behind
// one switch (src/lib/business/release-9.ts).
//
// Release 8 went live on app.renor.app on 30 November 2026 (app commit a6c6c8ce; /version.json
// names "Release 8"). Its notes, build-log entry, capabilities and feature cards are part of the
// site's ordinary content. With the Release 9 switch off (the default), no Release 9-only claim
// renders on any page, in the structured data or in the Renor Guide. With it on, the release notes,
// the build-log entry and the capability changes all appear. Plans are always worded by the model
// the founder approved on 28 November 2026: chat, live calls, your own keys and local models are
// free for everyone; Lifetime is one payment, no renewal, for the heavier work; hosted AI is a
// separate plan.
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
    expect(text).toContain('Release 8: your things follow you, and work keeps going');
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
    expect(LATEST_RELEASE.title).toBe('Release 8');
    expect(RELEASES.map((release) => release.id)).not.toContain('release-9');
    // "Paste any key" is in Release 9 only: planned until the switch is on.
    expect(CAPABILITIES.find((c) => c.id === 'models-paste-key')?.status).toBe('planned');
  });
});

describe('Release 8 is the release live on app.renor.app', () => {
  /** The app's own Release 8 notes (src/release/whatsNew.js at a6c6c8ce), word for word. */
  const APP_RELEASE_8 = [
    'Your keys and your work are saved to your account, and you can export your whole workspace and bring it back in.',
    'Chat answers your first message right away, reads calmly on a phone, and can do things in the app for you. A live call carries on when an AI provider drops out.',
    'Code AI keeps a working app working: a change that breaks it is put back. Each room has a model picker, and several agents can work at once.',
    'Notes can summarise, tidy up, continue your writing and make tasks, each with Undo. Tasks turns a goal into dated steps.',
    'Pair a Mac in Settings and it works on long jobs in the background. Steps that need your yes wait for your approval on any device.',
    'Chat, live calls, your own keys and local models are free. When a free key reaches its limit, Renor waits for it instead of stopping.',
  ];

  it('What’s new lists Releases 8 to 2, newest first, Release 8 in the app’s own words', async () => {
    await withSwitch(null);
    const { RELEASES, LATEST_RELEASE, releaseNotes } = await import(
      '../../src/lib/business/releases'
    );
    expect(RELEASES.map((release) => release.title)).toEqual([
      'Release 8',
      'Release 7',
      'Release 6',
      'Release 5',
      'Release 4',
      'Release 3',
      'Release 2',
    ]);
    expect(LATEST_RELEASE.date).toBe('2026-11-30');
    expect(releaseNotes(LATEST_RELEASE)).toEqual(APP_RELEASE_8);
    const dates = RELEASES.map((release) => release.date);
    expect(dates).toEqual([...dates].sort().reverse());
    const text = textOf(await renderPage('whatsNew'));
    expect(text).toContain('Release 8 is live now.');
    expect(text).toContain('30 November 2026');
    for (const note of APP_RELEASE_8) expect(text).toContain(textOf(note));
    // Release 8 shipped on its own: the site never says it did not.
    expect(text).not.toMatch(/did not ship on its own/);
    expect(text.indexOf('Release 8')).toBeLessThan(text.indexOf('Release 7'));
  });

  it('the home page links to Release 8 and the build log leads with it', async () => {
    await withSwitch(null);
    const html = await renderPage('home');
    expect(textOf(html)).toContain('What’s new in Release 8');
    expect(html).toContain('href="/renor/whats-new#release-8"');
    const { MILESTONES } = await import('../../src/lib/business/ecosystem');
    expect(MILESTONES[0]?.date).toBe('2026-11-30');
    expect(MILESTONES[0]?.title).toBe('Release 8: your things follow you, and work keeps going');
  });

  it('the capabilities and feature cards it brought render, as preview, before anything planned', async () => {
    await withSwitch(null);
    const text = textOf(await renderPage('capabilities'));
    const { CAPABILITIES, CAPABILITIES_CHECKED } = await import(
      '../../src/lib/business/capabilities'
    );
    expect(CAPABILITIES_CHECKED).toEqual({
      iso: '2026-12-04',
      label: '4 December 2026',
      release: 'Release 8',
    });
    for (const id of [
      'chat-actions',
      'code-agents',
      'models-saved-keys',
      'workspace-export',
      'workspace-share',
    ]) {
      const capability = CAPABILITIES.find((c) => c.id === id);
      expect(capability?.status, id).toBe('preview');
      expect(text, id).toContain(textOf(capability?.name ?? '∅'));
    }
    const renor = textOf(await renderPage('renor'));
    const { FEATURES } = await import('../../src/lib/business/launch');
    const added = ['saved-keys', 'mac', 'agents', 'actions', 'connections', 'export'];
    for (const id of added) {
      const feature = FEATURES.find((f) => f.id === id);
      expect(feature?.status, id).toBe('preview');
      expect(renor).toContain(feature?.title ?? '∅');
    }
    const lastNew = Math.max(...added.map((id) => FEATURES.findIndex((f) => f.id === id)));
    expect(lastNew).toBeLessThan(FEATURES.findIndex((feature) => feature.status === 'planned'));
  });

  it('the Guide names Release 8 as the newest release', async () => {
    await withSwitch(null);
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    expect(KNOWLEDGE.find((item) => item.id === 'latest-release')?.answer).toMatch(
      /^Release 8 is the newest Renor release, live since 30 November 2026\./,
    );
    expect(KNOWLEDGE.some((item) => item.id === 'release-9')).toBe(false);
  });
});

describe('with the switch on, Release 9 renders', () => {
  it('at the top of What’s new, in the app’s own words', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const text = textOf(await renderPage('whatsNew'));
    expect(text).toContain('Release 9 is live now.');
    for (const note of release9.RELEASE_9_NOTES) expect(text).toContain(textOf(note));
    expect(text).toContain('3 December 2026');
    expect(text.indexOf('Release 9')).toBeLessThan(text.indexOf('Release 8'));
  });

  it('on the home page: the release link and the newest build-log entry', async () => {
    await withSwitch(LIVE_ON);
    const html = await renderPage('home');
    const text = textOf(html);
    expect(text).toContain('What’s new in Release 9');
    expect(html).toContain('href="/renor/whats-new#release-9"');
    expect(text).toContain('Release 9: full-screen on phones, and keys added from Chat');
  });

  it('on /renor/capabilities and in the structured data', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const text = textOf(await renderPage('capabilities'));
    const { CAPABILITIES } = await import('../../src/lib/business/capabilities');
    for (const [id, change] of Object.entries(release9.RELEASE_9_CAPABILITY_CHANGES)) {
      const capability = CAPABILITIES.find((c) => c.id === id);
      expect(capability, id).toBeDefined();
      if (change.status) expect(capability?.status, id).toBe(change.status);
      if (change.text) expect(text, id).toContain(textOf(change.text));
    }
    expect(CAPABILITIES.find((c) => c.id === 'models-paste-key')?.status).toBe('preview');
    const { identityGraph } = await import('../../src/lib/business/search-identity');
    expect(JSON.stringify(identityGraph())).toContain('Paste any key');
  });

  it('in the build log on Zero to Proof, dated the day it went live', async () => {
    await withSwitch(LIVE_ON);
    const { MILESTONES } = await import('../../src/lib/business/ecosystem');
    expect(MILESTONES[0]?.date).toBe(LIVE_ON);
    const text = textOf(await renderBuildLog());
    expect(text).toContain('Release 9: full-screen on phones, and keys added from Chat');
  });

  it('in the Renor Guide', async () => {
    await withSwitch(LIVE_ON);
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const entry = KNOWLEDGE.find((item) => item.id === 'release-9');
    expect(entry?.answer).toMatch(/never sent to the AI/);
    expect(entry?.source.href).toBe('/renor/whats-new#release-9');
    expect(KNOWLEDGE.find((item) => item.id === 'latest-release')?.answer).toMatch(
      /^Release 9 is the newest Renor release/,
    );
  });
});

describe('Release 9 copy stays honest', () => {
  it('has no fake numbers, testimonials or hype, and never says "bot"', async () => {
    const release9 = await withSwitch(LIVE_ON);
    const copy = JSON.stringify({
      notes: release9.RELEASE_9_NOTES,
      summary: release9.RELEASE_9_SUMMARY,
      changes: release9.RELEASE_9_CAPABILITY_CHANGES,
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
    // YouTube channel connection needs Google Cloud setup that is not done: not announced.
    expect(copy).not.toMatch(/Gmail|Calendar|YouTube/);
  });

  it('moves a status only up from planned to preview, never straight to live', async () => {
    const release9 = await withSwitch(LIVE_ON);
    for (const change of Object.values(release9.RELEASE_9_CAPABILITY_CHANGES))
      if (change.status) expect(change.status).toBe('preview');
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
    // Priced at the approved £149 (5 December 2026) and not on sale: no other figure, no
    // checkout, an early list by email.
    expect(LIFETIME.state).toBe('not-on-sale');
    expect(LIFETIME.price).toBe('£149 one-time');
    expect(all.replaceAll('£149', '')).not.toMatch(/£\s?\d/);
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
    expect(lifetimeCard).not.toMatch(/forever|unlimited/i);
    // £149 is the one figure on the card.
    expect(lifetimeCard.match(/£\s?\d+/g)).toEqual(['£149', '£149']);
    for (const term of ['One payment', 'No renewal', 'Heavier work unlocked'])
      expect(lifetimeCard).toContain(term);
    for (const line of HEAVIER) expect(lifetimeCard).toContain(line);
    expect(lifetimeCard).toContain('Hosted AI, Renor’s own online providers, is a separate plan.');
    // £149, paid once, and not on sale: never another figure, never an on-sale date.
    expect(lifetimeCard).toContain(
      '£149 one-time Paid once, never renewed. Not on sale yet: nothing can be bought.',
    );
    expect(lifetimeCard).not.toMatch(/\b20\d\d\b/);
    expect(lifetimeCard).not.toMatch(/\b(?:on sale|available) (?:from|on|in) \w+/i);
    // No buy button: the card links only to the early list by email and to "Why Lifetime".
    const cardStart = html.indexOf('aria-labelledby="plan-lifetime"');
    const cardHtml = html.slice(cardStart, html.indexOf('</article>', cardStart));
    const cardLinks = [...cardHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1] ?? '');
    expect(cardLinks).toHaveLength(3);
    for (const href of cardLinks)
      expect(href, href).toMatch(/^(?:mailto:|#who-you-pay$|#why-lifetime$)/);
    expect(lifetimeCard).not.toMatch(/\b(?:buy|checkout|pay now|subscribe)\b/i);
    // What one payment does not pay for, beside what it unlocks.
    for (const line of [
      'AI on your own keys: your provider bills you for it directly.',
      'More of Renor’s hosted AI than the weekly allowance Free already has.',
      'Cloud computing, hosting or storage paid for by Renor.',
    ])
      expect(lifetimeCard).toContain(line);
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
    expect(text).toContain('Renor Managed AI · future subscriptions, paused');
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
    const { RELEASES } = await import('../../src/lib/business/releases');
    const release8Notes = RELEASES.find((r) => r.id === 'release-8')?.groups.flatMap(
      (g) => g.notes,
    );
    const mentions = [
      CAPABILITIES.find((c) => c.id === 'access-paid-plans')?.text,
      FEATURES.find((f) => f.id === 'billing')?.text,
      PLAN_FAQ.find((item) => /Lifetime/.test(item.q))?.a,
      KNOWLEDGE.find((entry) => entry.id === 'plan-lifetime')?.answer,
      KNOWLEDGE.find((entry) => entry.id === 'plans-overview')?.answer,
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
    // The app's Release 8 notes carry the free rule too, and the Guide's standing instruction
    // matches.
    expect(release8Notes?.join(' ')).toContain(
      'Chat, live calls, your own keys and local models are free.',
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
