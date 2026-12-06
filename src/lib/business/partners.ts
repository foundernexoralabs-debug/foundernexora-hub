// @polsia:user-owned — Renor partnerships: the data model, the publish gate and the copy that
// partner pages and partner kits are allowed to use.
//
// Rules, enforced by tests/unit/partners.test.ts:
//   - every fact about a partner lives in their content file (src/content/partners/<slug>.ts);
//     a fact nobody has supplied is `null`, and its section or line simply does not render;
//   - nothing here invents a fact about a partner, a fight or the terms, and no partner is
//     presented as using or endorsing any Renor feature;
//   - a `draft` partner is noindex, left out of the sitemap and out of the navigation, and
//     carries a visible "Draft — awaiting approval" banner;
//   - an `approved` partner must have a public name (and a recorded permission for any photo);
//   - what Renor is comes only from the site's approved copy (launch.ts), limited to features
//     marked Available: in the Renor app today.
//
// Note: this repository is public. Only what both sides approved for publication belongs in a
// content file: never private sponsorship terms, contact details, ID or bank details.
//
// This module is also imported by the partner-kit renderer (scripts/partner-kit/render.mjs),
// which runs it with Node's type stripping: keep it to erasable TypeScript (no enums), and keep
// type-only imports as `import type`.
import type { Metadata } from 'next';
import { sohail } from '@/content/partners/sohail';
import { DESCRIPTIONS, FEATURES } from '@/lib/business/launch';
import { RENOR_WEB_PREVIEW_URL } from '@/lib/business/renor-links';
import { pageMetadata } from '@/lib/business/seo';

/* ── The data model ───────────────────────────────────────────────────── */

/** `draft`: built for founder and partner review, hidden from search and navigation. */
export type PartnerStatus = 'draft' | 'approved';

export interface PartnerPhoto {
  /** App-absolute path of a file in public/, e.g. /partners/sohail/portrait.jpg. */
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Who gave permission to publish this photo, and when (YYYY-MM-DD). Required. */
  permission: { grantedBy: string; date: string };
}

export interface PartnerFight {
  /** YYYY-MM-DD, as announced by the promoter. */
  date: string | null;
  event: string | null;
  venue: string | null;
  /** The promoter's or event's official https page. */
  officialUrl: string | null;
}

export interface PartnerCharity {
  name: string | null;
  /** The charity's own https page. The link renders only with both name and URL. */
  url: string | null;
}

export interface PartnerProfile {
  /** URL segment: /partners/<slug>. */
  slug: string;
  status: PartnerStatus;
  /**
   * The name the team uses while the page is a draft. Shown only in draft-only review UI
   * (the banner and the checklist) and in file names, never as the public name.
   */
  workingName: string;
  /** The partner's sport, as agreed in the partnership brief. */
  sport: string;
  /** The name to publish, exactly as the partner wants it written. */
  publicName: string | null;
  /** Instagram handle without the @, e.g. "renor". */
  instagramHandle: string | null;
  /** The partner's own introduction, in their own words. Never written for them. */
  intro: string | null;
  photo: PartnerPhoto | null;
  fight: PartnerFight;
  charity: PartnerCharity;
  /** What the partnership involves, in words both sides approved for publication. */
  partnershipSummary: string | null;
}

/** Every partner with a page. A partner page exists only for an entry here. */
export const PARTNERS: readonly PartnerProfile[] = [sohail];

/* ── Addresses ────────────────────────────────────────────────────────── */

/**
 * The public site. Printed material (the QR code, the graphics) must always point at
 * production, whatever deploy built it, so this is fixed rather than read from the env.
 */
export const PUBLIC_SITE_ORIGIN = 'https://renor.app';

export const PARTNERS_BASE_PATH = '/partners';

export function partnerPath(partner: Pick<PartnerProfile, 'slug'>): string {
  return `${PARTNERS_BASE_PATH}/${partner.slug}`;
}

/** The absolute URL of a partner page: what the QR code and the graphics point at. */
export function partnerPageUrl(partner: Pick<PartnerProfile, 'slug'>): string {
  return `${PUBLIC_SITE_ORIGIN}${partnerPath(partner)}`;
}

