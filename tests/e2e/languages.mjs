// Browser check for the website's languages, at a phone (390px) and a desktop (1440px) width.
//
// For every language: the server sends the right <html lang dir> and hreflang alternates, the
// page renders its translated heading, right-to-left languages lay out right to left, nothing
// scrolls sideways, the switcher keeps one width, and the console stays clean. Then the
// switcher is driven by keyboard alone, the choice is remembered, and a first visit follows the
// browser's language.
//
// Run against a production build (vitest covers the logic; this covers the browser):
//   SKIP_ENV_VALIDATION=1 npx next build && SKIP_ENV_VALIDATION=1 npx next start -p 3123
//   BASE_URL=http://localhost:3123 node tests/e2e/languages.mjs
// It needs the `playwright` package and a Chromium-family browser already on the machine
// (PLAYWRIGHT_MODULE and CHROME_PATH override where to find them); it never downloads one.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? 'playwright');

const BASE = (process.env.BASE_URL ?? 'http://localhost:3123').replace(/\/$/, '');
const SHOTS = process.env.SHOTS_DIR ?? '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

// Mirrors src/lib/i18n/locales.ts (the unit tests hold that file to the same list).
const LOCALES = [
  { code: 'en', segment: '', dir: 'ltr', native: 'English' },
  { code: 'ar', segment: 'ar', dir: 'rtl', native: 'العربية' },
  { code: 'zh-CN', segment: 'zh-cn', dir: 'ltr', native: '简体中文' },
  { code: 'zh-TW', segment: 'zh-tw', dir: 'ltr', native: '繁體中文' },
  { code: 'fr', segment: 'fr', dir: 'ltr', native: 'Français' },
  { code: 'de', segment: 'de', dir: 'ltr', native: 'Deutsch' },
  { code: 'hi', segment: 'hi', dir: 'ltr', native: 'हिन्दी' },
  { code: 'ps-AF', segment: 'ps', dir: 'rtl', native: 'پښتو' },
  { code: 'fa', segment: 'fa', dir: 'rtl', native: 'فارسی' },
  { code: 'pt-BR', segment: 'pt-br', dir: 'ltr', native: 'Português (Brasil)' },
  { code: 'es', segment: 'es', dir: 'ltr', native: 'Español' },
  { code: 'tr', segment: 'tr', dir: 'ltr', native: 'Türkçe' },
  { code: 'ur', segment: 'ur', dir: 'rtl', native: 'اردو' },
];

const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'desktop', width: 1440, height: 900, isMobile: false, hasTouch: false },
];

const urlFor = (locale, page = '') => `${BASE}/${[locale.segment, page].filter(Boolean).join('/')}`;
/** The translated pages beyond the home page (src/lib/i18n/locales.ts TRANSLATED_PATHS). */
const PAGES = ['renor', 'renor/plans', 'company'];
/** The app's name for each language in ?lang= (Pashto is `ps`). */
const appLang = (locale) => (locale.code === 'ps-AF' ? 'ps' : locale.code);
/** The report goes to stdout; a check script talks, so it writes rather than logs. */
const log = (line) => process.stdout.write(`${line}\n`);
const failures = [];
let checks = 0;

