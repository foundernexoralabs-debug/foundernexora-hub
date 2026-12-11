// @polsia:user-owned — the product (/[lang]/renor), plans (/[lang]/renor/plans) and about
// (/[lang]/company) pages in another language.
//
// Each tells the English page's story in the visitor's language, with the same facts: statuses
// from the capability registry, prices and plan names exactly as they are, the same dated
// captures (English screens, marked lang="en"). The detail that stays English (every capability
// room by room, the full plan comparison and FAQ, the Billing and refunds terms, the tester form)
// is linked and marked "in English". Strings: src/lib/i18n/pages/<language>.ts. Server
// components; styles from workspace.css, home.css and language.css.
import { ArrowRight, ArrowUpRight, Check, Info, Languages, X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Eyebrow, HeroGrid } from '@/components/custom/ecosystem';
import { CaptureFrame, ConnectedLoop } from '@/components/custom/workspace';
import { Button } from '@/components/ui/button';
import { BILLING_PATH } from '@/lib/business/billing';
import { CAPABILITIES_PATH } from '@/lib/business/capabilities';
import { PUBLIC_REPO_URL, RENOR_APP_URL, RENOR_AREAS } from '@/lib/business/ecosystem';
import { LIFETIME_PRICE, PLANS } from '@/lib/business/plans';

/** The full English plans page (its own module keeps the path private). */
const PLANS_PATH = '/renor/plans';

import { CAPTURES } from '@/lib/business/workspace-story';
import { chromeFor } from '@/lib/i18n/chrome';
import { format, homeFor } from '@/lib/i18n/home';
import { localizeHref, type SiteLocale, withAppLanguage } from '@/lib/i18n/locales';
import { pagesFor } from '@/lib/i18n/pages';

/* ── Shared pieces ─────────────────────────────────────────────────────── */

/** "in English", after a link to a page that has no translation yet. */
function InEnglish({ label }: { label: string }) {
  return <span className="lang-en-mark">{label}</span>;
}

/** A link to an English-only page: marked, and declared as English for search engines. */
function EnglishLink({
  href,
  children,
  inEnglish,
}: {
  href: string;
  children: ReactNode;
  inEnglish: string;
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Link
        href={href}
        hrefLang="en"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-link underline-offset-4 hover:underline"
      >
        {children}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
      <InEnglish label={inEnglish} />
    </span>
  );
}

/** Open Renor in a new tab, in the page's language (`?lang=`). */
function AppButton({
  code,
  label,
  variant = 'brand',
}: {
  code: string;
  label: string;
  variant?: 'brand' | 'outline';
}) {
  const chrome = chromeFor(code);
  return (
    <Button asChild variant={variant} size="xl">
      <a href={withAppLanguage(RENOR_APP_URL, code)} target="_blank" rel="noopener noreferrer">
        {label} <ArrowUpRight aria-hidden="true" className="size-4" />
        <span className="sr-only"> {chrome.newTab}</span>
      </a>
    </Button>
  );
}

function SectionHead({
  id,
  eyebrow,
  title,
  lede,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <div className="max-w-3xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className="mt-3 font-display type-heading text-balance sm:mt-4">
        {title}
      </h2>
      {lede ? (
        <p className="mt-4 type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem] sm:mt-5">
          {lede}
        </p>
      ) : null}
    </div>
  );
}

/** The closing line every translated page carries: machine-translated, and what is still English. */
function MachineNote({ code }: { code: string }) {
  const t = homeFor(code);
  return (
    <p className="mx-auto flex max-w-2xl items-start justify-center gap-2 border-t border-border px-5 pt-6 pb-12 text-center type-meta text-pretty text-muted-foreground sm:pb-16">
      <Languages aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{t.machineNote}</span>
    </p>
  );
}

/* ── Product ───────────────────────────────────────────────────────────── */