/** The URL without the scheme, for print: renor.app/partners/sohail. */
export function partnerDisplayUrl(partner: Pick<PartnerProfile, 'slug'>): string {
  return partnerPageUrl(partner).replace(/^https:\/\//, '');
}

export const INSTAGRAM_HANDLE = /^[A-Za-z0-9._]{1,30}$/;

export function instagramUrl(handle: string): string {
  return `https://www.instagram.com/${handle}/`;
}

export function findPartner(slug: string): PartnerProfile | undefined {
  return PARTNERS.find((partner) => partner.slug === slug);
}

/* ── Publishing ───────────────────────────────────────────────────────── */

export function isDraft(partner: PartnerProfile): boolean {
  return partner.status !== 'approved';
}

/**
 * Why a partner cannot be approved yet: an empty list means it can. An approved page needs a
 * public name; a photo needs a recorded permission; every link must be https.
 */
export function approvalProblems(partner: PartnerProfile): string[] {
  const problems: string[] = [];
  if (!partner.publicName?.trim()) problems.push('publicName is required');
  if (partner.photo && !partner.photo.permission.grantedBy.trim())
    problems.push('photo.permission.grantedBy is required');
  if (partner.instagramHandle !== null && !INSTAGRAM_HANDLE.test(partner.instagramHandle))
    problems.push('instagramHandle is not a valid handle');
  for (const [field, url] of [
    ['fight.officialUrl', partner.fight.officialUrl],
    ['charity.url', partner.charity.url],
  ] as const)
    if (url !== null && !url.startsWith('https://')) problems.push(`${field} must be https`);
  if (partner.fight.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(partner.fight.date))
    problems.push('fight.date must be YYYY-MM-DD');
  return problems;
}

/**
 * Partner pages that may be built. Throws if a partner is marked approved but is not ready,
 * so a half-filled page fails the build instead of going live.
 */
export function listedPartners(partners: readonly PartnerProfile[] = PARTNERS): PartnerProfile[] {
  for (const partner of partners) {
    if (partner.status !== 'approved') continue;
    const problems = approvalProblems(partner);
    if (problems.length)
      throw new Error(`Partner "${partner.slug}" is approved but ${problems.join('; ')}.`);
  }
  return [...partners];
}

/** Robots for a partner page: a draft is never indexed or followed. */
export function partnerRobots(partner: PartnerProfile): Metadata['robots'] {
  if (!isDraft(partner)) return undefined;
  return {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  };
}

/** Sitemap entries: approved partners only. Drafts never reach /sitemap.xml. */
export function partnerSeoRoutes(
  partners: readonly PartnerProfile[] = PARTNERS,
): { path: string; priority: number }[] {
  return listedPartners(partners)
    .filter((partner) => !isDraft(partner))
    .map((partner) => ({ path: partnerPath(partner), priority: 0.5 }));
}

/** Page metadata: the site defaults, plus noindex/nofollow while the partner is a draft. */
export function partnerMetadata(partner: PartnerProfile): Metadata {
  const name = partner.publicName?.trim();
  const robots = partnerRobots(partner);
  return {
    ...pageMetadata({
      title: `${name ? `Renor × ${name}` : 'Renor partnerships'} — ${PARTNER_MESSAGE_TEXT}`,
      description: `${name ? `${name} is Renor’s first athlete partner.` : 'Renor’s first athlete partnership.'} ${RENOR_SUMMARY}`,
      path: partnerPath(partner),
    }),
    ...(robots ? { robots } : {}),
  };
}

/* ── What still has to come from the partner ──────────────────────────── */

export interface MissingField {
  key: string;
  label: string;
}

/** Every fact still `null`, in the order a reviewer would ask for them. */
export function missingFields(partner: PartnerProfile): MissingField[] {
  const fields: [string, string, unknown][] = [
    ['publicName', 'Public name, written as it should appear', partner.publicName],
    ['instagramHandle', 'Instagram handle', partner.instagramHandle],
    ['intro', 'A short introduction, in their own words', partner.intro],
    ['photo', 'A photo, with permission to publish it', partner.photo],
    ['fight.date', 'Fight date', partner.fight.date],
    ['fight.event', 'Event name', partner.fight.event],
    ['fight.venue', 'Venue', partner.fight.venue],
    ['fight.officialUrl', 'Official event link', partner.fight.officialUrl],
    ['charity.name', 'Charity name (optional)', partner.charity.name],
    ['charity.url', 'Charity link (optional)', partner.charity.url],
    [
      'partnershipSummary',
      'What the partnership involves, as both sides agree to publish it',
      partner.partnershipSummary,
    ],
  ];
  return fields.filter(([, , value]) => value === null).map(([key, label]) => ({ key, label }));
}

/* ── The view model: a section exists only when its data does ─────────── */

export interface PartnerView {
  /** The partner introduction. Null until there is a public name to introduce. */
  athlete: {
    name: string;
    sport: string;
    intro: string | null;
    photo: PartnerPhoto | null;
    instagram: { handle: string; url: string } | null;
  } | null;
  /** Fight details. Null unless the athlete section exists and at least one detail is known. */
  fight: {
    date: string | null;
    event: string | null;
    venue: string | null;
    officialUrl: string | null;
  } | null;
  /** The optional charity link. Null unless both its name and its URL are known. */
  charity: { name: string; url: string } | null;
  partnershipSummary: string | null;
}

const present = (value: string | null): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/** Long British date for a YYYY-MM-DD string, e.g. "Saturday 13 March 2027", read in UTC. */
export function formatPartnerDate(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(new Date(`${iso}T00:00:00Z`));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? '';
  return `${part('weekday')} ${part('day')} ${part('month')} ${part('year')}`;
}

export function partnerView(partner: PartnerProfile): PartnerView {
  const name = present(partner.publicName);
  const handle = present(partner.instagramHandle);
  const athlete = name
    ? {
        name,
        sport: partner.sport,
        intro: present(partner.intro),
        photo: partner.photo,
        instagram:
          handle && INSTAGRAM_HANDLE.test(handle) ? { handle, url: instagramUrl(handle) } : null,
      }
    : null;

  const fightFacts = {
    date: present(partner.fight.date),
    event: present(partner.fight.event),
    venue: present(partner.fight.venue),
    officialUrl: present(partner.fight.officialUrl),
  };
  const fight = athlete && Object.values(fightFacts).some(Boolean) ? fightFacts : null;

  const charityName = present(partner.charity.name);
  const charityUrl = present(partner.charity.url);
  const charity =
    charityName && charityUrl?.startsWith('https://')
      ? { name: charityName, url: charityUrl }
      : null;

  return {
    athlete,
    fight,
    charity,
    partnershipSummary: athlete ? present(partner.partnershipSummary) : null,
  };
}

/* ── Renor, in the site's approved words ──────────────────────────────── */

/** The partnership's core message, agreed by the founder. */
export const PARTNER_MESSAGE = {
  lead: 'Renor supports people who turn',
  highlight: 'ambition into action.',
} as const;

export const PARTNER_MESSAGE_TEXT = `${PARTNER_MESSAGE.lead} ${PARTNER_MESSAGE.highlight}`;

/** The approved 25-word description of Renor (launch.ts). */
export const RENOR_SUMMARY = DESCRIPTIONS[25];

/** The /renor hero introduction, word for word (the test checks it still matches /renor). */
export const RENOR_INTRO =
  'Renor is your intelligent workspace for building, managing and growing. Chat, Code AI, the Website Builder, Projects, Notes and Tasks work as one: Renor understands the objective, does the work you allow, checks it, and keeps it ready to pick up again.';

/** The status line used across the site (the /renor hero and the launch kit facts). */
export const RENOR_STATUS_LINE = 'Free to start while in preview.';

export const RENOR_APP = {
  url: RENOR_WEB_PREVIEW_URL,
  display: RENOR_WEB_PREVIEW_URL.replace(/^https:\/\//, ''),
} as const;

/** Short labels for the features a partner page names. Each must be Available today. */
const LIVE_FEATURE_LABELS: Record<string, string> = {
  chat: 'Chat',
  code: 'Code AI',
  builder: 'Website Builder',
  projects: 'Projects',
  'notes-tasks': 'Notes and Tasks',
};

/** Renor features marked Available ("in the Renor app today, tested in a real browser"). */
export const RENOR_LIVE_FEATURES = FEATURES.filter(
  (feature) => feature.status === 'available' && feature.id in LIVE_FEATURE_LABELS,
).map((feature) => ({
  id: feature.id,
  label: LIVE_FEATURE_LABELS[feature.id] ?? feature.title,
  title: feature.title,
  text: feature.text,
  icon: feature.icon,
}));
