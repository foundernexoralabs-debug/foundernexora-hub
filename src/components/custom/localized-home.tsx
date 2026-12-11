// @polsia:user-owned — the home page in another language (/ar, /de, /zh-tw, …).
//
// The same story as the English home, told in the visitor's language: the positioning line, the
// five-step loop, the outcomes on real screens, and the closing call. Every string comes from
// src/lib/i18n/messages/<language>.ts; statuses still come from the capability registry, and
// the captures are the same dated screens of app.renor.app. The captures show the app's English
// interface, so they carry lang="en" and the page says so. Links to pages that are only in
// English are marked as such. Server component; styles come from workspace.css, home.css and
// language.css.
import { ArrowDown, ArrowUpRight, Languages } from 'lucide-react';
import Link from 'next/link';
import { BrandMark } from '@/components/custom/brand-mark';
import { Eyebrow, HeroGrid } from '@/components/custom/ecosystem';
import { CaptureFrame, ConnectedLoop } from '@/components/custom/workspace';
import { Button } from '@/components/ui/button';
import { CAPABILITIES_PATH } from '@/lib/business/capabilities';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import { CAPTURE, CAPTURES, WORKFLOWS, workflowStatus } from '@/lib/business/workspace-story';
import { chromeFor } from '@/lib/i18n/chrome';
import { format, formatDate, homeFor } from '@/lib/i18n/home';
import { localizeHref, type SiteLocale, withAppLanguage } from '@/lib/i18n/locales';

/** "(in English)" after a link to a page that has no translation yet. */
function InEnglish({ label }: { label: string }) {
  return <span className="lang-en-mark">{label}</span>;
}

