// @polsia:user-owned — Renor Partners: the data model, the registry, the publish gate and the copy
// that partner pages and partner kits are allowed to use.
//
// Rules, enforced by tests/unit/partners.test.ts and tests/unit/partners-program.test.tsx:
//   - a partner can be anyone with their own thing (`kind`): an athlete, a creator, a business,
//     a community, a student, or something else. No section of the page assumes one kind;
//   - every fact about a partner lives in their content file (src/content/partners/<slug>.ts);
//     a fact nobody has supplied is `null`, and its section or line simply does not render;
//   - nothing here invents a fact about a partner, their event or the terms, and no partner is
//     presented as using or endorsing any Renor feature;
//   - a `draft` partner is noindex, left out of the sitemap, the navigation and the /partners
//     list, and carries a visible "Draft — awaiting approval" banner;
//   - an `approved` partner must have a public name (and a recorded permission for any photo);
//   - what Renor is comes only from the site's approved copy (launch.ts), limited to features
//     marked Available: in the Renor app today.
//
// Note: this repository is public. Only what both sides approved for publication belongs in a
// content file: never private partnership terms, contact details, ID or bank details
// (docs/partners.md).
//
// This module is also imported by the partner-kit renderer (scripts/partner-kit/render.mjs),
// which runs it with Node's type stripping: keep it to erasable TypeScript (no enums), and keep
// type-only imports as `import type`.
import type { Metadata } from 'next';
import { PARTNER_REGISTRY } from '@/content/partners/registry';
import { DESCRIPTIONS, FEATURES } from '@/lib/business/launch';
import { RENOR_WEB_PREVIEW_URL } from '@/lib/business/renor-links';
import { pageMetadata } from '@/lib/business/seo';

/* ── Kinds of partner ─────────────────────────────────────────────────── */

export const PARTNER_KINDS = [
  'athlete',
  'creator',
  'business',
  'community',
  'student',
  'other',
] as const;

export type PartnerKind = (typeof PARTNER_KINDS)[number];

/** Dotted paths of the facts a partner can supply. */
export type PartnerFieldKey =
  | 'publicName'
  | 'organisation'
  | 'website'
  | 'instagramHandle'
  | 'intro'
  | 'photo'
  | 'event.date'
  | 'event.name'
  | 'event.venue'
  | 'event.officialUrl'
  | 'projects'
  | 'charity.name'
  | 'charity.url'
  | 'partnershipSummary';

export interface PartnerKindInfo {
  /** Singular label, e.g. on the partner's chip: "Athlete". */
  label: string;
  /** Plural label for the program page: "Athletes". */
  plural: string;
  /** Who this kind covers, for the program page and the application form. */
  blurb: string;
  /** How a partner of this kind is described: "athlete partner". */
  partner: string;
  /** How the partnership is described: "athlete partnership". */
  partnership: string;
  /**
   * The facts Renor asks a partner of this kind for, in the order a reviewer would ask. Any
   * other field still renders when it is filled in; it is just not chased in the draft banner.
   */
  asks: readonly PartnerFieldKey[];
}

const EVENT_FIELDS = ['event.date', 'event.name', 'event.venue', 'event.officialUrl'] as const;

