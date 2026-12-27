// @polsia:user-owned — the Renor Partners program page (/partners): everything it says.
//
// Only what has been decided is stated here: a partner gets a page on renor.app, a digital pack
// (graphics and a QR code) and Renor's logo files. Money, payment terms and guarantees are agreed
// with each partner privately and never appear on the public site; tests/unit/
// partners-program.test.tsx fails if this copy starts to promise them.
import { PARTNER_KIND_INFO, PARTNER_KINDS, type PartnerKind } from '@/lib/business/partners';

export const PROGRAM_NAME = 'Renor Partners';

/** The honest status label for the program, and what it means. */
export const PROGRAM_STATUS = {
  label: 'Early program',
  note: 'Renor Partners is new. Each page and pack is prepared by Renor, one partner at a time.',
} as const;

export const PROGRAM_INTRO =
  'Renor Partners is for anyone with their own thing: a fight, a channel, a shop, a club, a degree project. Tell us about it in a few lines, and Renor prepares your page, your graphics and your link.';

export const PROGRAM_DESCRIPTION =
  'Renor Partners supports people who turn ambition into action: athletes, creators, businesses, communities and students. Apply in a few lines; Renor prepares your page, graphics and link.';

export type ProgramIcon =
  | 'page'
  | 'pack'
  | 'logo'
  | 'words'
  | 'approve'
  | 'care'
  | 'honest'
  | PartnerKind;

export interface ProgramPoint {
  id: string;
  icon: ProgramIcon;
  title: string;
  text: string;
}

/** Who the program is for: one entry per kind of partner. */
export const PROGRAM_AUDIENCE: readonly (ProgramPoint & { kind: PartnerKind })[] =
  PARTNER_KINDS.map((kind) => ({
    id: kind,
    kind,
    icon: kind,
    title: PARTNER_KIND_INFO[kind].plural,
    text: PARTNER_KIND_INFO[kind].blurb,
  }));

/** What a partner gets. Exactly the three things that are decided; nothing else is promised. */
export const PROGRAM_GETS: readonly ProgramPoint[] = [
  {
    id: 'page',
    icon: 'page',
    title: 'A partner page on renor.app',
    text: 'Your own page at renor.app/partners: who you are and what you are working towards, in your own words.',
  },
  {
    id: 'pack',
    icon: 'pack',
    title: 'A digital pack',
    text: 'Graphics sized for feed posts and stories, and a QR code that opens your page. Made for you, ready to post or print.',
  },
  {
    id: 'logo',
    icon: 'logo',
    title: 'Renor’s logo files',
    text: 'The Renor orb and icon as files, to use beside your own name.',
  },
];

/** What Renor asks of a partner in return. */
export const PROGRAM_ASKS: readonly ProgramPoint[] = [
  {
    id: 'words',
    icon: 'words',
    title: 'Your details, in your own words',
    text: 'A name, a link and what you do. Renor never writes your words for you.',
  },
  {
    id: 'approve',
    icon: 'approve',
    title: 'Your approval',
    text: 'You check your page and graphics before they are public, and tell us what to change.',
  },
  {
    id: 'care',
    icon: 'care',
    title: 'The logo, used as supplied',
    text: 'No recolouring, stretching or added effects on the Renor orb and icon.',
  },
  {
    id: 'honest',
    icon: 'honest',
    title: 'An honest picture',
    text: 'A partnership is not a product review. Nobody is asked to say they use or endorse a Renor feature.',
  },
];

/** The line under both lists: what this page deliberately does not state. */
export const PROGRAM_TERMS_NOTE =
  'Anything beyond this is agreed with each partner individually and is not published here.';

export interface ProgramStep {
  id: string;
  title: string;
  text: string;
}

/** How it works, in three steps. */
export const PROGRAM_STEPS: readonly ProgramStep[] = [
  {
    id: 'apply',
    title: 'Apply',
    text: 'Send a few details: your name, a link, what you do and what would help. It takes a couple of minutes.',
  },
  {
    id: 'prepare',
    title: 'Renor prepares your page and pack',
    text: 'Renor builds your page, your graphics and your QR link from what you sent. You do not design or write code for any of it.',
  },
  {
    id: 'approve',
    title: 'You approve before anything goes public',
    text: 'You see everything as a private draft first, hidden from search engines and from this site’s menus. It goes live only when you and Renor both say yes.',
  },
];

/** Shown where the approved partners would be listed, while there are none. */
export const PROGRAM_EMPTY_STATE = {
  title: 'The first partners are being prepared.',
  text: 'A partner appears here once they and Renor have both approved their page. Until then it stays a private draft.',
} as const;

/** Plain facts beside the application form. */
export const PROGRAM_GOOD_TO_KNOW: readonly string[] = [
  'Nothing about you is published without your approval.',
  'Renor never asks for bank, ID or payment details in an application.',
  'Applying does not commit you to anything, and it is not a promise of a partnership.',
];
