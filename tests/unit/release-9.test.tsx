// @polsia:user-owned — Release 9 was prepared behind one switch (src/lib/business/release-9.ts) and
// is on since 8 December 2026, the date the app's own What's new gives it. Production has since
// moved to Release 10. With the switch off, none of Release 9's own content is in the site's data;
// with it on, its notes, build-log entry and capability changes all appear. Which release the pages
// call "live now" is never this switch: it is read from production (live-release.ts), which these
// tests stand in for (helpers/live-app.ts). Plans are always worded by the model
// the founder approved on 28 November 2026: chat, live calls, your own keys and local models are
// free for everyone; Lifetime is one payment, no renewal, for the heavier work; hosted AI is a
// separate plan.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPageModule, stubLiveApp } from './helpers/live-app';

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

type PageModule = Parameters<typeof renderPageModule>[0];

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
  stubLiveApp();
  const mod = (await import(/* @vite-ignore */ PAGES[key])) as PageModule;
  return renderPageModule(mod);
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
  vi.unstubAllGlobals();
});

describe('the switch', () => {
  it('is on since 8 December 2026, the day the app’s What’s new gives Release 9', async () => {
    vi.resetModules();
    const release9 = await import('../../src/lib/business/release-9');
    expect(release9.RELEASE_9_LIVE_ON).toBe('2026-12-08');
    expect(release9.RELEASE_9_LIVE).toBe(true);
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

describe('with the switch off, none of Release 9’s own content is in the site’s data', () => {
  it('in the data every page and the Guide read from', async () => {
    await withSwitch(null);
    const { RELEASE_9_NOTES, RELEASE_9_SUMMARY, RELEASE_9_CAPABILITY_CHANGES } = await import(
      '../../src/lib/business/release-9'
    );
    const { CAPABILITIES } = await import('../../src/lib/business/capabilities');
    const { MILESTONES } = await import('../../src/lib/business/ecosystem');
    const { RELEASES } = await import('../../src/lib/business/releases');
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const everything = JSON.stringify({ CAPABILITIES, MILESTONES, RELEASES, KNOWLEDGE });
    for (const phrase of [...RELEASE_9_NOTES, RELEASE_9_SUMMARY])
      expect(everything, `“${phrase}”`).not.toContain(phrase);
    for (const change of Object.values(RELEASE_9_CAPABILITY_CHANGES))
      if (change.text) expect(everything).not.toContain(change.text);
    expect(RELEASES.map((release) => release.id)).not.toContain('release-9');
    expect(KNOWLEDGE.some((item) => item.id === 'release-9')).toBe(false);
    // "Paste any key" is Release 9's: planned with the switch off.
    expect(CAPABILITIES.find((c) => c.id === 'models-paste-key')?.status).toBe('planned');
  });
});

describe('What’s new: every release that shipped, in the app’s own words', () => {
  /** The app's own Release 10 notes (src/release/whatsNew.js; production /version.json). */
  const APP_RELEASE_10 = [
    'Use your own free AI keys, with a link to each provider’s key page. Your keys and connections stay on your account after a reinstall or on a new device.',
    'Ask Chat how a project is going and it answers from the project itself, then carries on the work when you say so.',
    'Your Mac answers with your project in mind and replies sooner. When you allow it, it can open apps and links and make reminders, notes and calendar events.',
    'A new Automations room runs your automations on a schedule, and your Mac can run them for you.',
    'Code AI shows only the buttons you need at each step, checks your app honestly, and keeps the preview’s data when you reload.',
    'Renor installs as one app called Renor and updates itself on every device, and answers arrive sooner when an AI provider is slow.',
  ];

  it('lists Releases 11 to 2, newest first by the day each went live', async () => {
    vi.resetModules();
    const { RELEASES, LATEST_RELEASE, releaseNotes } = await import(
      '../../src/lib/business/releases'
    );
    expect(RELEASES.map((release) => release.title)).toEqual([
      'Release 11',
      'Release 10',
      'Release 9',
      'Release 8',
      'Release 7',
      'Release 6',
      'Release 5',
      'Release 4',
      'Release 3',
      'Release 2',
    ]);
    expect(LATEST_RELEASE.date).toBe('2026-12-20');
    expect(LATEST_RELEASE.title).toBe('Release 11');
    const release10 = RELEASES.find((release) => release.title === 'Release 10');
    expect(release10).toBeDefined();
    if (release10) expect(releaseNotes(release10)).toEqual(APP_RELEASE_10);
    const dates = RELEASES.map((release) => release.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('renders Release 9 in the app’s own words, dated the day it went live', async () => {
    const release9 = await withSwitch('2026-12-08');
    const text = textOf(await renderPage('whatsNew'));
    for (const note of release9.RELEASE_9_NOTES) expect(text).toContain(textOf(note));
    expect(text).toContain('8 December 2026');
    expect(text.indexOf('Release 10')).toBeLessThan(text.indexOf('Release 9'));
    expect(text.indexOf('Release 9')).toBeLessThan(text.indexOf('Release 8'));
  });
});

describe('with the switch on, Release 9 renders', () => {
  it('in the build log, below the newer Release 10 (the home page shows the newest two)', async () => {
    await withSwitch(LIVE_ON);
    const text = textOf(await renderPage('home'));
    // Since Release 11 the home teaser's two newest entries are Releases 11 and 10; Release 9 stays in the full log.
    expect(text).toContain('Release 11: plans from your goals, and apps that stay working');
    expect(text).toContain('Release 10: your own free keys, and an Automations room');
    const { MILESTONES } = await import('../../src/lib/business/ecosystem');
    expect(
      MILESTONES.some(
        (m) => m.title === 'Release 9: full-screen on phones, and keys added from Chat',
      ),
    ).toBe(true);
    expect(MILESTONES.map((m) => m.date)).toEqual(
      [...MILESTONES.map((m) => m.date)].sort().reverse(),
    );
    expect(MILESTONES.find((m) => m.title.startsWith('Release 9'))?.date).toBe(LIVE_ON);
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
    const text = textOf(await renderBuildLog());
    expect(text).toContain('Release 9: full-screen on phones, and keys added from Chat');
    expect(text).toContain('Release 10: your own free keys, and an Automations room');
  });

  it('in the Renor Guide, which never calls a release "live now" on its own', async () => {
    await withSwitch(LIVE_ON);
    const { KNOWLEDGE } = await import('../../src/lib/business/receptionist/knowledge');
    const entry = KNOWLEDGE.find((item) => item.id === 'release-9');
    expect(entry?.answer).toMatch(/never sent to the AI/);
    expect(entry?.source.href).toBe('/renor/whats-new#release-9');
    const latest = KNOWLEDGE.find((item) => item.id === 'latest-release')?.answer ?? '';
    expect(latest).toMatch(
      /^The newest release notes on this site are for Release 11, from 20 December 2026\./,
    );
    expect(latest).not.toMatch(/is the newest Renor release|live since/);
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
