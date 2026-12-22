// @polsia:user-owned — Contact and feedback. Only routes that reach a person today.
import { ArrowUpRight, Bug, Mail, MessageSquare } from 'lucide-react';
import type { Metadata } from 'next';
import { SocialLinks } from '@/components/custom/channel-links';
import { PageHero } from '@/components/custom/ecosystem';
import { ExploreBand } from '@/components/custom/explore';
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  FEEDBACK_URL,
  RENOR_APP_URL,
} from '@/lib/business/ecosystem';
import { pageMetadata } from '@/lib/business/seo';
import { STORE_OPEN } from '@/lib/business/store';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: 'Contact FounderLab',
  description:
    'How to reach FounderLab: email, feedback on the website and Renor, bug reports and questions.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-background text-foreground">
      <PageHero
        eyebrow="Contact"
        title="Tell us what works, and what does not."
        lede="Feedback shapes what we build next. These are the ways to reach us today."
      />
      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-screen-xl gap-5 md:grid-cols-2 lg:grid-cols-3">
          <article className="flex flex-col rounded-2xl border border-border bg-card p-7">
            <Mail aria-hidden="true" className="size-6 text-link" />
            <h2 className="mt-5 text-xl font-semibold">Email</h2>
            <p className="mt-3 flex-1 type-copy text-muted-foreground">
              For business, partnerships, privacy and data requests, or anything you would rather
              not post in public. A person reads every message.
            </p>
            <a
              href={CONTACT_MAILTO}
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold break-all text-link underline-offset-4 hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </article>
          <article className="flex flex-col rounded-2xl border border-border bg-card p-7">
            <Bug aria-hidden="true" className="size-6 text-link" />
            <h2 className="mt-5 text-xl font-semibold">Public feedback and bug reports</h2>
            <p className="mt-3 flex-1 type-copy text-muted-foreground">
              Found a broken link, a mistake or an idea for this website? Open an issue on our
              public GitHub. It needs a free GitHub account and is visible to everyone, so please do
              not include personal or account details.
            </p>
            <a
              href={FEEDBACK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
            >
              Open an issue on GitHub <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </article>
          <article className="flex flex-col rounded-2xl border border-border bg-card p-7">
            <MessageSquare aria-hidden="true" className="size-6 text-link" />
            <h2 className="mt-5 text-xl font-semibold">Feedback inside Renor</h2>
            <p className="mt-3 flex-1 type-copy text-muted-foreground">
              Renor has a <strong className="font-semibold text-foreground">Feedback</strong> button
              in its sidebar that sends a report with the context of what you were doing, so you do
              not have to describe it twice.
            </p>
            <a
              href={RENOR_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
            >
              Open Renor <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </article>
        </div>
        <div className="mx-auto mt-5 flex max-w-screen-xl flex-col gap-5 rounded-2xl border border-border bg-card p-7 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="follow" className="text-xl font-semibold">
              {STORE_OPEN ? 'Follow along and shop' : 'Follow along'}
            </h2>
            <p className="mt-2 max-w-xl type-copy text-muted-foreground">
              Watch the build on Zero to Proof, find every link in one place, or hire the founder on
              Fiverr.{' '}
              {STORE_OPEN
                ? 'The Renor Labs shop is open too.'
                : 'The Renor Labs shop opens soon; nothing is on sale there yet.'}
            </p>
          </div>
          <nav aria-labelledby="follow">
            <SocialLinks variant="labelled" />
          </nav>
        </div>
      </section>
      <ExploreBand page="contact" />
    </main>
  );
}
