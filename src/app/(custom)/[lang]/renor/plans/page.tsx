// @polsia:user-owned — Renor plans in every language but English (/de/renor/plans, /ar/renor/plans, …).
// Generated at build time from src/lib/i18n/locales.ts; any other first segment is a 404.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LocalizedPlans } from '@/components/custom/localized-pages';
import { pageMetadata } from '@/lib/business/seo';
import { localeFromSegment, localizeHref, TRANSLATED_LOCALES } from '@/lib/i18n/locales';
import { pagesFor } from '@/lib/i18n/pages';

export const dynamicParams = false;

export function generateStaticParams(): { lang: string }[] {
  return TRANSLATED_LOCALES.map((locale) => ({ lang: locale.segment }));
}

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = localeFromSegment((await params).lang);
  if (!locale) return {};
  const t = pagesFor(locale.code).plans;
  return pageMetadata({
    title: t.metaTitle,
    description: t.metaDescription,
    path: localizeHref('/renor/plans', locale.code),
    locale: locale.code,
  });
}

export default async function Page({ params }: Props) {
  const locale = localeFromSegment((await params).lang);
  if (!locale) notFound();
  return <LocalizedPlans locale={locale} />;
}