export function LocalizedProduct({ locale }: { locale: SiteLocale }) {
  const t = pagesFor(locale.code).product;
  const home = homeFor(locale.code);
  const code = locale.code;
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <section
        aria-labelledby="renor-title"
        className="relative isolate overflow-hidden border-b border-border px-5 pt-10 pb-12 sm:px-8 sm:pt-20 sm:pb-24"
      >
        <HeroGrid />
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="ws-rise inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-semibold shadow-xs">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-live" />
            {t.badge}
          </p>
          <h1
            id="renor-title"
            className="ws-rise ws-hero-title mt-6 font-display text-balance [animation-delay:80ms]"
          >
            {t.heroBefore}
            <span className="ws-accent">{t.heroAccent}</span>
            {t.heroAfter}
          </h1>
          <p className="ws-rise mt-6 max-w-2xl type-lead text-pretty text-muted-foreground [animation-delay:160ms] max-sm:text-[1.0625rem]">
            {t.heroLede}
          </p>
          <div className="ws-rise mt-8 flex flex-wrap justify-center gap-3 [animation-delay:240ms] sm:mt-9">
            <AppButton code={code} label={home.openRenor} />
            <Button asChild variant="outline" size="xl">
              <a href="#beta">{t.becomeTester}</a>
            </Button>
          </div>
          <p className="ws-rise mt-5 type-meta text-muted-foreground [animation-delay:300ms]">
            {t.freeNote}
          </p>
        </div>
        <figure className="ws-rise relative mx-auto mt-10 max-w-6xl [animation-delay:360ms] sm:mt-16">
          <div aria-hidden="true" className="ws-stage-glow" />
          <div lang="en" dir="ltr">
            <CaptureFrame
              capture={CAPTURES.builder}
              preload
              sizes="(min-width: 1200px) 72rem, 92vw"
            />
          </div>
          <figcaption className="mt-5 text-center type-meta text-pretty text-muted-foreground">
            {t.inventedExample} {home.screensNote}
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="who" className="px-5 py-12 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <SectionHead id="who" eyebrow={t.whoEyebrow} title={t.whoTitle} lede={t.whoLede} />
          <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-5 md:grid-cols-3">
            {t.audiences.map((audience) => (
              <article
                key={audience.title}
                className="rounded-panel border border-border bg-card p-6 sm:p-7"
              >
                <h3 className="text-xl font-semibold tracking-tight">{audience.title}</h3>
                <p className="mt-3 type-copy text-muted-foreground">{audience.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="how"
        className="border-y border-border bg-band px-5 py-12 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-screen-xl">
          <SectionHead id="how" eyebrow={t.howEyebrow} title={t.howTitle} lede={t.howLede} />
          <ConnectedLoop className="mt-8 sm:mt-12" copy={home.loop} />
        </div>
      </section>

      <section aria-labelledby="features-title" className="px-5 py-12 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-screen-xl">
          <SectionHead
            id="features-title"
            eyebrow={t.featuresEyebrow}
            title={t.featuresTitle}
            lede={t.featuresLede}
          />
          <div className="mt-6">
            <EnglishLink href={CAPABILITIES_PATH} inEnglish={home.inEnglish}>
              {t.featuresLink}
            </EnglishLink>
          </div>
          <div className="mt-12 sm:mt-16">
            <SectionHead
              id="limits"
              eyebrow={t.limitsEyebrow}
              title={t.limitsTitle}
              lede={t.limitsLede}
            />
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {RENOR_AREAS.map((area) => {
                const text = t.limits[area.id as keyof typeof t.limits];
                if (!text) return null;
                return (
                  <li
                    key={area.id}
                    className="rounded-panel border border-border bg-card p-5 sm:p-6"
                  >
                    <h3 className="font-semibold">{area.name}</h3>
                    <p className="mt-2 flex gap-3 type-copy text-muted-foreground">
                      <Info aria-hidden="true" className="mt-1 size-4 shrink-0" />
                      <span>{text}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section
        id="beta"
        aria-labelledby="beta-title"
        className="relative isolate scroll-mt-20 overflow-hidden border-t border-border bg-band px-5 py-12 sm:px-8 sm:py-24"
      >
        <div aria-hidden="true" className="home-cta-glow" />
        <div className="mx-auto max-w-3xl">
          <SectionHead
            id="beta-title"
            eyebrow={t.testersEyebrow}
            title={t.testersTitle}
            lede={t.testersLede}
          />
          <ul className="mt-8 grid gap-3 type-copy">
            {t.testerPoints.map((point) => (
              <li key={point} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <AppButton code={code} label={t.openPreview} />
            <EnglishLink href="/renor#beta" inEnglish={home.inEnglish}>
              {t.testerForm}
            </EnglishLink>
          </div>
        </div>
      </section>
      <MachineNote code={code} />
    </main>
  );
}

/* ── Plans ─────────────────────────────────────────────────────────────── */

export function LocalizedPlans({ locale }: { locale: SiteLocale }) {
  const t = pagesFor(locale.code).plans;
  const home = homeFor(locale.code);
  const code = locale.code;
  const managed = PLANS.filter(
    (plan) => plan.id === 'pro' || plan.id === 'plus' || plan.id === 'max',
  );
  const glance = [
    { id: 'free', name: 'Free', state: t.stateOpen, tone: 'live' as const },
    { id: 'lifetime', name: 'Lifetime', state: t.stateNotOnSale, tone: 'preview' as const },
    { id: 'managed', name: 'Managed AI', state: t.statePaused, tone: 'planned' as const },
  ];
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <section
        aria-labelledby="plans-title"
        className="relative isolate overflow-hidden border-b border-border px-5 pt-10 pb-12 sm:px-8 sm:pt-20 sm:pb-20"
      >
        <HeroGrid />
        <div className="mx-auto max-w-4xl text-center">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 id="plans-title" className="ws-rise mt-4 font-display type-title text-balance">
            {t.title}
          </h1>
          <p className="ws-rise mx-auto mt-5 max-w-2xl type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem]">
            {t.lede}
          </p>
          <div className="ws-rise mt-8 flex flex-wrap justify-center gap-3">
            <AppButton code={code} label={t.signUp} />
          </div>
          <p className="mt-3 type-meta text-muted-foreground">{t.signUpNote}</p>
          <ul className="mx-auto mt-8 grid max-w-3xl gap-3 text-start sm:grid-cols-3">
            {glance.map((item) => (
              <li key={item.id} className="rounded-panel border border-border bg-card p-4">
                <p className="font-semibold">{item.name}</p>
                <span className="status-badge mt-2" data-tone={item.tone}>
                  <span aria-hidden="true" className="status-badge-dot" />
                  {item.state}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 type-meta font-semibold text-foreground">{t.nothingToBuy}</p>
        </div>
      </section>

      <section aria-labelledby="plans-cards" className="px-5 py-12 sm:px-8 sm:py-20">
        <h2 id="plans-cards" className="sr-only">
          {t.eyebrow}
        </h2>
        <div className="mx-auto grid max-w-screen-xl gap-5 lg:grid-cols-2">
          <article className="rounded-panel border border-border bg-card p-6 sm:p-8">
            <p className="text-sm font-semibold text-link">Free</p>
            <h3 className="mt-2 font-display type-subheading">{t.freeTitle}</h3>
            <p className="mt-2 font-display text-3xl font-semibold">£0</p>
            <ul className="mt-5 grid gap-2.5 type-copy">
              {t.freeIncludes.map((line) => (
                <li key={line} className="flex gap-3">
                  <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-link" />
                  {line}
                </li>
              ))}
            </ul>
            <p className="mt-5 type-meta text-muted-foreground">{t.freeNote}</p>
          </article>

          <article className="rounded-panel border border-brand-500/40 bg-card p-6 shadow-lg sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-link">Lifetime</p>
              <span className="status-badge" data-tone="preview">
                <span aria-hidden="true" className="status-badge-dot" />
                {t.stateNotOnSale}
              </span>
            </div>
            <h3 className="mt-2 font-display type-subheading">{t.lifetimeHeadline}</h3>
            <p className="mt-2 font-display text-3xl font-semibold">
              {format(t.oneTime, { price: LIFETIME_PRICE.label })}
            </p>
            <p className="mt-1 type-meta text-muted-foreground">{t.lifetimeForWho}</p>
            <p className="mt-4 type-copy text-pretty">{t.lifetimeSummary}</p>
            <p className="mt-4 type-meta font-semibold text-pretty">{t.lifetimeLine}</p>
            <ul className="mt-4 grid gap-2 type-meta text-muted-foreground">
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
                {t.refund}
              </li>
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
                {t.updates}
              </li>
            </ul>
            <p className="mt-5 text-sm font-semibold">{t.notPaysTitle}</p>
            <ul className="mt-2 grid gap-2 type-meta text-muted-foreground">
              {t.notPays.map((line) => (
                <li key={line} className="flex gap-3">
                  <X aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  {line}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="mx-auto mt-5 max-w-screen-xl rounded-panel border border-border bg-band p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display type-subheading">{t.managedHeading}</h3>
          </div>
          <p className="mt-3 max-w-3xl type-copy text-pretty text-muted-foreground">
            {t.managedSummary}
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {managed.map((plan) => (
              <li key={plan.id} className="rounded-panel border border-border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{plan.name}</p>
                  <span className="status-badge" data-tone="planned">
                    <span aria-hidden="true" className="status-badge-dot" />
                    {t.statePaused}
                  </span>
                </div>
                <p className="mt-2 font-display text-2xl font-semibold">
                  {plan.price.label}{' '}
                  <span className="text-base font-normal text-muted-foreground">{t.perMonth}</span>
                </p>
                <p className="mt-2 type-meta text-muted-foreground">
                  {t.tiers[plan.id as keyof typeof t.tiers]}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-5 type-meta text-pretty text-muted-foreground">{t.pausedNotice}</p>
          <p className="mt-2 type-meta text-pretty text-muted-foreground">{t.allowancesNote}</p>
        </div>

        <div className="mx-auto mt-8 flex max-w-screen-xl flex-wrap gap-x-8 gap-y-2">
          <EnglishLink href={PLANS_PATH} inEnglish={home.inEnglish}>
            {t.fullPage}
          </EnglishLink>
          <EnglishLink href={BILLING_PATH} inEnglish={home.inEnglish}>
            {t.billingLink}
          </EnglishLink>
        </div>
      </section>
      <MachineNote code={code} />
    </main>
  );
}

/* ── About ─────────────────────────────────────────────────────────────── */

export function LocalizedAbout({ locale }: { locale: SiteLocale }) {
  const t = pagesFor(locale.code).about;
  const home = homeFor(locale.code);
  const chrome = chromeFor(locale.code);
  const chapters = [
    { id: 'about-title', kicker: t.aboutKicker, title: t.aboutTitle },
    { id: 'what-we-do-title', kicker: t.whatKicker, title: t.whatTitle },
    { id: 'how-we-work', kicker: t.howKicker, title: t.howTitle },
  ] as const;
  const chapter = (index: 0 | 1 | 2, children: ReactNode) => {
    const c = chapters[index];
    return (
      <section
        aria-labelledby={c.id}
        className="grid gap-x-10 gap-y-4 border-t border-border pt-10 md:grid-cols-[8.5rem_minmax(0,1fr)]"
      >
        <p className="flex items-baseline gap-3 md:flex-col md:gap-2">
          <span className="type-mono text-[1.75rem] leading-none font-semibold text-link md:text-[2.25rem]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-sm font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {c.kicker}
          </span>
        </p>
        <div className="min-w-0">
          <h2 id={c.id} className="max-w-[24ch] font-display type-heading text-balance">
            {c.title}
          </h2>
          <div className="mt-6">{children}</div>
        </div>
      </section>
    );
  };
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <div className="mx-auto grid max-w-screen-xl gap-12 px-5 pt-10 pb-12 sm:px-8 sm:pt-20 sm:pb-20">
        <h1 className="sr-only">{t.metaTitle}</h1>
        {chapter(
          0,
          <p className="max-w-[60ch] type-lead text-pretty text-muted-foreground">{t.aboutLede}</p>,
        )}
        {chapter(
          1,
          <>
            <div className="grid max-w-[60ch] gap-4 type-copy text-pretty text-muted-foreground">
              {t.whatParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              <EnglishLink href="/projects" inEnglish={home.inEnglish}>
                {t.seeProjects}
              </EnglishLink>
              <a
                href={PUBLIC_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-link underline-offset-4 hover:underline"
              >
                {t.publicCode} <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only"> {chrome.newTab}</span>
              </a>
            </div>
          </>,
        )}
        <figure className="md:ps-[calc(8.5rem+2.5rem)]">
          <blockquote className="border-s-2 border-orb-2 ps-6 font-display text-[1.625rem] leading-[1.3] font-medium text-balance sm:text-[2rem]">
            {t.quote}
          </blockquote>
        </figure>
        {chapter(
          2,
          <>
            <p className="max-w-[60ch] type-lead text-pretty text-muted-foreground">{t.howLede}</p>
            <ol className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {t.principles.map((principle, index) => (
                <li key={principle.title} className="border-t border-border pt-5">
                  <p className="type-mono text-[0.9375rem] font-semibold text-link">
                    03.{index + 1}
                  </p>
                  <h3 className="mt-2 font-display type-subheading">{principle.title}</h3>
                  <p className="mt-2 type-copy text-pretty text-muted-foreground">
                    {principle.text}
                  </p>
                </li>
              ))}
            </ol>
          </>,
        )}
        <div className="flex flex-wrap gap-3 border-t border-border pt-10">
          <AppButton code={locale.code} label={home.openRenor} />
          <Button asChild variant="outline" size="xl">
            <Link href={localizeHref('/renor', locale.code)}>Renor AI</Link>
          </Button>
        </div>
      </div>
      <MachineNote code={locale.code} />
    </main>
  );
}
