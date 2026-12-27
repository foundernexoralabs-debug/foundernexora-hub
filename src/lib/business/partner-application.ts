// @polsia:user-owned — applying to Renor Partners: the questions, their validation, and the
// email they become.
//
// Why email: this website has no working place to send or keep an application today. The only
// server-side store (the report inbox, src/lib/business/receptionist/report-store.ts) is not
// switched on in production, and there is no email-sending service. So the application is
// written in the visitor's browser and sent from their own email app to the site's contact
// address. Nothing is posted to, or stored by, this site. docs/partners-roadmap.md (phase a)
// describes the stored version, which needs founder approval.
import { CONTACT_EMAIL } from '@/lib/business/ecosystem';
import {
  isPartnerKind,
  PARTNER_KIND_INFO,
  PARTNER_KINDS,
  type PartnerKind,
} from '@/lib/business/partners';

export const APPLICATION_EMAIL = CONTACT_EMAIL;

export const APPLICATION_LIMITS = {
  publicName: { min: 2, max: 80 },
  link: { max: 200 },
  about: { min: 20, max: 600 },
  support: { min: 10, max: 400 },
  email: { max: 120 },
} as const;

export type ApplicationField =
  | 'publicName'
  | 'kind'
  | 'link'
  | 'about'
  | 'support'
  | 'email'
  | 'consent';

export interface ApplicationQuestion {
  id: ApplicationField;
  /** The form label. */
  label: string;
  /** The same question as a line of the email. */
  prompt: string;
  hint?: string;
}

/** What an applicant agrees to. Shown beside the checkbox and written into the email. */
export const CONSENT_TEXT =
  'I agree that Renor may use these details to consider my application and to contact me about it.';

const KIND_CHOICES = PARTNER_KINDS.map((kind) =>
  kind === 'other' ? 'something else' : PARTNER_KIND_INFO[kind].label.toLowerCase(),
);

/** "athlete, creator, business, community, student or something else". */
export const KIND_CHOICES_TEXT = `${KIND_CHOICES.slice(0, -1).join(', ')} or ${KIND_CHOICES.at(-1)}`;

/** The application, question by question, in the order they are asked. */
export const APPLICATION_QUESTIONS: readonly ApplicationQuestion[] = [
  {
    id: 'publicName',
    label: 'Public name',
    prompt: 'Public name (the name you would want on your page)',
    hint: 'Yours, or your organisation’s, as you would want it written.',
  },
  {
    id: 'kind',
    label: 'Kind of partner',
    prompt: `Kind of partner (${KIND_CHOICES_TEXT})`,
  },
  {
    id: 'link',
    label: 'A link',
    prompt: 'A link (your site or a social profile)',
    hint: 'Your site or a social profile.',
  },
  {
    id: 'about',
    label: 'What you do, in your own words',
    prompt: 'What you do, in your own words',
  },
  {
    id: 'support',
    label: 'What support would help',
    prompt: 'What support would help',
  },
  {
    id: 'email',
    label: 'Contact email',
    prompt: 'Contact email (where Renor should reply)',
    hint: 'Where Renor should reply.',
  },
  { id: 'consent', label: 'Consent', prompt: 'Consent' },
];

export function kindChoiceLabel(kind: PartnerKind): string {
  return kind === 'other' ? 'Something else' : PARTNER_KIND_INFO[kind].label;
}

export interface ApplicationDraft {
  publicName: string;
  kind: PartnerKind | '';
  link: string;
  about: string;
  support: string;
  email: string;
  consent: boolean;
}

export const EMPTY_APPLICATION: ApplicationDraft = {
  publicName: '',
  kind: '',
  link: '',
  about: '',
  support: '',
  email: '',
  consent: false,
};

export type ApplicationErrors = Partial<Record<ApplicationField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * A link as typed ("instagram.com/name", "https://my.shop") as a full https URL, or null when
 * it is not a web address. A bare handle is not a link: we cannot tell which network it is on.
 */
