// @polsia:user-owned — Renor Partners, /partners: what the program is, who it is for, how it
// works and how to apply. It lists approved partners only (partnerCards); drafts are never shown
// or linked from here. Individual partner pages live at /partners/<slug>.
import type { Metadata } from 'next';
import { PartnersProgramPage } from '@/components/custom/partners-program';
import { PROGRAM_DESCRIPTION, PROGRAM_NAME } from '@/lib/business/partner-program';
import { PARTNERS_BASE_PATH, partnerCards } from '@/lib/business/partners';
import { pageMetadata } from '@/lib/business/seo';

// Static: prerendered at build, served from the CDN (docs/static-rendering-and-csp.md).
export const dynamic = 'force-static';

export const metadata: Metadata = pageMetadata({
  title: `${PROGRAM_NAME} — for people who turn ambition into action`,
  description: PROGRAM_DESCRIPTION,
  path: PARTNERS_BASE_PATH,
});

export default function PartnersRoute() {
  return <PartnersProgramPage cards={partnerCards()} />;
}
