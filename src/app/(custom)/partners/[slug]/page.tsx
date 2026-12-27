// @polsia:user-owned — a Renor partner page, /partners/<slug>. One page per entry in PARTNERS
// (src/lib/business/partners.ts); every fact about the partner comes from their content file in
// src/content/partners/. While a partner is a draft the page is noindex, missing from the sitemap
// and the navigation, and shows a "Draft — awaiting approval" banner.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PartnerPage } from '@/components/custom/partner';
import { findPartner, listedPartners, partnerMetadata } from '@/lib/business/partners';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';
// Only partners in the registry have a page; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return listedPartners().map((partner) => ({ slug: partner.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const partner = findPartner((await params).slug);
  return partner ? partnerMetadata(partner) : {};
}

export default async function PartnerRoute({ params }: { params: Promise<{ slug: string }> }) {
  const partner = findPartner((await params).slug);
  if (!partner) notFound();
  return <PartnerPage partner={partner} />;
}
