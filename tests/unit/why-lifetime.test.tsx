// @polsia:user-owned — "Why Lifetime" (founder decision, 5 December 2026): Lifetime is £149, paid
// once, and still not on sale. The block on /renor/plans and the teaser on /renor make the case in
// the founder's outcome lines. "Lifetime unlocks" holds only what the app gates (LIFETIME_UNLOCKS);
// what is free for everyone sits apart under "Included for everyone", so nothing free reads as
// Lifetime-only. Every outcome shows the registry status of the features it rests on, so a preview
// feature can never read as live. Nothing in either can take money, the price
// comparison names no company and says only what its basis supports, and the structured data has
// no Offer for Lifetime: not InStock, not PreOrder, nothing, until it can really be bought.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import PlansPage from '../../src/app/(custom)/renor/plans/page';
import { CAPABILITIES, type Capability } from '../../src/lib/business/capabilities';
import {
  FREE_FOR_EVERYONE,
  LIFETIME,
  LIFETIME_DOES_NOT_PAY_FOR,
  LIFETIME_PRICE,
  LIFETIME_REFUND,
  LIFETIME_STATUS,
  LIFETIME_UNLOCKS,
  LIFETIME_UPDATES,
  PLANS,
} from '../../src/lib/business/plans';
import { identityGraph } from '../../src/lib/business/search-identity';
import {
  INCLUDED_FOR_EVERYONE_OUTCOMES,
  LIFETIME_COMPARISON,
  LIFETIME_OUTCOMES,
  LIFETIME_PURCHASE_TERMS,
  LIFETIME_TEASER,
  LIFETIME_UNLOCK_OUTCOMES,
  outcomeCapabilities,
  outcomeStatus,
  WHY_LIFETIME,
} from '../../src/lib/business/why-lifetime';