export const PARTNER_KIND_INFO: Record<PartnerKind, PartnerKindInfo> = {
  athlete: {
    label: 'Athlete',
    plural: 'Athletes',
    blurb: 'Fighters, runners, players and teams training towards something with a date on it.',
    partner: 'athlete partner',
    partnership: 'athlete partnership',
    asks: [
      'publicName',
      'instagramHandle',
      'intro',
      'photo',
      ...EVENT_FIELDS,
      'charity.name',
      'charity.url',
      'partnershipSummary',
    ],
  },
  creator: {
    label: 'Creator',
    plural: 'Creators',
    blurb:
      'Film-makers, writers, musicians, designers and streamers who make things and share them.',
    partner: 'creator partner',
    partnership: 'creator partnership',
    asks: [
      'publicName',
      'instagramHandle',
      'website',
      'intro',
      'photo',
      'projects',
      'partnershipSummary',
    ],
  },
  business: {
    label: 'Business',
    plural: 'Businesses',
    blurb: 'Shops, studios, start-ups and local services building something of their own.',
    partner: 'partner business',
    partnership: 'business partnership',
    asks: [
      'publicName',
      'website',
      'instagramHandle',
      'intro',
      'photo',
      'projects',
      'partnershipSummary',
    ],
  },
  community: {
    label: 'Community',
    plural: 'Communities',
    blurb: 'Clubs, societies, meet-ups and causes that bring people together around a goal.',
    partner: 'community partner',
    partnership: 'community partnership',
    asks: [
      'publicName',
      'website',
      'instagramHandle',
      'intro',
      'photo',
      ...EVENT_FIELDS,
      'partnershipSummary',
    ],
  },
  student: {
    label: 'Student',
    plural: 'Students',
    blurb: 'People studying and building at the same time: a project, a society, a first venture.',
    partner: 'student partner',
    partnership: 'student partnership',
    asks: ['publicName', 'organisation', 'intro', 'photo', 'projects', 'partnershipSummary'],
  },
  other: {
    label: 'Partner',
    plural: 'Something else',
    blurb: 'If what you do does not fit a box, tell us what it is. That is what the form is for.',
    partner: 'partner',
    partnership: 'partnership',
    asks: ['publicName', 'website', 'intro', 'photo', 'partnershipSummary'],
  },
};

export function isPartnerKind(value: unknown): value is PartnerKind {
  return typeof value === 'string' && (PARTNER_KINDS as readonly string[]).includes(value);
}

/* ── The data model ───────────────────────────────────────────────────── */

/** `draft`: built for founder and partner review, hidden from search, navigation and lists. */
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

/** One dated thing the partner is working towards: a fight, a launch, a show, a meet-up. */
export interface PartnerEvent {
  /** What this kind of event is called, e.g. "Fight" or "Launch". Defaults to "Event". */
  noun?: string;
  /** YYYY-MM-DD, as announced by the organiser. */
  date: string | null;
  name: string | null;
  venue: string | null;
  /** The organiser's or event's official https page. */
  officialUrl: string | null;
}

/** Something the partner has made or is building, as they want it named. */
export interface PartnerProject {
  name: string;
  /** One or two sentences in the partner's own words. */
  description: string | null;
  /** The project's own https page. */
  url: string | null;
}

export interface PartnerCharity {
  name: string | null;
  /** The charity's own https page. The link renders only with both name and URL. */
  url: string | null;
}

export interface PartnerProfile {
  /** URL segment: /partners/<slug>. Lowercase letters, digits and hyphens. */
  slug: string;
  status: PartnerStatus;
  /** What kind of partner this is. Drives wording and which facts are asked for, nothing else. */
  kind: PartnerKind;
  /**
   * The name the team uses while the page is a draft. Shown only in draft-only review UI
   * (the banner and the checklist) and in file names, never as the public name.
   */
  workingName: string;
  /** What they do, in a word or two, as agreed with them: "Boxing", "Documentary film". */
  focus: string | null;
  /** The name to publish, exactly as the partner wants it written (a person or an organisation). */
  publicName: string | null;
  /** The company, club, community or school they belong to, when that is not the public name. */
  organisation: string | null;
  /** Their own https site. */
  website: string | null;
  /** Instagram handle without the @, e.g. "renor". */
  instagramHandle: string | null;
  /** The partner's own introduction, in their own words. Never written for them. */
  intro: string | null;
  photo: PartnerPhoto | null;
  event: PartnerEvent;
  projects: readonly PartnerProject[];
  charity: PartnerCharity;
  /** What the partnership involves, in words both sides approved for publication. */
  partnershipSummary: string | null;
}

