// @polsia:user-owned — Renor's first athlete partnership: every fact the page and the partner kit
// may use about Sohail, in one place.
//
// HOW TO FILL THIS IN
//   - Only add what Sohail has sent and agreed to publish. Leave anything else `null`: its section
//     or line does not render, on the page or in the graphics. Never write words for him.
//   - Photo: put the file in public/partners/sohail/ and record who gave permission, and when.
//   - Charity: optional. The link shows only once both its name and its https URL are here.
//   - The repository is public: no private terms, phone numbers, addresses, ID or bank details.
//   - After any change, regenerate the kit: `npm run partner-kit -- sohail`.
//
// GOING LIVE
//   Set `status: 'approved'` only after the founder and Sohail have both approved the page and
//   the graphics. Approval needs `publicName` (the build fails without it). It removes the draft
//   banner, lets search engines index the page, lists it on /partners and adds it to
//   /sitemap.xml automatically.
import type { PartnerProfile } from '@/lib/business/partners';

export const sohail: PartnerProfile = {
  slug: 'sohail',
  status: 'draft',
  kind: 'athlete',
  workingName: 'Sohail',
  focus: 'Boxing',
  publicName: null,
  organisation: null,
  website: null,
  instagramHandle: null,
  intro: null,
  photo: null,
  event: {
    noun: 'Fight',
    date: null,
    name: null,
    venue: null,
    officialUrl: null,
  },
  projects: [],
  charity: {
    name: null,
    url: null,
  },
  partnershipSummary: null,
};
