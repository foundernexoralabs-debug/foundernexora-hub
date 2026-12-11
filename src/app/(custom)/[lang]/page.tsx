// @polsia:user-owned — the home page in every language but English: /ar, /de, /pt-br, /zh-tw …
//
// One route per language, generated at build time from src/lib/i18n/locales.ts. Any other
// single-segment URL is not a language and gets the site's 404 (dynamicParams = false), so this
// route never shadows a page: static routes such as /company always win over [lang].
// English stays at / ((setup)/page.tsx); both declare each other through hreflang alternates.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LocalizedHome } from '@/components/custom/localized-home';
import { RenorIdentityJsonLd } from '@/components/custom/structured-data';
import { pageMetadata } from '@/lib/business/seo';
import { homeFor } from '@/lib/i18n/home';
import { localeFromSegment, localizeHref, TRANSLATED_LOCALES } from '@/lib/i18n/locales';

export const dynamicParams = false;

export function generateStaticParams(): { lang: string }[] {
  return TRANSLATED_LOCALES.map((locale) => ({ lang: locale.segment }));
}

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = localeFromSegment((await params).lang);
  if (!locale) return {};
  const t = homeFor(locale.code);
  return pageMetadata({
    title: t.metaTitle,
    description: t.metaDescription,
    path: localizeHref('/', locale.code),
    absolute: true,
    locale: locale.code,
  });
}

export default async function LocalizedHomePage({ params }: Props) {
  const locale = localeFromSegment((await params).lang);
  if (!locale) notFound();
  return (
    <>
      <RenorIdentityJsonLd />
      <LocalizedHome locale={locale} />
    </>
  );
}