/** Every partner with a page, in the order they joined (src/content/partners/registry.ts). */
export const PARTNERS: readonly PartnerProfile[] = PARTNER_REGISTRY;

/* ── Addresses ────────────────────────────────────────────────────────── */

/**
 * The public site. Printed material (the QR code, the graphics) must always point at
 * production, whatever deploy built it, so this is fixed rather than read from the env.
 */
export const PUBLIC_SITE_ORIGIN = 'https://renor.app';

/** The Renor Partners program page, and the parent of every partner page. */
export const PARTNERS_BASE_PATH = '/partners';

export const PARTNER_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

export function findPartner(
  slug: string,
  partners: readonly PartnerProfile[] = PARTNERS,
): PartnerProfile | undefined {
  return partners.find((partner) => partner.slug === slug);
}

/* ── Wording by kind ──────────────────────────────────────────────────── */

/**
 * True for the earliest partner of their kind in the registry. "Something else" is not one
 * kind, so nobody is ever its "first".
 */
export function isFirstOfKind(
  partner: Pick<PartnerProfile, 'slug' | 'kind'>,
  partners: readonly PartnerProfile[] = PARTNERS,
): boolean {
  if (partner.kind === 'other') return false;
  const first = partners.find((entry) => entry.kind === partner.kind);
  return !first || first.slug === partner.slug;
}

/** "Renor’s first athlete partner", or "A Renor creator partner" for those who follow. */
export function partnerLine(
  partner: Pick<PartnerProfile, 'slug' | 'kind'>,
  partners: readonly PartnerProfile[] = PARTNERS,
): string {
  const { partner: noun } = PARTNER_KIND_INFO[partner.kind];
  return isFirstOfKind(partner, partners) ? `Renor’s first ${noun}` : `A Renor ${noun}`;
}

/** "Renor’s first athlete partnership": the line used while there is no public name. */
export function partnershipLine(
  partner: Pick<PartnerProfile, 'slug' | 'kind'>,
  partners: readonly PartnerProfile[] = PARTNERS,
): string {
  const { partnership } = PARTNER_KIND_INFO[partner.kind];
  return isFirstOfKind(partner, partners)
    ? `Renor’s first ${partnership}`
    : `A Renor ${partnership}`;
}

/** One sentence introducing the partnership: with the partner's name once it is public. */
export function partnerSentence(
  partner: Pick<PartnerProfile, 'slug' | 'kind' | 'publicName'>,
  partners: readonly PartnerProfile[] = PARTNERS,
): string {
  const name = partner.publicName?.trim();
  if (!name) return `${partnershipLine(partner, partners)}.`;
  const line = partnerLine(partner, partners);
  return `${name} is ${line.startsWith('A ') ? `a${line.slice(1)}` : line}.`;
}

/* ── Publishing ───────────────────────────────────────────────────────── */

export function isDraft(partner: Pick<PartnerProfile, 'status'>): boolean {
  return partner.status !== 'approved';
}

/**
 * Why a partner cannot be approved yet: an empty list means it can. An approved page needs a
 * public name; a photo needs a recorded permission; every link must be https.
 */
export function approvalProblems(partner: PartnerProfile): string[] {
  const problems: string[] = [];
  if (!PARTNER_SLUG.test(partner.slug))
    problems.push('slug must be lowercase letters, digits and hyphens');
  if (!isPartnerKind(partner.kind)) problems.push('kind is not a known partner kind');
  if (!partner.publicName?.trim()) problems.push('publicName is required');
  if (partner.photo && !partner.photo.permission.grantedBy.trim())
    problems.push('photo.permission.grantedBy is required');
  if (partner.instagramHandle !== null && !INSTAGRAM_HANDLE.test(partner.instagramHandle))
    problems.push('instagramHandle is not a valid handle');
  const links: [string, string | null][] = [
    ['website', partner.website],
    ['event.officialUrl', partner.event.officialUrl],
    ['charity.url', partner.charity.url],
    ...partner.projects.map((project, index): [string, string | null] => [
      `projects[${index}].url`,
      project.url,
    ]),
  ];
  for (const [field, url] of links)
    if (url !== null && !url.startsWith('https://')) problems.push(`${field} must be https`);
  if (partner.event.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(partner.event.date))
    problems.push('event.date must be YYYY-MM-DD');
  partner.projects.forEach((project, index) => {
    if (!project.name.trim()) problems.push(`projects[${index}].name is required`);
  });
  return problems;
}

