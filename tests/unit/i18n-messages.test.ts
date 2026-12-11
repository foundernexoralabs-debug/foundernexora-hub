// @vitest-environment node
// Every language carries every string, keeps product names as they are, and stays honest.
import { describe, expect, it } from 'vitest';
import { pageMetadata } from '@/lib/business/seo';
import { CHROME, chromeFor, navLabel } from '@/lib/i18n/chrome';
import { format, formatDate, HOME, homeFor } from '@/lib/i18n/home';
import { LOCALES } from '@/lib/i18n/locales';
import { navItems } from '@/lib/nav';
import { localizedRoutes } from '@/lib/seo-routes';

const PRODUCT_NAMES = [
  'Renor',
  'FounderLab',
  'Code AI',
  'Website Builder',
  'Plugin Store',
  'Zero to Proof',
];

/** Every string in a message tree, by its dotted path. */
function leaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      leaves(child, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

const englishHome = new Map(leaves(homeFor('en')));
const englishChrome = new Map(leaves({ ...chromeFor('en'), nav: undefined }));
const others = LOCALES.filter((l) => l.code !== 'en');

describe('translations', () => {
  it('exist for every language, and only for them', () => {
    expect(Object.keys(HOME).sort()).toEqual(LOCALES.map((l) => l.code).sort());
    expect(Object.keys(CHROME).sort()).toEqual(LOCALES.map((l) => l.code).sort());
  });

  it.each(others.map((l) => [l.english, l.code]))(
    '%s has every home and header string, none empty or left in English',
    (_name, code) => {
      const home = new Map(leaves(homeFor(code)));
      expect([...home.keys()].sort()).toEqual([...englishHome.keys()].sort());
      const chrome = new Map(leaves({ ...chromeFor(code), nav: undefined }));
      expect([...chrome.keys()].sort()).toEqual([...englishChrome.keys()].sort());
      for (const [key, text] of [...home, ...chrome]) {
        const english = englishHome.get(key) ?? englishChrome.get(key) ?? '';
        // The positioning line is split around its accent; word order decides which parts
        // a language needs, so either side may be empty. The accent never is.
        if (english === '' || key === 'heroBefore' || key === 'heroAfter') continue;
        expect(text.trim(), `${code} ${key}`).not.toBe('');
        // Status words like "Live" may legitimately match; long sentences may not.
        if (english.length > 24) expect(text, `${code} ${key} is still English`).not.toBe(english);
      }
    },
  );

  it.each(others.map((l) => [l.english, l.code]))(
    '%s keeps product names exactly as they are',
    (_name, code) => {
      const home = new Map(leaves(homeFor(code)));
      const chrome = new Map(leaves({ ...chromeFor(code), nav: undefined }));
      for (const [key, english] of [...englishHome, ...englishChrome]) {
        const translated = home.get(key) ?? chrome.get(key) ?? '';
        for (const name of PRODUCT_NAMES) {
          if (english.includes(name)) {
            expect(translated, `${code} ${key} lost “${name}”`).toContain(name);
          }
        }
      }
    },
  );

  it('fills the capture line’s placeholders in every language', () => {
    for (const { code } of LOCALES) {
      const line = format(homeFor(code).workLede, {
        host: 'app.renor.app',
        release: 'Release 8',
        date: formatDate('2026-12-04', code),
      });
      expect(line, code).toContain('app.renor.app');
      expect(line, code).toContain('Release 8');
      expect(line, code).not.toMatch(/\{\w+\}/);
    }
    expect(formatDate('2026-12-04', 'de')).toBe('4. Dezember 2026');
  });

  it('never calls Renor a “bot”, in any language', () => {
    for (const { code } of LOCALES) {
      for (const [key, text] of [...leaves(homeFor(code)), ...leaves(chromeFor(code))]) {
        expect(text, `${code} ${key}`).not.toMatch(/\bbots?\b/i);
      }
    }
  });

  it('says on every translated page that it was machine-translated', () => {
    for (const { code } of others) {
      expect(homeFor(code).machineNote.length, code).toBeGreaterThan(20);
    }
  });

  it('translates every navigation label it lists, and only labels the nav has', () => {
    const labels = new Set(navItems.flatMap((item) => [item.label, item.menu ?? '']));
    for (const { code } of others) {
      for (const english of Object.keys(chromeFor(code).nav)) {
        expect(labels.has(english), `${code} translates unknown label “${english}”`).toBe(true);
      }
      expect(navLabel(chromeFor(code), 'Zero to Proof')).toBe('Zero to Proof');
      expect(navLabel(chromeFor(code), 'Plans')).not.toBe('Plans');
    }
  });
});

describe('SEO for translated pages', () => {
  it('declares every language and x-default on the English and translated homes', () => {
    const english = pageMetadata({ title: 'Renor', description: 'x', path: '/', absolute: true });
    expect(english.alternates?.canonical).toBe('/');
    expect(Object.keys(english.alternates?.languages ?? {})).toContain('x-default');
    const arabic = pageMetadata({
      title: 'Renor',
      description: 'x',
      path: '/ar',
      absolute: true,
      locale: 'ar',
    });
    expect(arabic.alternates?.canonical).toBe('/ar');
    expect(arabic.alternates?.languages).toEqual(english.alternates?.languages);
    expect(arabic.openGraph).toMatchObject({ locale: 'ar_AR' });
  });

  it('adds no alternates to a page that is only in English', () => {
    const page = pageMetadata({ title: 'Terms', description: 'x', path: '/terms' });
    expect(page.alternates).toEqual({ canonical: '/terms' });
  });

  it('puts every translated home in the sitemap, each with all its alternates', () => {
    const routes = localizedRoutes();
    expect(routes.map((r) => r.path).sort()).toEqual(
      others.map((l) => `/${l.code.toLowerCase().replace('ps-af', 'ps')}`).sort(),
    );
    for (const route of routes) {
      expect(Object.keys(route.alternates?.languages ?? {})).toHaveLength(LOCALES.length + 1);
    }
  });
});
