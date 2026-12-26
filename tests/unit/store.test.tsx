// @polsia:user-owned — the Renor Labs shop's ONE switch (src/lib/business/store.ts).
//
// The audit of 19 December 2026: renor.app said "opening soon" (true) while linking visitors into
// the Plug&Pay shop, whose three buy buttons each led to a 404 because both checkouts are
// inactive. These tests hold the site to the shop's real state:
//   - closed (today): no page, nav item or card links to plugandpay.com, every product reads
//     "Opening soon", and nothing can be bought;
//   - open: the shop links, the sales page and the Buy buttons come back, from the same switch;
//   - once the switch is on, every sentence that is only true while the shop is closed is named,
//     so "nothing can be bought" never sits beside a Buy button.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { PluginCard, PurchasePanel } from '../../src/components/custom/plugin-store';
import { companyName, shopName, shopOwnerLine } from '../../src/lib/brand';
import { socialChannels } from '../../src/lib/business/ecosystem';
import { buildNeeds } from '../../src/lib/business/guide';
import {
  availabilityLabel,
  buyHref,
  isPurchasable,
  PLUGINS,
  type Plugin,
  PURCHASE_NOTE,
  salesPageHref,
} from '../../src/lib/business/plugins';
import {
  CLOSED_ONLY_SENTENCES,
  RENOR_LABS_STORE_URL,
  STORE_CHECKED,
  STORE_COPY,
  STORE_OPEN,
  saleState,
  storeCopy,
  storeLink,
  storePageLink,
} from '../../src/lib/business/store';
import { buildNavItems } from '../../src/lib/nav';
import { renderPageModule, stubLiveApp } from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');
const SHOP = /plugandpay\.com/i;