/**
 * Partner pages that may be built: drafts and approved partners alike. Throws if a slug is
 * used twice, or if a partner is marked approved but is not ready, so a half-filled page fails
 * the build instead of going live.
 */
export function listedPartners(partners: readonly PartnerProfile[] = PARTNERS): PartnerProfile[] {
  const seen = new Set<string>();
  for (const partner of partners) {
    if (seen.has(partner.slug)) throw new Error(`Partner slug "${partner.slug}" is used twice.`);
    seen.add(partner.slug);
    if (partner.status !== 'approved') continue;
    const problems = approvalProblems(partner);
    if (problems.length)
      throw new Error(`Partner "${partner.slug}" is approved but ${problems.join('; ')}.`);
  }
  return [...partners];
}

/**
 * The only partners the public may be pointed at: approved ones, in the order they joined.
 * The /partners list and the sitemap both read this; a draft can never appear in either.
 */
export function approvedPartners(partners: readonly PartnerProfile[] = PARTNERS): PartnerProfile[] {
  return listedPartners(partners).filter((partner) => !isDraft(partner));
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
  return approvedPartners(partners).map((partner) => ({
    path: partnerPath(partner),
    priority: 0.5,
  }));
}

/** Page metadata: the site defaults, plus noindex/nofollow while the partner is a draft. */
export function partnerMetadata(
  partner: PartnerProfile,
  partners: readonly PartnerProfile[] = PARTNERS,
): Metadata {
  const name = partner.publicName?.trim();
  const robots = partnerRobots(partner);
  return {
    ...pageMetadata({
      title: `${name ? `Renor × ${name}` : 'Renor partnerships'} — ${PARTNER_MESSAGE_TEXT}`,
      description: `${partnerSentence(partner, partners)} ${RENOR_SUMMARY}`,
      path: partnerPath(partner),
    }),
    ...(robots ? { robots } : {}),
  };
}

/* ── What still has to come from the partner ──────────────────────────── */

export interface MissingField {
  key: PartnerFieldKey;
  label: string;
}

/** Every asked-for fact that is still missing, in the order a reviewer would ask for them. */
export function missingFields(partner: PartnerProfile): MissingField[] {
  const noun = partner.event.noun?.trim() || 'Event';
  const fields: Record<PartnerFieldKey, [label: string, value: unknown]> = {
    publicName: ['Public name, written as it should appear', partner.publicName],
    organisation: ['Company, club, community or school name', partner.organisation],
    website: ['Website link', partner.website],
    instagramHandle: ['Instagram handle', partner.instagramHandle],
    intro: ['A short introduction, in their own words', partner.intro],
    photo: ['A photo, with permission to publish it', partner.photo],
    'event.date': [`${noun} date`, partner.event.date],
    'event.name': ['Event name', partner.event.name],
    'event.venue': ['Venue', partner.event.venue],
    'event.officialUrl': ['Official event link', partner.event.officialUrl],
    projects: [
      'Projects to show: a name, a line about each, a link',
      partner.projects.length ? partner.projects : null,
    ],
    'charity.name': ['Charity name (optional)', partner.charity.name],
    'charity.url': ['Charity link (optional)', partner.charity.url],
    partnershipSummary: [
      'What the partnership involves, as both sides agree to publish it',
      partner.partnershipSummary,
    ],
  };
  return PARTNER_KIND_INFO[partner.kind].asks
    .filter((key) => fields[key][1] === null)
    .map((key) => ({ key, label: fields[key][0] }));
}