vi.mock('next/navigation', () => ({ usePathname: () => '/renor' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/workspace.css', () => ({}));

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const plansHtml = renderToStaticMarkup(createElement(PlansPage));

/** The rendered "Why Lifetime" section of the plans page. */
const blockHtml = (() => {
  const start = plansHtml.indexOf(`<section id="${WHY_LIFETIME.id}"`);
  return plansHtml.slice(start, plansHtml.indexOf('</section>', start));
})();
const block = textOf(blockHtml);

/** Companies a comparison must never name. */
const COMPETITORS =
  /lovable|bolt|replit|\bv0\b|base44|cursor|windsurf|bubble|webflow|wix|squarespace|framer|copilot|chatgpt|claude/i;

describe('Why Lifetime: the outcomes', () => {
  it('“Lifetime unlocks” is exactly what the app gates, one outcome per unlock, in the app’s order', () => {
    expect(LIFETIME_UNLOCK_OUTCOMES.map((outcome) => outcome.unlock)).toEqual(
      LIFETIME_UNLOCKS.map((unlock) => unlock.id),
    );
    expect(LIFETIME_UNLOCK_OUTCOMES.map((outcome) => outcome.title)).toEqual([
      'Build apps and websites without a weekly limit',
      'More projects',
      'Renor keeps your projects running on your own Mac',
      'Agents working in parallel',
    ]);
    // The one number, Free's active projects, is the plans page's own.
    const free = PLANS.find((plan) => plan.id === 'free');
    const projects = LIFETIME_UNLOCK_OUTCOMES.find((outcome) => outcome.id === 'more-projects');
    expect(projects?.text).toContain(`than Free’s ${free?.allowances.activeProjects},`);
    expect(JSON.stringify(LIFETIME_UNLOCK_OUTCOMES).match(/\d+/g)).toEqual([
      String(free?.allowances.activeProjects),
    ]);
  });

  it('“Included for everyone” holds what Free has too, and none of it is sold as Lifetime', () => {
    expect(INCLUDED_FOR_EVERYONE_OUTCOMES.map((outcome) => outcome.title)).toEqual([
      'No monthly bill, ever, with your own AI keys or local models',
      'Publish to your own GitHub',
    ]);
    // Own keys and local models are free for everyone (FREE_FOR_EVERYONE), never a Lifetime unlock.
    expect(FREE_FOR_EVERYONE.includes).toContain('Your own API keys');
    for (const outcome of LIFETIME_UNLOCK_OUTCOMES) {
      expect(outcome.title, outcome.id).not.toMatch(/monthly bill|own key|local model|GitHub/i);
      expect(outcome.capabilityIds, outcome.id).not.toContain('models-own-key');
      expect(outcome.capabilityIds, outcome.id).not.toContain('code-publish');
    }
    for (const outcome of INCLUDED_FOR_EVERYONE_OUTCOMES)
      expect(LIFETIME.includes.join(' '), outcome.id).not.toContain(outcome.title);
    expect(LIFETIME_OUTCOMES).toEqual([
      ...LIFETIME_UNLOCK_OUTCOMES,
      ...INCLUDED_FOR_EVERYONE_OUTCOMES,
    ]);
  });

  it('keeps the terms: the 14-day refund and included updates, as the founder wrote them', () => {
    expect(LIFETIME_PURCHASE_TERMS.map((term) => term.title)).toEqual([
      '14-day refund',
      'Future updates to Lifetime features included',
    ]);
    expect(LIFETIME_PURCHASE_TERMS.map((term) => term.text)).toEqual([
      LIFETIME_REFUND,
      LIFETIME_UPDATES,
    ]);
  });

  it('each rests on capabilities the registry really has', () => {
    for (const outcome of LIFETIME_OUTCOMES) {
      expect(outcome.capabilityIds.length, outcome.id).toBeGreaterThan(0);
      for (const id of outcome.capabilityIds)
        expect(
          CAPABILITIES.some((capability) => capability.id === id),
          `${outcome.id} → ${id}`,
        ).toBe(true);
    }
    expect(() => outcomeCapabilities({ id: 'x', capabilityIds: ['no-such-capability'] })).toThrow(
      /unknown "no-such-capability"/,
    );
  });

  it('take the least available status of what they rest on, never a better one', () => {
    const fake = (id: string, status: Capability['status']): Capability => ({
      id,
      area: 'code',
      name: id,
      text: id,
      status,
    });
    const registry = [fake('a', 'live'), fake('b', 'preview'), fake('c', 'planned')];
    expect(outcomeStatus({ id: 't', capabilityIds: ['a'] }, registry)).toBe('live');
    expect(outcomeStatus({ id: 't', capabilityIds: ['a', 'b'] }, registry)).toBe('preview');
    expect(outcomeStatus({ id: 't', capabilityIds: ['a', 'b', 'c'] }, registry)).toBe('planned');
  });

  it('never marks a preview item live: GitHub, the Mac and parallel agents are previews today', () => {
    const status = (id: string) => {
      const outcome = LIFETIME_OUTCOMES.find((entry) => entry.id === id);
      if (!outcome) throw new Error(id);
      return outcomeStatus(outcome);
    };
    expect(status('own-github')).toBe('preview');
    expect(status('own-mac')).toBe('preview');
    expect(status('parallel-agents')).toBe('preview');
    // Own keys are a preview, so the outcome that leans on them is no better than preview.
    expect(status('no-monthly-bill')).toBe('preview');
    expect(status('no-weekly-limit')).toBe('live');
    expect(status('more-projects')).toBe('live');
  });

  it('promise nothing unlimited or for ever, and keep hosted AI at Free’s allowance', () => {
    const all = JSON.stringify([LIFETIME_OUTCOMES, LIFETIME_PURCHASE_TERMS, WHY_LIFETIME]);
    expect(all).not.toMatch(/unlimited|forever|for life|no limits?\b|every future/i);
    const build = LIFETIME_OUTCOMES.find((outcome) => outcome.id === 'no-weekly-limit');
    expect(build?.text).toMatch(/on your own keys or local models/);
    expect(build?.text).toMatch(/hosted AI keeps the same weekly allowance as Free/);
    expect(WHY_LIFETIME.lede).toMatch(/your own AI keys, local models, computer and storage/);
  });
});

describe('Why Lifetime: the price comparison', () => {
  it('names no other company and does not claim the unsupported “six months”', () => {
    const all = `${LIFETIME_COMPARISON.line} ${LIFETIME_COMPARISON.basis}`;
    expect(all).not.toMatch(COMPETITORS);
    expect(all).not.toMatch(/six months|6 months|half a year/i);
  });

  it('says only what its stated basis supports: a year at $20 a month already costs more than £149', () => {
    expect(LIFETIME_COMPARISON.line).toBe(
      '£149 once costs less than a year of a typical AI app builder subscription.',
    );
    expect(LIFETIME_COMPARISON.basis).toMatch(/\$20 to \$25 a month before tax/);
    expect(LIFETIME_COMPARISON.basis).toMatch(/checked on \d{1,2} \w+ 20\d\d/);
    // Even at a generous $1.50 to the pound, £149 is $223.50: under a year of the cheapest basis.
    const cheapestYearUsd = 20 * 12;
    expect(LIFETIME_PRICE.amount * 1.5).toBeLessThan(cheapestYearUsd);
  });
});

describe('Why Lifetime on /renor/plans', () => {
  it('sits under the plan cards, with the not-on-sale line beside it', () => {
    expect(blockHtml.length).toBeGreaterThan(500);
    expect(plansHtml.indexOf(`id="${WHY_LIFETIME.id}"`)).toBeGreaterThan(
      plansHtml.indexOf('aria-labelledby="plan-lifetime"'),
    );
    expect(plansHtml.indexOf(`id="${WHY_LIFETIME.id}"`)).toBeLessThan(
      plansHtml.indexOf('id="who-you-pay"'),
    );
    expect(block).toContain(WHY_LIFETIME.title);
    expect(block).toContain(LIFETIME_STATUS.line);
    expect(block).toContain('£149 once. Then build on your own terms.');
  });

  it('renders the unlocks and the included-for-everyone outcomes in their own groups', () => {
    const group = (name: string) => {
      const start = blockHtml.indexOf(`data-group="${name}"`);
      expect(start, name).toBeGreaterThan(-1);
      const next = blockHtml.indexOf('data-group=', start + 12);
      return blockHtml.slice(blockHtml.indexOf('>', start) + 1, next === -1 ? undefined : next);
    };
    const ids = (html: string) => [...html.matchAll(/data-outcome="([^"]+)"/g)].map((m) => m[1]);
    expect(ids(group('unlocks'))).toEqual(LIFETIME_UNLOCK_OUTCOMES.map((outcome) => outcome.id));
    expect(ids(group('everyone'))).toEqual(
      INCLUDED_FOR_EVERYONE_OUTCOMES.map((outcome) => outcome.id),
    );
    expect(textOf(group('unlocks'))).toMatch(/^Lifetime unlocks /);
    expect(textOf(group('everyone'))).toMatch(
      /^Included for everyone On Free too, with or without Lifetime\./,
    );
    // What Lifetime does not include, beside the payment's terms.
    const payment = textOf(group('payment'));
    expect(payment).toContain('Not included');
    for (const line of LIFETIME_DOES_NOT_PAY_FOR.lines) expect(payment).toContain(line);
  });

  it('shows every outcome with each feature’s registry status, and no badge better than it', () => {
    const shown = [...blockHtml.matchAll(/data-outcome="([^"]+)" data-status="([^"]+)"/g)].map(
      (m) => [m[1], m[2]],
    );
    expect(shown).toEqual(LIFETIME_OUTCOMES.map((outcome) => [outcome.id, outcomeStatus(outcome)]));
    for (const outcome of LIFETIME_OUTCOMES) {
      const start = blockHtml.indexOf(`data-outcome="${outcome.id}"`);
      const card = blockHtml.slice(start, blockHtml.indexOf('</li></ul></div></li>', start));
      const chips = [...card.matchAll(/data-capability="([^"]+)" data-status="([^"]+)"/g)].map(
        (m) => [m[1], m[2]],
      );
      expect(chips, outcome.id).toEqual(
        outcomeCapabilities(outcome).map((capability) => [capability.id, capability.status]),
      );
      const badges = [...card.matchAll(/class="status-badge" data-tone="([^"]+)"/g)].map(
        (m) => m[1],
      );
      expect(badges, outcome.id).toEqual(outcomeCapabilities(outcome).map((c) => c.status));
      expect(textOf(card), outcome.id).toContain(outcome.title);
      expect(textOf(card), outcome.id).toContain(outcome.text);
    }
  });

  it('states the refund, the updates and the comparison in the terms card', () => {
    expect(blockHtml).toContain('data-lifetime-terms');
    for (const term of LIFETIME_PURCHASE_TERMS) {
      expect(block).toContain(term.title);
      expect(block).toContain(term.text);
    }
    expect(block).toContain(LIFETIME_COMPARISON.line);
    expect(block).toContain(LIFETIME_COMPARISON.basis);
  });

  it('has no buy button: its only link is to every feature’s status', () => {
    const hrefs = [...blockHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(['/renor/capabilities']);
    expect(blockHtml).not.toMatch(/<button|<form/);
    // It may say that nothing can be bought; it never offers to sell.
    expect(block).not.toMatch(
      /\b(?:buy (?:now|lifetime|it)|get lifetime|pay now|subscribe|pre-?order|add to cart)\b/i,
    );
  });

  it('is reached from the Lifetime card', () => {
    expect(plansHtml).toContain(`href="#${WHY_LIFETIME.id}"`);
    expect(textOf(plansHtml)).toContain('Why Lifetime is worth £149');
  });
});

describe('the Lifetime teaser on /renor', () => {
  it('repeats only live Lifetime unlocks, and the terms: nothing free for everyone', () => {
    for (const id of LIFETIME_TEASER.outcomeIds) {
      const outcome = LIFETIME_UNLOCK_OUTCOMES.find((entry) => entry.id === id);
      expect(outcome, id).toBeDefined();
      if (outcome) expect(outcomeStatus(outcome), id).toBe('live');
    }
    for (const outcome of INCLUDED_FOR_EVERYONE_OUTCOMES)
      expect(LIFETIME_TEASER.points.join(' '), outcome.id).not.toMatch(/monthly bill|GitHub/i);
    expect([...LIFETIME_TEASER.points]).toEqual([
      'One payment, never renewed.',
      'Build apps and websites without a weekly limit.',
      '14-day refund. Future updates to Lifetime features included.',
    ]);
    // No preview outcome is repeated in the teaser without its status.
    for (const outcome of LIFETIME_OUTCOMES.filter((entry) => outcomeStatus(entry) !== 'live'))
      expect(LIFETIME_TEASER.points.join(' '), outcome.id).not.toContain(outcome.title);
  });

  it('renders in the plans card with the price, the not-on-sale state and a working link', async () => {
    const { default: RenorPage } = await import('../../src/app/(custom)/renor/page');
    const html = renderToStaticMarkup(createElement(RenorPage));
    const start = html.indexOf('data-lifetime-teaser');
    const teaserHtml = html.slice(start, html.indexOf('</a>', start));
    const teaser = textOf(teaserHtml);
    expect(start).toBeGreaterThan(-1);
    expect(teaser).toContain('Lifetime: £149, paid once');
    expect(teaser).toContain('Not on sale yet');
    for (const point of LIFETIME_TEASER.points) expect(teaser).toContain(point);
    expect(teaserHtml).toContain(`href="/renor/plans#${WHY_LIFETIME.id}"`);
    // The anchor it points to exists.
    expect(plansHtml).toContain(`id="${WHY_LIFETIME.id}"`);
  });
});

describe('structured data while Lifetime is not on sale', () => {
  /** Every Offer anywhere in a JSON-LD graph. */
  const offersIn = (value: unknown, found: Record<string, unknown>[] = []) => {
    if (Array.isArray(value)) for (const item of value) offersIn(item, found);
    else if (value && typeof value === 'object') {
      const node = value as Record<string, unknown>;
      if (node['@type'] === 'Offer') found.push(node);
      for (const child of Object.values(node)) offersIn(child, found);
    }
    return found;
  };

  it('the plans page carries the identity graph, with Offers only for plans open today', () => {
    const scripts = [
      ...plansHtml.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
    ].map((m) => JSON.parse(m[1] ?? '{}'));
    expect(scripts).toHaveLength(1);
    const offers = offersIn(scripts[0]);
    const open = PLANS.filter((plan) => plan.state === 'open');
    expect(offers.map((offer) => offer.name)).toEqual(open.map((plan) => `Renor ${plan.name}`));
    expect(offers.map((offer) => offer.price)).toEqual(['0.00']);
  });

  it('has no Offer for Lifetime: no price, no PreOrder or InStock, anywhere in the graph', () => {
    const json = JSON.stringify(identityGraph());
    for (const offer of offersIn(identityGraph())) {
      expect(String(offer.name)).not.toMatch(/Lifetime/i);
      expect(String(offer.price)).not.toBe('149.00');
    }
    expect(json).not.toMatch(/PreOrder|PreSale|InStock|149/);
  });
});