async function check(name, fn) {
  try {
    await fn();
    checks += 1;
    log(`  ok   ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    log(`  FAIL ${name}\n       ${error.message.split('\n')[0]}`);
  }
}

/** Console errors and uncaught exceptions, minus the network noise a local run can't avoid. */
function watchConsole(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // Third-party and app-health requests a sandbox cannot reach.
    if (/Failed to load resource|net::ERR_|ERR_TUNNEL|status of 4\d\d|status of 5\d\d/.test(text)) {
      return;
    }
    errors.push(text);
  });
  return errors;
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});

try {
  // ── Server HTML: lang, dir and hreflang in the first byte ────────────────────────────────
  log('Server HTML');
  for (const locale of LOCALES) {
    await check(`${locale.code}: <html lang dir> and hreflang from the server`, async () => {
      const response = await fetch(urlFor(locale));
      assert.equal(response.status, 200);
      const html = await response.text();
      const tag = html.match(/<html[^>]*>/)?.[0] ?? '';
      assert.match(tag, new RegExp(`lang="${locale.code}"`), tag);
      assert.match(tag, new RegExp(`dir="${locale.dir}"`), tag);
      const alternates = html.match(/<link rel="alternate" hrefLang="[^"]+"/g) ?? [];
      assert.equal(alternates.length, LOCALES.length + 1, 'every language plus x-default');
    });
  }
  for (const locale of LOCALES) {
    await check(`${locale.code}: product, plans and about pages from the server`, async () => {
      for (const page of PAGES) {
        const response = await fetch(urlFor(locale, page));
        assert.equal(response.status, 200, page);
        const html = await response.text();
        const tag = html.match(/<html[^>]*>/)?.[0] ?? '';
        assert.match(
          tag,
          new RegExp(`lang="${locale.code}" dir="${locale.dir}"`),
          `${page}: ${tag}`,
        );
        const alternates = html.match(/<link rel="alternate" hrefLang="[^"]+"/g) ?? [];
        assert.equal(alternates.length, LOCALES.length + 1, `${page}: hreflang`);
        // Every link into the app carries the language; English links carry none.
        const appLinks = html.match(/href="https:\/\/app\.renor\.app[^"]*"/g) ?? [];
        assert.ok(appLinks.length > 0, `${page}: links to the app`);
        for (const link of appLinks) {
          if (locale.segment) {
            assert.ok(link.includes(`lang=${appLang(locale)}`), `${page}: ${link}`);
          } else {
            assert.ok(!link.includes('lang='), `${page}: ${link}`);
          }
        }
      }
    });
  }
  await check('legal pages stay English: no translated version', async () => {
    assert.equal((await fetch(`${BASE}/de/terms`)).status, 404);
    assert.equal((await fetch(`${BASE}/ar/renor/billing`)).status, 404);
  });
  await check('an unknown language segment is a 404, not a page', async () => {
    assert.equal((await fetch(`${BASE}/xx`)).status, 404);
  });

  for (const viewport of VIEWPORTS) {
    log(`\n${viewport.name} (${viewport.width}px)`);
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      isMobile: viewport.isMobile,
      hasTouch: viewport.hasTouch,
      locale: 'en-GB',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = watchConsole(page);
    const triggerWidths = new Set();

    // ── Every language renders, in its direction, with no sideways scroll ──────────────────
    for (const locale of LOCALES) {
      await check(`${locale.code}: renders, ${locale.dir}, no horizontal scroll`, async () => {
        errors.length = 0;
        await page.goto(urlFor(locale), { waitUntil: 'networkidle' });
        const state = await page.evaluate(() => {
          const root = document.documentElement;
          const brand = document.querySelector('header nav a[href]');
          const h1 = document.querySelector('h1');
          const trigger = document.querySelector('.lang-trigger');
          const rect = brand?.getBoundingClientRect();
          return {
            lang: root.lang,
            dir: root.dir,
            bodyDirection: getComputedStyle(document.body).direction,
            scrollWidth: Math.max(root.scrollWidth, document.body.scrollWidth),
            innerWidth: window.innerWidth,
            h1: h1?.textContent?.trim() ?? '',
            brandCenter: rect ? rect.left + rect.width / 2 : -1,
            trigger: trigger?.textContent?.trim() ?? '',
            triggerWidth: trigger ? Math.round(trigger.getBoundingClientRect().width) : 0,
          };
        });
        assert.equal(state.lang, locale.code);
        assert.equal(state.dir, locale.dir);
        assert.equal(state.bodyDirection, locale.dir);
        assert.ok(state.h1.length > 5, 'the page has its heading');
        assert.ok(
          state.scrollWidth <= state.innerWidth,
          `page is ${state.scrollWidth}px wide in a ${state.innerWidth}px window`,
        );
        // The brand sits at the start of the line: left in LTR, right in RTL.
        const onRight = state.brandCenter > state.innerWidth / 2;
        assert.equal(onRight, locale.dir === 'rtl', `brand centre at ${state.brandCenter}px`);
        assert.ok(state.trigger.length > 0, 'the switcher shows the current language');
        triggerWidths.add(state.triggerWidth);
        assert.deepEqual(errors, [], 'console is clean');
        if (SHOTS) {
          await page.screenshot({
            path: path.join(SHOTS, `${viewport.name}-${locale.code}.png`),
            fullPage: false,
          });
        }
      });
    }
    for (const locale of LOCALES) {
      if (!locale.segment) continue;
      await check(
        `${locale.code}: product, plans, about render, no horizontal scroll`,
        async () => {
          for (const route of PAGES) {
            errors.length = 0;
            await page.goto(urlFor(locale, route), { waitUntil: 'networkidle' });
            const state = await page.evaluate(() => ({
              lang: document.documentElement.lang,
              dir: getComputedStyle(document.body).direction,
              h1: document.querySelector('h1')?.textContent?.trim() ?? '',
              scrollWidth: Math.max(
                document.documentElement.scrollWidth,
                document.body.scrollWidth,
              ),
              innerWidth: window.innerWidth,
              app: [...document.querySelectorAll('a[href^="https://app.renor.app"]')].map(
                (a) => a.getAttribute('href') ?? '',
              ),
            }));
            assert.equal(state.lang, locale.code, route);
            assert.equal(state.dir, locale.dir, route);
            assert.ok(state.h1.length > 3, `${route}: heading`);
            assert.ok(
              state.scrollWidth <= state.innerWidth,
              `${route} is ${state.scrollWidth}px wide in a ${state.innerWidth}px window`,
            );
            assert.ok(state.app.length > 0, `${route}: app links`);
            for (const href of state.app) assert.ok(href.includes(`lang=${appLang(locale)}`), href);
            assert.deepEqual(errors, [], `${route}: console is clean`);
            if (SHOTS && (locale.code === 'ar' || locale.code === 'de')) {
              await page.screenshot({
                path: path.join(
                  SHOTS,
                  `${viewport.name}-${locale.code}-${route.replace('/', '-')}.png`,
                ),
                fullPage: true,
              });
            }
          }
        },
      );
    }

    await check('the switcher keeps one width in every language (no header shift)', async () => {
      assert.equal(triggerWidths.size, 1, `widths: ${[...triggerWidths].join(', ')}`);
    });

    // ── The switcher, by keyboard alone ─────────────────────────────────────────────────────
    await check('keyboard: open, see the current language marked, choose Deutsch', async () => {
      await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      await page.locator('.lang-trigger').focus();
      const ring = await page.evaluate(() => document.activeElement?.matches(':focus-visible'));
      assert.ok(ring, 'the focused switcher shows a focus ring');
      await page.keyboard.press('Enter');
      const menu = page.getByRole('menu');
      await menu.waitFor({ state: 'visible' });
      const checked = page.getByRole('menuitemradio', { checked: true });
      assert.equal(await checked.count(), 1);
      assert.match((await checked.textContent()) ?? '', /English/);
      assert.equal(await page.getByRole('menuitemradio').count(), LOCALES.length);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${viewport.name}-menu.png`) });
      // Arrow down until Deutsch is highlighted, then choose it with Enter.
      // Each press waits for focus to land on the next row, so the walk never races the menu.
      const focusedRow = () =>
        page.evaluate(() =>
          document.activeElement?.getAttribute('role') === 'menuitemradio'
            ? (document.activeElement.textContent ?? '')
            : '',
        );
      // Opened by keyboard, focus is on the first row; if the menu itself holds focus (it can
      // when the open races hydration), one ArrowDown moves it there, as it would for a person.
      const onRow = () =>
        page
          .waitForFunction(
            () => document.activeElement?.getAttribute('role') === 'menuitemradio',
            null,
            { timeout: 2000 },
          )
          .then(
            () => true,
            () => false,
          );
      if (!(await onRow())) {
        await page.keyboard.press('ArrowDown');
        assert.ok(await onRow(), 'a row takes focus');
      }
      for (let i = 0; i < LOCALES.length; i += 1) {
        const focused = await focusedRow();
        if (focused.includes('Deutsch')) break;
        await page.keyboard.press('ArrowDown');
        await page.waitForFunction(
          (previous) => (document.activeElement?.textContent ?? '') !== previous,
          focused,
        );
      }
      const highlighted = await page.evaluate(() => ({
        text: document.activeElement?.textContent ?? '',
        visible: document.activeElement?.hasAttribute('data-highlighted'),
      }));
      assert.match(highlighted.text, /Deutsch/);
      assert.ok(highlighted.visible, 'the keyboard position is visible');
      await page.keyboard.press('Enter');
      await page.waitForURL(`${BASE}/de`);
      await page.waitForFunction(() => document.documentElement.lang === 'de');
      const saved = await page.evaluate(() => localStorage.getItem('renor-site-language'));
      assert.equal(saved, 'de');
      assert.match((await page.locator('h1').textContent()) ?? '', /Arbeitsbereich/);
    });

    await check('keyboard: Escape closes the menu and returns focus to the button', async () => {
      await page.locator('.lang-trigger').focus();
      await page.keyboard.press('Enter');
      await page.getByRole('menu').waitFor({ state: 'visible' });
      await page.keyboard.press('Escape');
      await page.getByRole('menu').waitFor({ state: 'hidden' });
      const back = await page.evaluate(() =>
        document.activeElement?.classList.contains('lang-trigger'),
      );
      assert.ok(back);
    });

    await check('switching to a right-to-left language flips the page at once', async () => {
      await page.locator('.lang-trigger').click();
      await page.getByRole('menuitemradio', { name: /فارسی/ }).click();
      await page.waitForURL(`${BASE}/fa`);
      await page.waitForFunction(() => document.documentElement.dir === 'rtl');
      const state = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        wide: document.documentElement.scrollWidth > window.innerWidth,
      }));
      assert.equal(state.lang, 'fa');
      assert.equal(state.wide, false);
    });

    await check('back to English: the English page, left to right, remembered', async () => {
      await page.locator('.lang-trigger').click();
      await page.getByRole('menuitemradio', { name: /English/ }).click();
      await page.waitForURL(`${BASE}/`);
      await page.waitForFunction(() => document.documentElement.dir === 'ltr');
      assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
      assert.equal(await page.evaluate(() => localStorage.getItem('renor-site-language')), 'en');
    });

    await check('an English-only page says so, and a language opens its home', async () => {
      await page.goto(`${BASE}/terms`, { waitUntil: 'networkidle' });
      await page.locator('.lang-trigger').click();
      await page.getByText('This page is in English only').waitFor();
      await page.getByRole('menuitemradio', { name: /Türkçe/ }).click();
      await page.waitForURL(`${BASE}/tr`);
    });
    await context.close();

    // ── First visit: the browser's language, unless a choice was saved ──────────────────────
    await check('first visit with an Arabic browser lands on /ar', async () => {
      const first = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        locale: 'ar-EG',
      });
      const fresh = await first.newPage();
      await fresh.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      assert.equal(new URL(fresh.url()).pathname, '/ar');
      assert.equal(await fresh.evaluate(() => document.documentElement.dir), 'rtl');
      await first.close();
    });

    await check('a saved English choice beats an Arabic browser', async () => {
      const saved = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        locale: 'ar-EG',
      });
      await saved.addInitScript(() => localStorage.setItem('renor-site-language', 'en'));
      const again = await saved.newPage();
      await again.goto(`${BASE}/`, { waitUntil: 'networkidle' });
      assert.equal(new URL(again.url()).pathname, '/');
      await saved.close();
    });
  }
} finally {
  await browser.close();
}

log(`\n${checks} checks passed, ${failures.length} failed.`);
if (failures.length > 0) {
  for (const failure of failures) log(`- ${failure}`);
  process.exit(1);
}
