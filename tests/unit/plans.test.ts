// @polsia:user-owned — plans are honest: Free signs you up in the real app, prices are the ones the
// founder approved (31 October 2026 for the monthly plans, 5 December 2026 for Lifetime at £149),
// allowances are labelled as planned, no plan promises unlimited use, and nothing can be bought:
// no plan and not Lifetime links to a checkout until it goes live.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import PlansPage from '../../src/app/(custom)/renor/plans/page';
import { BILLING_PATH } from '../../src/lib/business/billing';
import { CONTACT_MAILTO, RENOR_APP_URL } from '../../src/lib/business/ecosystem';
import {
  ALLOWANCES_LABEL,
  ALLOWANCES_NOTE,
  allowanceLines,
  COMMERCIAL_STATUS,
  earlyListHref,
  FREE_FOR_EVERYONE_IDS,
  LIFETIME,
  LIFETIME_DOES_NOT_PAY_FOR,
  LIFETIME_PRICE,
  LIFETIME_REFUND,
  LIFETIME_STATUS,
  LIFETIME_UNLOCKS,
  LIFETIME_UPDATES,
  MANAGED_AI,
  NOTHING_TO_BUY,
  PAID_PLANS_NOTICE,
  PLAN_FAQ,
  PLANS,
  PRICES_APPROVED_ON,
  priceList,
  WHO_YOU_PAY,
} from '../../src/lib/business/plans';

const plan = (id: string) => PLANS.find((entry) => entry.id === id);
const faq = (pattern: RegExp) => PLAN_FAQ.find((item) => pattern.test(item.q));
const CHECKOUT_PATTERN =
  /checkout|plugandpay|stripe|paypal|lemonsqueezy|gumroad|paddle|\/pay\b|\/buy\b/i;
const page = () =>
  readFileSync(path.resolve(__dirname, '../../src/app/(custom)/renor/plans/page.tsx'), 'utf-8');