export function normaliseLink(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.username || url.password) return null;
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(url.hostname)) return null;
    url.protocol = 'https:';
    return url.toString().replace(/\/$/, '');
  } catch {
    return null;
  }
}

/** Field-by-field problems with a draft. An empty object means it is ready to send. */
export function validateApplication(draft: ApplicationDraft): ApplicationErrors {
  const errors: ApplicationErrors = {};
  const limits = APPLICATION_LIMITS;

  const name = draft.publicName.trim();
  if (name.length < limits.publicName.min) errors.publicName = 'Add the name you would want shown.';
  else if (name.length > limits.publicName.max)
    errors.publicName = `Keep the name under ${limits.publicName.max} characters.`;

  if (!isPartnerKind(draft.kind)) errors.kind = 'Choose the kind of partner that fits best.';

  if (!draft.link.trim()) errors.link = 'Add a link to your site or a social profile.';
  else if (draft.link.trim().length > limits.link.max || !normaliseLink(draft.link))
    errors.link =
      'That does not look like a web address. Try something like instagram.com/yourname.';

  const about = draft.about.trim();
  if (about.length < limits.about.min)
    errors.about = 'Tell us a little more about what you do: a sentence or two is enough.';
  else if (about.length > limits.about.max)
    errors.about = `Keep this under ${limits.about.max} characters.`;

  const support = draft.support.trim();
  if (support.length < limits.support.min) errors.support = 'Say what would help you most.';
  else if (support.length > limits.support.max)
    errors.support = `Keep this under ${limits.support.max} characters.`;

  const email = draft.email.trim();
  if (!email) errors.email = 'Add an email address so Renor can reply.';
  else if (email.length > limits.email.max || !EMAIL.test(email))
    errors.email = 'That does not look like an email address.';

  if (!draft.consent)
    errors.consent = 'Tick the box so Renor may read and reply to your application.';

  return errors;
}

export const APPLICATION_FOOTER =
  'Please do not include bank, ID or payment details. Renor never asks for them in an application.';

/** The answer to one question, as it is written into the email. Empty when not answered. */
function answerFor(field: ApplicationField, draft: ApplicationDraft): string {
  switch (field) {
    case 'publicName':
      return draft.publicName.trim();
    case 'kind':
      return isPartnerKind(draft.kind) ? kindChoiceLabel(draft.kind) : '';
    case 'link':
      return normaliseLink(draft.link) ?? draft.link.trim();
    case 'about':
      return draft.about.trim();
    case 'support':
      return draft.support.trim();
    case 'email':
      return draft.email.trim();
    case 'consent':
      return draft.consent ? CONSENT_TEXT : '';
  }
}

/**
 * The application as plain text: every question, numbered, each followed by its answer. With no
 * draft it is the empty template for people who would rather write it themselves.
 */
export function applicationText(draft: ApplicationDraft = EMPTY_APPLICATION): string {
  const lines = ['Renor Partners application', ''];
  APPLICATION_QUESTIONS.forEach((question, index) => {
    const answer = answerFor(question.id, draft);
    if (question.id === 'consent') {
      lines.push(
        `${index + 1}. ${question.prompt}:`,
        answer || `(Keep the next line if you agree.)\n${CONSENT_TEXT}`,
        '',
      );
      return;
    }
    lines.push(`${index + 1}. ${question.prompt}:`, answer, '');
  });
  lines.push(APPLICATION_FOOTER);
  return lines.join('\n');
}

export function applicationSubject(draft: ApplicationDraft = EMPTY_APPLICATION): string {
  const name = draft.publicName.trim();
  return name ? `Renor Partners application: ${name}` : 'Renor Partners application';
}

/** A mailto link to the site's contact address with the application filled in. */
export function applicationMailto(draft: ApplicationDraft = EMPTY_APPLICATION): string {
  return `mailto:${APPLICATION_EMAIL}?subject=${encodeURIComponent(applicationSubject(draft))}&body=${encodeURIComponent(applicationText(draft))}`;
}
