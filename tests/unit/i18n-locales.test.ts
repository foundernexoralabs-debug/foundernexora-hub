// @vitest-environment node
// The website's languages: which ones, how a URL, a browser and a saved choice map to one, and
// how pages link between languages without ever pointing at a page that does not exist.
import { describe, expect, it } from 'vitest';
import {
  findLocale,
  initialLocaleRedirect,
  isTranslatedPath,
  LOCALES,
  languageAlternates,
  localeFromPathname,
  localeFromSegment,
  localizeHref,
  matchLanguage,
  matchLocale,
  stripLocale,
  switchTarget,
  TRANSLATED_LOCALES,
  withAppLanguage,
} from '@/lib/i18n/locales';
import { locale as htmlLocale } from '@/lib/locale';

describe('LOCALES', () => {
  it('lists English and the app’s twelve languages, plus Pashto', () => {
    expect(LOCALES.map((l) => l.code).sort()).toEqual(
      [
        'ar',
        'de',
        'en',
        'es',
        'fa',
        'fr',
        'hi',
        'ps-AF',
        'pt-BR',
        'tr',
        'ur',
        'zh-CN',
        'zh-TW',
      ].sort(),
    );
    expect(LOCALES[0]?.code).toBe('en');
  });

  it('writes Arabic, Persian, Urdu and Pashto right to left, and nothing else', () => {
    const rtl = LOCALES.filter((l) => l.dir === 'rtl').map((l) => l.code);
    expect(rtl.sort()).toEqual(['ar', 'fa', 'ps-AF', 'ur']);
  });

  it('gives every language but English its own unique lowercase URL segment', () => {
    const segments = TRANSLATED_LOCALES.map((l) => l.segment);
    expect(new Set(segments).size).toBe(12);
    for (const segment of segments) expect(segment).toMatch(/^[a-z]{2}(-[a-z]{2})?$/);
    expect(findLocale('en')?.segment).toBe('');
  });

  it('shows each language in its own name', () => {
    expect(findLocale('ar')?.native).toBe('العربية');
    expect(findLocale('ps-AF')?.native).toBe('پښتو');
    expect(findLocale('zh-TW')?.native).toBe('繁體中文');
    expect(findLocale('pt-br')?.native).toBe('Português (Brasil)');
  });
});

describe('matchLocale: the browser’s languages on a first visit', () => {
  it.each([
    [['de-AT', 'en'], 'de'],
    [['en-US', 'de'], 'en'],
    [['fr-CA'], 'fr'],
    [['pt-PT'], 'pt-BR'],
    [['pt'], 'pt-BR'],
    [['zh-Hant-HK'], 'zh-TW'],
    [['zh-HK'], 'zh-TW'],
    [['zh-Hans-CN'], 'zh-CN'],
    [['zh'], 'zh-CN'],
    [['zh_TW'], 'zh-TW'],
    [['prs-AF'], 'fa'],
    [['ps'], 'ps-AF'],
    [['ps-PK'], 'ps-AF'],
    [['ur-IN'], 'ur'],
    [['ar-EG'], 'ar'],
    [['hi-IN'], 'hi'],
    [['tr-TR'], 'tr'],
    [['ja-JP', 'es-MX'], 'es'],
    [['ja-JP'], 'en'],
    [[], 'en'],
    [[''], 'en'],
  ])('%j → %s', (tags, expected) => {
    expect(matchLocale(tags)).toBe(expected);
  });

  it('is self-contained, so the first-visit script can inline its source', () => {
    const inlined = new Function(`return (${matchLanguage.toString()})`)() as typeof matchLanguage;
    const codes = LOCALES.map((l) => l.code);
    for (const tags of [['de-AT'], ['zh-Hant-TW'], ['pt'], ['xx'], ['ps-AF', 'en']]) {
      expect(inlined(tags, codes, { pt: 'pt-BR', 'zh-hant': 'zh-TW' })).toBe(
        matchLanguage(tags, codes, { pt: 'pt-BR', 'zh-hant': 'zh-TW' }),
      );
    }
  });
});

describe('initialLocaleRedirect', () => {
  it('sends a first visit to the English home to the browser’s language', () => {
    expect(initialLocaleRedirect({ pathname: '/', saved: null, languages: ['ar-SA'] })).toBe('/ar');
  });

  it('lets the remembered choice win over the browser', () => {
    expect(initialLocaleRedirect({ pathname: '/', saved: 'en', languages: ['de-DE'] })).toBeNull();
    expect(initialLocaleRedirect({ pathname: '/', saved: 'ur', languages: ['en-GB'] })).toBe('/ur');
  });

  it('never moves an English browser, or any URL but the home page', () => {
    expect(initialLocaleRedirect({ pathname: '/', saved: null, languages: ['en-GB'] })).toBeNull();
    expect(
      initialLocaleRedirect({ pathname: '/plugins', saved: null, languages: ['de'] }),
    ).toBeNull();
    expect(initialLocaleRedirect({ pathname: '/de', saved: 'en', languages: ['en'] })).toBeNull();
  });

  it('ignores a saved value that is not one of ours', () => {
    expect(initialLocaleRedirect({ pathname: '/', saved: 'xx', languages: ['tr'] })).toBe('/tr');
  });
});

