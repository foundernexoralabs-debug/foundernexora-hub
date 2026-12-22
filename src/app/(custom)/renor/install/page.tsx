// @polsia:user-owned — /renor/install: how to install Renor, and why it installs from app.renor.app.
//
// Two surfaces could be installed until 15 December 2026: this website (renor.app) and the Renor
// app (app.renor.app). The founder installed the website by mistake and got a lower-quality copy
// of the website, not Renor. Now this website asks browsers for an ordinary tab (manifest.ts) and
// every install path points at the app, whose own guide (/guides/install) shows the steps for the
// device in hand. The steps below are the app's own wording from that guide (the app's
// src/features/install/installGuide.js at Release 10).
import { ArrowUpRight, Download, Globe, Laptop, Smartphone, TabletSmartphone } from 'lucide-react';
import type { Metadata } from 'next';
import { Eyebrow, PageHero } from '@/components/custom/ecosystem';
import { Button } from '@/components/ui/button';
import { RENOR_APP_HOST } from '@/lib/business/capabilities';
import { RENOR_APP_URL } from '@/lib/business/ecosystem';
import { INSTALL_GUIDE_URL, INSTALL_PATH } from '@/lib/business/install';
import { pageMetadata } from '@/lib/business/seo';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Install Renor',
  description:
    'Install Renor on your computer or phone from app.renor.app, where the app lives. It opens in its own window and updates itself.',
  path: INSTALL_PATH,
});

const DEVICES = [
  {
    icon: Laptop,
    title: 'On a computer',
    detail: 'Chrome or Edge',
    steps: [
      `Open ${RENOR_APP_HOST}.`,
      'Click the install icon at the right end of the address bar.',
      'Confirm in the dialog your browser shows.',
    ],
  },
  {
    icon: Smartphone,
    title: 'On an Android phone',
    detail: 'Chrome',
    steps: [
      `Open ${RENOR_APP_HOST}.`,
      'Open the browser menu at the top right.',
      'Tap Add to Home screen, then Install.',
    ],
  },
  {
    icon: TabletSmartphone,
    title: 'On an iPhone or iPad',
    detail: 'Safari',
    steps: [
      `Open ${RENOR_APP_HOST}.`,
      'Tap the Share button in Safari’s toolbar, then choose Add to Home Screen.',
      'Tap Add in the top corner.',
    ],
  },
] as const;

/** The two addresses side by side: which one is the app. */
function TwoAddresses() {
  const rows = [
    {
      icon: Download,
      host: RENOR_APP_HOST,
      role: 'The Renor app',
      detail: 'Sign in, do the work, and install it on your device.',
      installs: true,
    },
    {
      icon: Globe,
      host: 'renor.app',
      role: 'This website',
      detail: 'Read about Renor. It opens in a browser tab.',
      installs: false,
    },
  ] as const;
  return (
    <aside
      aria-labelledby="addresses-title"
      className="rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-7"
    >
      <h2 id="addresses-title" className="text-sm font-semibold tracking-[0.12em] uppercase">
        Two addresses, one app
      </h2>
      <ul className="mt-5 grid gap-3">
        {rows.map(({ icon: Icon, host, role, detail, installs }) => (
          <li
            key={host}
            className={
              installs
                ? 'flex gap-4 rounded-2xl border border-brand-500/35 bg-brand-500/8 p-4'
                : 'flex gap-4 rounded-2xl border border-border p-4'
            }
          >
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-link"
            >
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-semibold">{host}</span>
                <span className="type-meta text-muted-foreground">{role}</span>
              </p>
              <p className="mt-1 type-meta text-pretty text-muted-foreground">{detail}</p>
              <p className="mt-2.5">
                <span className="status-badge" data-tone={installs ? 'live' : 'planned'}>
                  <span aria-hidden="true" className="status-badge-dot" />
                  {installs ? 'Installs' : 'Does not install'}
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function InstallPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <PageHero
        eyebrow="Install Renor"
        title={
          <>
            Install Renor from <span className="text-link">{RENOR_APP_HOST}</span>.
          </>
        }
        lede={
          <>
            Renor is an installable web app, and it installs from its own address. Its guide shows
            the steps for the device you are holding. This website, renor.app, is where you read
            about Renor; it opens in a browser tab and is not something to install.
          </>
        }
        aside={<TwoAddresses />}
      >
        <Button asChild variant="brand" size="xl">
          <a href={INSTALL_GUIDE_URL} target="_blank" rel="noopener noreferrer">
            Install Renor <ArrowUpRight aria-hidden="true" className="size-4" />
            <span className="sr-only"> (opens the install guide on {RENOR_APP_HOST})</span>
          </a>
        </Button>
        <Button asChild variant="outline" size="xl">
          <a href={RENOR_APP_URL} target="_blank" rel="noopener noreferrer">
            Open Renor in the browser
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Button>
      </PageHero>

      <section aria-labelledby="steps-title" className="px-5 py-16 sm:px-8 sm:py-24 max-sm:py-12">
        <div className="mx-auto max-w-screen-xl">
          <Eyebrow>Three steps on any device</Eyebrow>
          <h2 id="steps-title" className="mt-4 max-w-3xl font-display type-heading text-balance">
            Open the app, then add it to your device.
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3 max-sm:mt-7">
            {DEVICES.map(({ icon: Icon, title, detail, steps }) => (
              <li
                key={title}
                className="flex flex-col rounded-3xl border border-border bg-card p-6 shadow-xs sm:p-7"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-500/25 bg-brand-500/10 text-link"
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
                      {title}
                    </h3>
                    <p className="type-meta text-muted-foreground">{detail}</p>
                  </div>
                </div>
                <ol className="mt-6 grid gap-3.5">
                  {steps.map((step, index) => (
                    <li key={step} className="flex gap-3 type-copy">
                      <span
                        aria-hidden="true"
                        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-500/12 text-sm font-semibold text-link tabular-nums"
                      >
                        {index + 1}
                      </span>
                      <span className="text-pretty">{step}</span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
          <p className="mt-6 type-meta text-pretty text-muted-foreground">
            Another browser, or not sure which one you have?{' '}
            <a
              href={INSTALL_GUIDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-link underline-offset-4 hover:underline"
            >
              The app’s install guide
            </a>{' '}
            works out your device and shows its steps.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="why-title"
        className="border-t border-border bg-band px-5 py-16 sm:px-8 sm:py-24 max-sm:py-12"
      >
        <div className="mx-auto grid max-w-screen-xl gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <Eyebrow>Why only from the app</Eyebrow>
            <h2 id="why-title" className="mt-4 font-display type-heading text-balance">
              One Renor on each device.
            </h2>
          </div>
          <div className="grid gap-5 type-copy text-pretty text-muted-foreground">
            <p>
              The website and the app live at different addresses. Installing the website would put
              a copy of these pages on your device, not Renor, and it would not sign you in, keep
              your work or update with the app.
            </p>
            <p>
              Installed from {RENOR_APP_HOST}, Renor opens in its own window with its own icon and
              updates itself, so there is nothing to update by hand. It is a web app, not an app
              from the App Store or Google Play, and installing it costs nothing.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