describe('the switch', () => {
  it('is off while both Plug&Pay checkouts are inactive (checked 19 December 2026)', () => {
    // Flip this expectation in the same change that sets STORE_OPEN, after the checks listed in
    // store.ts and docs/store-opening.md.
    expect(STORE_OPEN).toBe(false);
    expect(STORE_CHECKED.iso).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('gives a shop link only while the shop is open', () => {
    expect(storeLink(false)).toBeNull();
    expect(storeLink(true)).toBe(RENOR_LABS_STORE_URL);
    expect(storePageLink('https://renorlabs.plugandpay.com/x', false)).toBeNull();
    expect(storePageLink('https://renorlabs.plugandpay.com/x', true)).toBe(
      'https://renorlabs.plugandpay.com/x',
    );
    expect(storePageLink(null, true)).toBeNull();
  });

  it('sets a product’s sale state from the same switch', () => {
    expect(saleState(false)).toEqual({ availability: 'opening-soon', checkoutActive: false });
    expect(saleState(true)).toEqual({ availability: 'on-sale', checkoutActive: true });
  });

  it('changes the store’s own words with the links', () => {
    expect(storeCopy(false).status).toBe('Opening soon');
    expect(storeCopy(false).buying).toMatch(/Nothing in the Plugin Store can be bought today/);
    expect(storeCopy(true).status).toBe('On sale');
    expect(JSON.stringify(storeCopy(true))).not.toMatch(/opening soon|cannot be bought|not open/i);
    expect(STORE_COPY).toEqual(storeCopy(STORE_OPEN));
  });
});

describe('closed: nothing on the site leads into the shop', () => {
  it('no nav item, footer link, social link or guide card points at plugandpay.com', () => {
    expect(buildNavItems(false).filter((item) => SHOP.test(item.href))).toEqual([]);
    expect(socialChannels(false).filter((channel) => SHOP.test(channel.url))).toEqual([]);
    expect(
      buildNeeds(false).flatMap((need) => need.actions.filter((action) => SHOP.test(action.href))),
    ).toEqual([]);
  });

  it('every product reads "Opening soon", with Notify me and no way to pay', () => {
    for (const plugin of PLUGINS) {
      const closed: Plugin = { ...plugin, ...saleState(false) };
      expect(isPurchasable(closed), plugin.slug).toBe(false);
      expect(buyHref(closed), plugin.slug).toBeNull();
      expect(availabilityLabel(closed), plugin.slug).toBe('Opening soon');
      const html =
        renderToStaticMarkup(
          PurchasePanel({ plugin: closed, salesPage: salesPageHref(closed, false) }),
        ) + renderToStaticMarkup(PluginCard({ plugin: closed }));
      expect(html, plugin.slug).toContain('Opening soon');
      expect(html, plugin.slug).toContain('Notify me');
      expect(html, plugin.slug).not.toMatch(SHOP);
      expect(html, plugin.slug).not.toMatch(/Buy now/);
    }
  });

  it.runIf(!STORE_OPEN)(
    'the pages the site ships link to plugandpay.com nowhere',
    async () => {
      stubLiveApp();
      const pages = [
        '../../src/app/(setup)/page',
        '../../src/app/(custom)/renor/page',
        '../../src/app/(custom)/plugins/page',
        '../../src/app/(custom)/contact/page',
        '../../src/app/(custom)/launch-kit/page',
      ];
      for (const file of pages) {
        const mod = (await import(/* @vite-ignore */ file)) as Parameters<
          typeof renderPageModule
        >[0];
        const html = await renderPageModule(mod);
        const links = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? '');
        expect(
          links.filter((href) => SHOP.test(href)),
          file,
        ).toEqual([]);
      }
      // Zero to Proof lists the journey's channels, which never include the shop.
      expect(read('src/app/(custom)/zero-to-proof/page.tsx')).not.toMatch(
        /storeLink|RENOR_LABS_STORE_URL|SOCIAL_CHANNELS/,
      );
      // And the product pages: each renders its purchase panel from the same switch.
      for (const plugin of PLUGINS) {
        expect(salesPageHref(plugin), plugin.slug).toBeNull();
        expect(buyHref(plugin), plugin.slug).toBeNull();
      }
    },
    30_000,
  );

  it('the pages say the shop opens soon rather than sending people to it', async () => {
    stubLiveApp();
    const contact = await renderPageModule(
      (await import('../../src/app/(custom)/contact/page')) as Parameters<
        typeof renderPageModule
      >[0],
    );
    if (!STORE_OPEN) {
      expect(contact).toContain('The Renor Labs shop opens soon');
      expect(contact).not.toContain('Follow along and shop');
    }
  });
});

// The site uses two names: Renor (the product, the company and the maker on every product, one
// name since 24 December 2026) and Renor Labs (the shop). Wherever the shop is named, the site
// says whose it is.
describe('one name for each thing', () => {
  it('introduces Renor Labs as Renor’s shop wherever buying is explained', () => {
    expect(shopName).toBe('Renor Labs');
    expect(shopOwnerLine).toBe('Renor Labs, Renor’s shop on Plug&Pay');
    expect(companyName).toBe('Renor');
    for (const open of [true, false]) expect(storeCopy(open).purchase).toContain(shopOwnerLine);
    expect(PURCHASE_NOTE).toContain(shopOwnerLine);
    expect(read('src/app/(custom)/plugins/[slug]/page.tsx')).toMatch(
      /term: 'Sold in', value: `\$\{shopOwnerLine\}/,
    );
  });

  it('names Renor as the maker of every product, never the shop', () => {
    for (const plugin of PLUGINS) {
      expect(plugin.publisher.name, plugin.slug).toBe(companyName);
      expect(plugin.publisher.name, plugin.slug).not.toBe(shopName);
    }
  });
});

describe('open: the same switch brings the shop back', () => {
  it('links the shop from the top bar, the footer, the social row and the guide card', () => {
    const nav = buildNavItems(true);
    expect(
      nav.filter((item) => item.href === RENOR_LABS_STORE_URL).map((item) => item.group),
    ).toEqual(['primary', 'footer']);
    expect(socialChannels(true).map((channel) => channel.id)).toContain('renor-labs');
    expect(
      buildNeeds(true)
        .find((need) => need.id === 'plugins')
        ?.actions.map((action) => action.href),
    ).toContain(RENOR_LABS_STORE_URL);
  });

  it('puts every product that opens with the shop on sale, with its Buy button', () => {
    for (const plugin of PLUGINS) {
      const open: Plugin = { ...plugin, ...saleState(true) };
      expect(isPurchasable(open), plugin.slug).toBe(true);
      const html = renderToStaticMarkup(
        PurchasePanel({ plugin: open, salesPage: salesPageHref(open, true) }),
      );
      expect(html, plugin.slug).toContain('Buy now');
      expect(html, plugin.slug).toContain(`href="${plugin.checkoutUrl}"`);
      expect(html, plugin.slug).not.toContain('Opening soon');
    }
  });
});

describe('the flip guard', () => {
  it.runIf(!STORE_OPEN)('names real sentences: each one is in the file it is listed for', () => {
    for (const { file, phrase } of CLOSED_ONLY_SENTENCES)
      expect(read(file), `${file}: “${phrase}”`).toContain(phrase);
  });

  // Runs only once the shop is open: every closed-only sentence still on the site fails here by
  // name, so the person who flips the switch sees exactly which wording to change.
  it.runIf(STORE_OPEN)('leaves no closed-only sentence on the site once the shop is open', () => {
    const left = CLOSED_ONLY_SENTENCES.filter(({ file, phrase }) => read(file).includes(phrase));
    expect(left).toEqual([]);
  });
});