describe('routing', () => {
  it('reads the language from the first path segment', () => {
    expect(localeFromPathname('/').code).toBe('en');
    expect(localeFromPathname('/de').code).toBe('de');
    expect(localeFromPathname('/pt-br').code).toBe('pt-BR');
    expect(localeFromPathname('/zh-tw?x=1').code).toBe('zh-TW');
    expect(localeFromPathname('/ps').dir).toBe('rtl');
    expect(localeFromPathname('/plugins/x').code).toBe('en');
    expect(localeFromPathname('/design').code).toBe('en');
    expect(localeFromSegment('en')).toBeUndefined();
  });

  it('strips the language back to the English path', () => {
    expect(stripLocale('/de')).toBe('/');
    expect(stripLocale('/zh-cn/')).toBe('/');
    expect(stripLocale('/ar/company')).toBe('/company');
    expect(stripLocale('/company')).toBe('/company');
  });

  it('localizes only pages that have a translation, keeping hashes and queries', () => {
    expect(isTranslatedPath('/')).toBe(true);
    expect(localizeHref('/', 'de')).toBe('/de');
    expect(localizeHref('/#workspace', 'fa')).toBe('/fa#workspace');
    expect(localizeHref('/?ref=x', 'zh-CN')).toBe('/zh-cn?ref=x');
    expect(localizeHref('/', 'en')).toBe('/');
    expect(localizeHref('/renor/plans', 'de')).toBe('/de/renor/plans');
    expect(localizeHref('/renor#beta', 'ar')).toBe('/ar/renor#beta');
    expect(localizeHref('/terms', 'de')).toBe('/terms');
    expect(localizeHref('https://app.renor.app', 'de')).toBe('https://app.renor.app');
    expect(localizeHref('//cdn.example', 'de')).toBe('//cdn.example');
  });

  it('switches to the same page in the chosen language, or to that language’s home', () => {
    expect(switchTarget('/', 'ar')).toBe('/ar');
    expect(switchTarget('/ar', 'zh-TW')).toBe('/zh-tw');
    expect(switchTarget('/ar', 'en')).toBe('/');
    expect(switchTarget('/renor/plans', 'de')).toBe('/de/renor/plans');
    expect(switchTarget('/fa/company', 'ur')).toBe('/ur/company');
    expect(switchTarget('/fa/company', 'en')).toBe('/company');
    expect(switchTarget('/terms', 'de')).toBe('/de');
    expect(switchTarget('/terms', 'en')).toBe('/terms');
  });

  it('lists every language and x-default as hreflang alternates of a translated page', () => {
    const alternates = languageAlternates('/');
    expect(Object.keys(alternates)).toHaveLength(LOCALES.length + 1);
    expect(alternates['x-default']).toBe('/');
    expect(alternates.en).toBe('/');
    expect(alternates['pt-BR']).toBe('/pt-br');
    expect(alternates['ps-AF']).toBe('/ps');
    expect(languageAlternates('/renor/plans')['zh-TW']).toBe('/zh-tw/renor/plans');
    expect(languageAlternates('/terms')).toEqual({});
  });

  it('translates the main visitor pages, and keeps the legal pages English', () => {
    for (const path of ['/', '/renor', '/renor/plans', '/company']) {
      expect(isTranslatedPath(path), path).toBe(true);
    }
    for (const path of ['/terms', '/privacy', '/renor/billing', '/accessibility']) {
      expect(isTranslatedPath(path), path).toBe(false);
    }
  });

  it('falls back to English for <html lang dir> outside a request', () => {
    expect(htmlLocale.lang).toBe('en');
    expect(htmlLocale.dir).toBe('ltr');
  });
});

describe('withAppLanguage: links into the Renor app carry the language', () => {
  it('adds ?lang= in every language but English', () => {
    expect(withAppLanguage('https://app.renor.app', 'en')).toBe('https://app.renor.app');
    expect(withAppLanguage('https://app.renor.app', 'de')).toBe('https://app.renor.app/?lang=de');
    expect(withAppLanguage('https://app.renor.app', 'pt-BR')).toBe(
      'https://app.renor.app/?lang=pt-BR',
    );
    expect(withAppLanguage('https://app.renor.app', 'zh-CN')).toBe(
      'https://app.renor.app/?lang=zh-CN',
    );
  });

  it('names Pashto the way the app does, ps', () => {
    expect(withAppLanguage('https://app.renor.app', 'ps-AF')).toBe(
      'https://app.renor.app/?lang=ps',
    );
  });

  it('keeps an existing query and path, and leaves every other link alone', () => {
    expect(withAppLanguage('https://app.renor.app/projects?x=1', 'ar')).toBe(
      'https://app.renor.app/projects?x=1&lang=ar',
    );
    expect(withAppLanguage('https://renorlabs.example/shop', 'ar')).toBe(
      'https://renorlabs.example/shop',
    );
    expect(withAppLanguage('https://app.renor.app.evil.example', 'ar')).toBe(
      'https://app.renor.app.evil.example',
    );
    expect(withAppLanguage('/renor', 'ar')).toBe('/renor');
  });
});