/* ── The view model: a section exists only when its data does ─────────── */

export interface PartnerView {
  /** The partner introduction. Null until there is a public name to introduce. */
  profile: {
    name: string;
    kind: PartnerKind;
    /** The chip beside the name: what they do when known, otherwise their kind. */
    chip: string;
    /** "Renor’s first athlete partner". */
    line: string;
    organisation: string | null;
    website: { url: string; display: string } | null;
    intro: string | null;
    photo: PartnerPhoto | null;
    instagram: { handle: string; url: string } | null;
  } | null;
  /** Event details. Null unless the profile exists and at least one detail is known. */
  event: {
    /** "Fight details", "Event details". */
    heading: string;
    date: string | null;
    name: string | null;
    venue: string | null;
    officialUrl: string | null;
  } | null;
  /** Named projects. Empty unless the profile exists. */
  projects: { name: string; description: string | null; url: string | null }[];
  /** The optional charity link. Null unless both its name and its URL are known. */
  charity: { name: string; url: string } | null;
  partnershipSummary: string | null;
}

const present = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const httpsOnly = (value: string | null | undefined): string | null => {
  const url = present(value);
  return url?.startsWith('https://') ? url : null;
};

/** A link without its scheme, "www." or trailing slash, for display: example.com/shop. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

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

export function partnerView(
  partner: PartnerProfile,
  partners: readonly PartnerProfile[] = PARTNERS,
): PartnerView {
  const name = present(partner.publicName);
  const handle = present(partner.instagramHandle);
  const website = httpsOnly(partner.website);
  const profile = name
    ? {
        name,
        kind: partner.kind,
        chip: present(partner.focus) ?? PARTNER_KIND_INFO[partner.kind].label,
        line: partnerLine(partner, partners),
        organisation: present(partner.organisation),
        website: website ? { url: website, display: displayUrl(website) } : null,
        intro: present(partner.intro),
        photo: partner.photo,
        instagram:
          handle && INSTAGRAM_HANDLE.test(handle) ? { handle, url: instagramUrl(handle) } : null,
      }
    : null;

  const eventFacts = {
    date: present(partner.event.date),
    name: present(partner.event.name),
    venue: present(partner.event.venue),
    officialUrl: present(partner.event.officialUrl),
  };
  const event =
    profile && Object.values(eventFacts).some(Boolean)
      ? { heading: `${present(partner.event.noun) ?? 'Event'} details`, ...eventFacts }
      : null;

  const projects = profile
    ? partner.projects
        .filter((project) => present(project.name))
        .map((project) => ({
          name: project.name.trim(),
          description: present(project.description),
          url: httpsOnly(project.url),
        }))
    : [];

  const charityName = present(partner.charity.name);
  const charityUrl = httpsOnly(partner.charity.url);
  const charity = charityName && charityUrl ? { name: charityName, url: charityUrl } : null;

  return {
    profile,
    event,
    projects,
    charity,
    partnershipSummary: profile ? present(partner.partnershipSummary) : null,
  };
}

/* ── The public list: approved partners only ──────────────────────────── */

export interface PartnerCard {
  slug: string;
  href: string;
  name: string;
  kind: PartnerKind;
  chip: string;
  line: string;
  photo: PartnerPhoto | null;
}

/** What /partners may show: one card per approved partner. Drafts are never included. */
export function partnerCards(partners: readonly PartnerProfile[] = PARTNERS): PartnerCard[] {
  return approvedPartners(partners).flatMap((partner) => {
    const profile = partnerView(partner, partners).profile;
    if (!profile) return [];
    return [
      {
        slug: partner.slug,
        href: partnerPath(partner),
        name: profile.name,
        kind: profile.kind,
        chip: profile.chip,
        line: profile.line,
        photo: profile.photo,
      },
    ];
  });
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