describe('plans', () => {
  it('are Free, Pro, Plus and Max, in that order', () => {
    expect(PLANS.map((entry) => entry.name)).toEqual(['Free', 'Pro', 'Plus', 'Max']);
  });

  it('carry the approved prices £0 / £12 / £29 / £79 per month, every one marked approved', () => {
    expect(PLANS.map((entry) => [entry.price.label, entry.price.amount])).toEqual([
      ['£0', 0],
      ['£12', 12],
      ['£29', 29],
      ['£79', 79],
    ]);
    for (const entry of PLANS) {
      expect(entry.price.status, entry.name).toBe('approved');
      expect(entry.price.period, entry.name).toBe('per month');
    }
    expect(PRICES_APPROVED_ON).toBe('31 October 2026');
    expect(priceList()).toBe('Free £0, Pro £12, Plus £29 and Max £79');
  });

  it('no longer calls any price proposed or unapproved, on the page or in the data', () => {
    const everything = `${page()}\n${JSON.stringify(PLANS)}\n${JSON.stringify(PLAN_FAQ)}\n${PAID_PLANS_NOTICE}`;
    expect(everything).not.toMatch(/proposed|not approved|PROPOSED_LABEL/i);
  });

  it('label allowances as planned, with one honest line about credit rates', () => {
    expect(ALLOWANCES_LABEL).toBe('Planned allowances');
    expect(ALLOWANCES_NOTE).toMatch(/credit rates are published before billing opens/);
    expect(page()).toContain('{ALLOWANCES_LABEL}');
    expect(page()).toContain('{ALLOWANCES_NOTE}');
  });

  it('express allowances as numbers: weekly credits, projects, concurrent jobs and models', () => {
    // Free matches the app's own plan table (api/_lib/plans.js on main): 100 credits, 5 projects.
    expect(PLANS.map((entry) => entry.allowances.creditsPerWeek)).toEqual([100, 600, 1800, 6000]);
    expect(PLANS.map((entry) => entry.allowances.activeProjects)).toEqual([5, 10, 30, 100]);
    expect(PLANS.map((entry) => entry.allowances.concurrentJobs)).toEqual([1, 2, 4, 8]);
    for (const entry of PLANS) {
      const { creditsPerWeek, activeProjects, concurrentJobs } = entry.allowances;
      for (const value of [creditsPerWeek, activeProjects, concurrentJobs])
        expect(Number.isInteger(value) && value > 0, entry.name).toBe(true);
    }
    expect(plan('free')?.allowances.models).toMatch(/efficient models/i);
    expect(plan('pro')?.allowances.models).toMatch(/stronger models/i);
    expect(plan('plus')?.allowances.models).toMatch(/strongest models.*reasoning.*coding/i);
    expect(plan('max')?.allowances.models).toMatch(/highest priority.*background autonomous/i);
    const plus = plan('plus');
    expect(plus && allowanceLines(plus)[0]?.value).toBe('1,800 per week');
  });

  it('never promise unlimited use', () => {
    expect(JSON.stringify(PLANS)).not.toMatch(/unlimited|no limits?\b|limitless/i);
    expect(faq(/unlimited/i)?.a).toMatch(/^No\./);
  });

  it('Free is open and its button goes to sign-up in the Renor app', () => {
    expect(plan('free')?.state).toBe('open');
    expect(plan('free')?.action).toMatchObject({ kind: 'signup', href: RENOR_APP_URL });
  });

  it('Pro, Plus and Max are not on sale: they only join an early list by email', () => {
    for (const id of ['pro', 'plus', 'max']) {
      const entry = plan(id);
      expect(entry?.state, id).toBe('not-on-sale');
      expect(entry?.action.kind, id).toBe('early-list');
      expect(entry?.action.label, id).toBe('Join the early list');
      expect(entry?.action.href.startsWith(`${CONTACT_MAILTO}?subject=`), id).toBe(true);
      const subject = decodeURIComponent(entry?.action.href.split('?subject=')[1] ?? '');
      expect(subject, id).toBe(`Renor ${entry?.name}: add me to the early list`);
      expect(entry?.action.note, id).toMatch(/no payment/i);
    }
    expect(earlyListHref('Plus')).toContain('subject=Renor%20Plus');
    expect(PAID_PLANS_NOTICE).toMatch(/monthly plans, Pro, Plus and Max, are paused/);
    expect(PAID_PLANS_NOTICE).toMatch(/nothing can be bought and nothing is charged/);
    expect(page()).toContain('Paid plans are not on sale yet.');
    expect(page()).toContain('PAID_PLANS_NOTICE');
  });

  it('no plan links to a checkout or payment page', () => {
    for (const entry of PLANS) {
      expect(entry.action.href, entry.name).not.toMatch(CHECKOUT_PATTERN);
      expect(entry.action.label, entry.name).not.toMatch(/buy|pay|checkout|subscribe|upgrade/i);
    }
    expect(page()).not.toMatch(/checkoutUrl|VERIFIED_CHECKOUT_HOSTS|plugandpay|stripe\.com/i);
  });

  it('the FAQ answers resets, running out, plan changes and unlimited use', () => {
    const text = PLAN_FAQ.map((item) => `${item.q} ${item.a}`).join('\n');
    expect(text).toMatch(/Every week/);
    expect(text).toMatch(/pauses until your credits reset or you upgrade, and nothing is lost/);
    expect(text).toMatch(/no overage charges/);
    expect(page()).toContain('PLAN_FAQ');
  });

  it('says the prices are final (approved), and the allowances are not yet', () => {
    const answer = faq(/prices final/i)?.a ?? '';
    expect(answer).toMatch(/^Yes\./);
    expect(answer).toContain(PRICES_APPROVED_ON);
    expect(answer).toContain('Pro £12, Plus £29 and Max £79');
    expect(answer).toMatch(/at least 30 days/);
    expect(answer).toMatch(/allowances are still planned/);
  });

  it('answers upgrading, downgrading and cancelling with the billing rules, and links the billing page', () => {
    const item = faq(/upgrade, downgrade or cancel/i);
    expect(item?.a).toMatch(/Cancel any time/);
    expect(item?.a).toMatch(/end of the month you paid for/);
    expect(item?.a).toMatch(/within 14 days of first paying .* refund the unused days/);
    expect(item?.a).toMatch(/Upgrades start straight away.*pro rata/);
    expect(item?.a).toMatch(/downgrades start at your next renewal/);
    expect(item?.link?.href).toBe(BILLING_PATH);
    // The page renders FAQ links, and links the billing page from the notice and the FAQ intro.
    expect(page()).toContain('item.link.href');
    expect(page().match(/href=\{BILLING_PATH\}/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('nothing still calls the top plan "Advanced"', () => {
    expect(JSON.stringify(PLANS)).not.toMatch(/"Advanced"/);
  });
});

/** Visible text of server-rendered markup. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * A price figure, or a month or year. Lifetime lines may carry exactly one figure, its approved
 * £149, and never a month or year: no on-sale date exists until the founder sets one.
 */
const PRICE_OR_DATE =
  /£\s?\d|\$\s?\d|€\s?\d|\b\d+(?:\.\d+)?\s?(?:GBP|USD|EUR|pounds?)\b|\b20\d\d\b|\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\b/i;

describe('the commercial model (RENOR-OS-003 §7)', () => {
  it('mirrors the app’s FREE_FOR_EVERYONE and LIFETIME_UNLOCKS ids, in the app’s order', () => {
    // api/_lib/plans.js in the Renor app (release/9 at 43594835).
    expect([...FREE_FOR_EVERYONE_IDS]).toEqual(['chat', 'liveCalls', 'ownKeys', 'localModels']);
    expect(LIFETIME_UNLOCKS.map((unlock) => unlock.id)).toEqual([
      'noWeeklyBuildLimit',
      'moreProjects',
      'backgroundJobs',
      'parallelAgents',
    ]);
    expect([...LIFETIME.includes]).toEqual(LIFETIME_UNLOCKS.map((unlock) => unlock.line));
  });

  it('prices Lifetime at the approved £149, paid once, and nothing else', () => {
    // Founder decision, 5 December 2026: £149 GBP, one-time. Approved is not on sale.
    expect(LIFETIME_PRICE).toEqual({
      amount: 149,
      currency: 'GBP',
      label: '£149',
      period: 'one-time',
      status: 'approved',
      approvedOn: '5 December 2026',
    });
    expect(LIFETIME.price).toBe('£149 one-time');
    expect(LIFETIME.state).toBe('not-on-sale');
    // Still no way to pay: the button joins an early list by email, and nothing is a checkout.
    expect(LIFETIME.action.kind).toBe('early-list');
    expect(LIFETIME.action.label).toBe('Join the early list');
    expect(LIFETIME.action.href.startsWith(`${CONTACT_MAILTO}?subject=`)).toBe(true);
    expect(LIFETIME.action.href).not.toMatch(CHECKOUT_PATTERN);
    expect(LIFETIME.action.label).not.toMatch(/buy|pay|checkout|subscribe|upgrade/i);
    expect(LIFETIME.action.note).toMatch(/no payment is taken/i);
  });

  it('says Lifetime is £149 and not on sale, cannot be bought, and has no other figure or any date', () => {
    expect(LIFETIME_STATUS.label).toBe('Not on sale yet');
    expect(LIFETIME_STATUS.price).toBe('£149 one-time');
    expect(LIFETIME_STATUS.line).toBe(
      'Lifetime is £149, paid once. It is not on sale yet: nothing can be bought until checkout has been verified end to end.',
    );
    const lifetimeRow = WHO_YOU_PAY.rows.find((row) => row.id === 'heavier-work');
    const lifetimeStatus = COMMERCIAL_STATUS.find((entry) => entry.id === 'lifetime');
    for (const text of [
      JSON.stringify(LIFETIME),
      JSON.stringify(LIFETIME_STATUS),
      JSON.stringify(LIFETIME_DOES_NOT_PAY_FOR),
      JSON.stringify(lifetimeRow),
      JSON.stringify(lifetimeStatus),
      PLAN_FAQ.filter((item) => /Lifetime/.test(item.q))
        .map((item) => item.a)
        .join(' '),
    ]) {
      // The approved £149 is the one figure allowed; any other figure, month or year fails.
      expect(text.replaceAll(LIFETIME_PRICE.label, '')).not.toMatch(PRICE_OR_DATE);
      expect(text).not.toMatch(/£\s?(?!149\b)\d/);
    }
    expect(lifetimeStatus?.detail).toBe('£149, paid once, for the heavier work. No renewal.');
    expect(faq(/What is Lifetime/)?.a).toContain(LIFETIME_STATUS.line);
    expect(faq(/prices final/i)?.a).toMatch(
      /Lifetime is £149, paid once, approved on 5 December 2026; it is not on sale yet\.$/,
    );
  });

  it('states Lifetime’s 14-day refund as the app’s Terms do, and that updates are included', () => {
    // The Renor app's Terms, "One-time purchases and refunds": a full refund within 14 days of a
    // purchase, for any reason, by writing from the account that paid.
    expect(LIFETIME_REFUND).toBe(
      'Ask within 14 days of paying, from the account that paid, and you get a full refund.',
    );
    expect(LIFETIME_UPDATES).toBe(
      'Updates to the features Lifetime unlocks are included, at no extra cost.',
    );
    const answer = faq(/Lifetime have a refund/)?.a ?? '';
    expect(answer).toMatch(/^Yes\./);
    expect(answer).toContain(LIFETIME_REFUND);
    expect(answer).toContain(LIFETIME_UPDATES);
    expect(answer).toMatch(/not on sale yet, so nothing can be paid or refunded today\.$/);
    expect(`${LIFETIME_REFUND} ${LIFETIME_UPDATES}`).not.toMatch(/forever|unlimited|every future/i);
  });

  it('says what Lifetime does not pay for: other companies’ AI, and computing, hosting or storage', () => {
    expect([...LIFETIME_DOES_NOT_PAY_FOR.lines]).toEqual([
      'AI on your own keys: your provider bills you for it directly.',
      'More of Renor’s hosted AI than the weekly allowance Free already has.',
      'Cloud computing, hosting or storage paid for by Renor.',
    ]);
    expect(WHO_YOU_PAY.boundary).toBe(
      'Lifetime does not include unlimited AI from other companies, or cloud computing, hosting or storage paid for by Renor.',
    );
    expect(faq(/Does Lifetime pay for AI, hosting or storage/)?.a).toMatch(/^No\./);
  });

  it('“who you pay”: Renor is paid for one row only, once, and providers bill people directly', () => {
    expect(WHO_YOU_PAY.rows.map((row) => row.id)).toEqual([
      'chat-and-calls',
      'own-keys',
      'local-models',
      'heavier-work',
      'hosted-ai',
      'services',
    ]);
    const paidToRenor = WHO_YOU_PAY.rows.filter((row) => row.payee === 'renor-once');
    expect(paidToRenor.map((row) => row.id)).toEqual(['heavier-work']);
    expect(paidToRenor[0]?.detail).toMatch(/one payment, no renewal.*Not on sale yet/i);
    const row = (id: string) => WHO_YOU_PAY.rows.find((entry) => entry.id === id);
    expect(row('own-keys')).toMatchObject({ payee: 'provider' });
    expect(row('own-keys')?.detail).toMatch(/bills you directly.*Renor never charges/);
    expect(row('services')).toMatchObject({ payee: 'provider' });
    expect(row('services')?.detail).toMatch(/bills you directly.*Lifetime does not pay for them/);
    for (const id of ['chat-and-calls', 'local-models']) expect(row(id)?.payee, id).toBe('nobody');
    expect(row('hosted-ai')?.detail).toMatch(/Managed AI, which is paused/);
    // The one row Renor is paid for carries Lifetime's approved £149; no row carries another figure.
    expect(paidToRenor[0]?.detail).toBe(
      'Lifetime: £149, one payment, no renewal. Not on sale yet: nothing can be bought.',
    );
    for (const entry of WHO_YOU_PAY.rows) {
      const json = JSON.stringify(entry);
      expect(json, entry.id).not.toMatch(/unlimited|forever/i);
      const figures = json.match(/£\s?\d+/g) ?? [];
      expect(figures, entry.id).toEqual(entry.id === 'heavier-work' ? ['£149'] : []);
    }
    expect(WHO_YOU_PAY.lede).toMatch(/^Renor charges nothing today\./);
    expect(WHO_YOU_PAY.lede).toContain('you pay Renor £149, once, for Lifetime');
  });

  it('calls Pro, Plus and Max Renor Managed AI: future monthly subscriptions, paused', () => {
    expect(MANAGED_AI.heading).toBe('Renor Managed AI · future subscriptions, paused');
    expect(MANAGED_AI.summary).toMatch(/Pro, Plus and Max are future monthly subscriptions/);
    expect(MANAGED_AI.summary).toMatch(/paused: recurring billing is switched off/);
    expect(COMMERCIAL_STATUS.map((entry) => [entry.id, entry.state])).toEqual([
      ['free', 'Open now'],
      ['lifetime', 'Not on sale yet'],
      ['managed-ai', 'Paused'],
    ]);
    expect(NOTHING_TO_BUY).toBe('Nothing can be bought today, and no card is asked for.');
  });

  it('the page says all of it, and shows every “who you pay” row with its payee', () => {
    const html = renderToStaticMarkup(createElement(PlansPage));
    const text = textOf(html);
    expect(text).toContain(LIFETIME_STATUS.line);
    expect(text).toContain(NOTHING_TO_BUY);
    expect(text).toContain(MANAGED_AI.heading);
    expect(text).toContain(WHO_YOU_PAY.title);
    expect(text).toContain(WHO_YOU_PAY.boundary);
    expect(html).toContain('id="who-you-pay"');
    const rows = [...html.matchAll(/data-row="([^"]+)" data-payee="([^"]+)"/g)].map((m) => [
      m[1],
      m[2],
    ]);
    expect(rows).toEqual(WHO_YOU_PAY.rows.map((row) => [row.id, row.payee]));
    for (const row of WHO_YOU_PAY.rows) {
      expect(text, row.id).toContain(row.payeeLabel);
      expect(text, row.id).toContain(row.detail);
    }
    // Nothing on the page can take money: no checkout or payment link of any kind.
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1] ?? '');
    for (const href of hrefs) expect(href, href).not.toMatch(CHECKOUT_PATTERN);
  });
});