export function LocalizedHome({ locale }: { locale: SiteLocale }) {
  const t = homeFor(locale.code);
  const chrome = chromeFor(locale.code);
  const captureDate = formatDate(CAPTURE.iso, locale.code);

  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-hidden border-b border-border px-5 pt-8 pb-9 sm:px-8 sm:pt-20 sm:pb-24 lg:pt-24"
      >
        <HeroGrid />
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="ws-rise inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold shadow-xs">
            <BrandMark className="size-4" animate={false} />
            Renor
            <span className="font-medium text-muted-foreground">{chrome.byCompany}</span>
          </p>
          <h1
            id="hero-title"
            className="ws-rise ws-hero-title mt-5 font-display text-balance [animation-delay:80ms] sm:mt-7"
          >
            {t.heroBefore}
            <span className="ws-accent">{t.heroAccent}</span>
            {t.heroAfter}
          </h1>
          <p className="ws-rise mt-4 max-w-2xl type-lead text-pretty text-muted-foreground [animation-delay:160ms] max-sm:text-[1.0625rem] sm:mt-6">
            {t.heroLede}
          </p>
          <div className="ws-rise mt-7 flex flex-wrap justify-center gap-3 [animation-delay:240ms] sm:mt-9">
            <Button asChild variant="brand" size="xl">
              <a
                href={withAppLanguage(RENOR_APP_URL, locale.code)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.openRenor} <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> {chrome.newTab}</span>
              </a>
            </Button>
            <Button asChild variant="outline" size="xl">
              <a href="#workspace">
                {t.seeHow} <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </Button>
          </div>
          <p className="ws-rise mt-4 type-meta text-pretty text-muted-foreground [animation-delay:300ms] sm:mt-5">
            {t.startNote}{' '}
            <Link
              href={CAPABILITIES_PATH}
              hrefLang="en"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              {t.statusLink}
            </Link>{' '}
            <InEnglish label={t.inEnglish} />
          </p>
        </div>

        <figure className="ws-rise relative mx-auto mt-8 max-w-6xl [animation-delay:360ms] sm:mt-16">
          <div aria-hidden="true" className="ws-stage-glow" />
          {/* The captures are the app's English screens: their frame labels and alt text stay
              English, and say so to screen readers. Kept left-to-right in every language. */}
          <div lang="en" dir="ltr" className="relative pr-[18%] sm:pr-[14%]">
            <CaptureFrame
              capture={CAPTURES.dashboard}
              preload
              sizes="(min-width: 1280px) 62rem, 86vw"
            />
            <CaptureFrame
              capture={CAPTURES.phoneDashboard}
              sizes="(min-width: 1280px) 15rem, 26vw"
              className="absolute right-0 bottom-[-6%] w-[26%] max-w-60 sm:w-[21%]"
            />
          </div>
          <figcaption className="mt-7 text-center type-meta text-muted-foreground sm:mt-14">
            <span className="font-semibold text-foreground">{t.stageCaption}</span> {t.screensNote}
          </figcaption>
        </figure>
      </section>

      {/* ── One connected workspace ──────────────────────────────────── */}
      <section
        id="workspace"
        aria-labelledby="workspace-title"
        className="scroll-mt-20 px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <div className="max-w-3xl">
            <Eyebrow>{t.loopEyebrow}</Eyebrow>
            <h2
              id="workspace-title"
              className="mt-3 font-display type-heading text-balance sm:mt-4"
            >
              {t.loopTitle}
            </h2>
            <p className="mt-5 hidden type-lead text-pretty text-muted-foreground sm:block">
              {t.loopLede}
            </p>
          </div>
          <ConnectedLoop className="mt-6 sm:mt-12" copy={t.loop} />
        </div>
      </section>

      {/* ── Outcomes, on real screens ────────────────────────────────── */}
      <section
        id="work"
        aria-labelledby="work-title"
        className="scroll-mt-20 border-y border-border bg-band px-5 py-9 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>{t.workEyebrow}</Eyebrow>
            <h2 id="work-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              {t.workTitle}
            </h2>
            <p className="mt-4 type-meta text-pretty text-muted-foreground sm:mt-5">
              {format(t.workLede, {
                host: CAPTURE.host,
                release: CAPTURE.release,
                date: captureDate,
              })}{' '}
              {t.screensNote}
            </p>
          </div>
          <ul className="lang-outcomes mt-6 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2">
            {WORKFLOWS.map((workflow, index) => {
              const copy = t.workflows[workflow.id as keyof typeof t.workflows];
              if (!copy) return null;
              const status = workflowStatus(workflow);
              return (
                <li
                  key={workflow.id}
                  className="lang-outcome"
                  data-wide={index === 0 ? 'true' : undefined}
                >
                  <div lang="en" dir="ltr" className="lang-outcome-shot">
                    <CaptureFrame
                      capture={workflow.capture}
                      sizes="(min-width: 768px) 40rem, 92vw"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-link">{copy.label}</span>
                      <span className="status-badge" data-tone={status}>
                        <span aria-hidden="true" className="status-badge-dot" />
                        {t.status[status]}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-lg leading-snug font-semibold text-balance">
                      {copy.title}
                    </h3>
                    <p className="mt-2 type-meta text-pretty text-muted-foreground">{copy.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── Closing call ─────────────────────────────────────────────── */}
      <section
        id="start"
        aria-labelledby="start-title"
        className="relative isolate scroll-mt-24 overflow-hidden px-5 py-12 sm:px-8 sm:py-24"
      >
        <div aria-hidden="true" className="home-cta-glow" />
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>{t.ctaEyebrow}</Eyebrow>
          <h2 id="start-title" className="mt-3 font-display type-title text-balance sm:mt-4">
            {t.ctaTitle} <span className="text-link">{t.ctaAccent}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem] sm:mt-6">
            {t.ctaLede}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 sm:mt-9">
            <Button asChild variant="brand" size="xl" className="max-sm:px-4">
              <a
                href={withAppLanguage(RENOR_APP_URL, locale.code)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.openRenor} <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> {chrome.newTab}</span>
              </a>
            </Button>
            <Button asChild variant="outline" size="xl" className="max-sm:px-4">
              <Link href={localizeHref('/renor#beta', locale.code)}>{t.becomeTester}</Link>
            </Button>
          </div>
        </div>
        <p className="mx-auto mt-12 flex max-w-2xl items-start justify-center gap-2 border-t border-border pt-6 text-center type-meta text-pretty text-muted-foreground sm:mt-16">
          <Languages aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>
            {t.machineNote} {chrome.scope}
          </span>
        </p>
      </section>
    </main>
  );
}
