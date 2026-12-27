'use client';
// @polsia:user-owned — "Apply by email" for Renor Partners.
//
// The visitor answers the questions here, and the page turns the answers into an email from
// their own email app to the site's contact address. Nothing is posted to or stored by this
// website (see src/lib/business/partner-application.ts for why), and the page says so. People
// who would rather write it themselves get the same questions as an empty template.
import { ArrowUpRight, Mail, PencilLine, Send } from 'lucide-react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { CopyButton } from '@/components/custom/copy-button';
import { Button } from '@/components/ui/button';
import {
  APPLICATION_EMAIL,
  APPLICATION_LIMITS,
  APPLICATION_QUESTIONS,
  type ApplicationDraft,
  type ApplicationErrors,
  type ApplicationField,
  applicationMailto,
  applicationText,
  CONSENT_TEXT,
  EMPTY_APPLICATION,
  kindChoiceLabel,
  validateApplication,
} from '@/lib/business/partner-application';
import { PARTNER_KINDS } from '@/lib/business/partners';
import { cn } from '@/lib/utils';

const FIELD =
  'w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-base text-foreground transition-colors outline-none placeholder:text-muted-foreground focus:border-brand-400 focus:ring-2 focus:ring-ring/30 aria-[invalid=true]:border-destructive';

const QUESTION = Object.fromEntries(
  APPLICATION_QUESTIONS.map((question) => [question.id, question]),
) as Record<ApplicationField, (typeof APPLICATION_QUESTIONS)[number]>;

const PLACEHOLDER: Partial<Record<ApplicationField, string>> = {
  link: 'instagram.com/yourname',
  about: 'What you do, and what you are working towards.',
  support:
    'For example: a page to send people to, graphics for an event, help getting the word out.',
};

function ErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

/** The step after "Open my email": what just happened, and every other way to send it. */
function ReadyPanel({ draft, onEdit }: { draft: ApplicationDraft; onEdit: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const text = applicationText(draft);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  return (
    <div data-testid="partner-apply-ready">
      <span className="flex size-12 items-center justify-center rounded-full border border-brand-500/30 bg-brand-500/10 text-link">
        <Mail aria-hidden="true" className="size-6" />
      </span>
      <h3 ref={heading} tabIndex={-1} className="mt-5 font-display type-subheading outline-none">
        One step left: press send
      </h3>
      <output className="mt-2 block type-copy text-pretty text-muted-foreground">
        Your application is written and waiting in your email app. It reaches Renor only when you
        press send there: nothing has been sent from this page.
      </output>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="brand" size="xl">
          <a href={applicationMailto(draft)}>
            <Send aria-hidden="true" className="size-4" /> Open my email again
          </a>
        </Button>
        <Button type="button" variant="outline" size="xl" onClick={onEdit}>
          <PencilLine aria-hidden="true" className="size-4" /> Edit my answers
        </Button>
      </div>

      <div className="mt-8 rounded-2xl border border-border bg-background">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
          <p className="type-meta font-semibold">
            Email app did not open? Copy it and send it to{' '}
            <span className="break-all text-link">{APPLICATION_EMAIL}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={text} label="Application" visibleLabel="Copy application" />
            <CopyButton
              text={APPLICATION_EMAIL}
              label="Email address"
              visibleLabel="Copy address"
            />
          </div>
        </div>
        <pre className="max-h-72 overflow-auto px-4 py-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
          {text}
        </pre>
      </div>
    </div>
  );
}

export function PartnerApplyForm({
  openEmail = (href: string) => window.location.assign(href),
}: {
  /** Hands the finished mailto link to the visitor's email app. */
  openEmail?: (href: string) => void;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<ApplicationDraft>(EMPTY_APPLICATION);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [ready, setReady] = useState(false);

  const fieldId = (field: ApplicationField) => `${id}-${field}`;
  const errorId = (field: ApplicationField) => `${id}-${field}-error`;
  const hintId = (field: ApplicationField) => `${id}-${field}-hint`;
  const describedBy = (field: ApplicationField) =>
    [QUESTION[field].hint ? hintId(field) : null, errors[field] ? errorId(field) : null]
      .filter(Boolean)
      .join(' ') || undefined;

  function set<K extends keyof ApplicationDraft>(field: K, value: ApplicationDraft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateApplication(draft);
    setErrors(found);
    const firstInvalid = APPLICATION_QUESTIONS.find((question) => found[question.id]);
    if (firstInvalid) {
      form.current
        ?.querySelector<HTMLElement>(`[data-field="${firstInvalid.id}"]`)
        ?.focus({ preventScroll: false });
      return;
    }
    setReady(true);
    openEmail(applicationMailto(draft));
  }

  if (ready) return <ReadyPanel draft={draft} onEdit={() => setReady(false)} />;

  const errorCount = Object.values(errors).filter(Boolean).length;
  const textField = (field: 'publicName' | 'link' | 'email', props: Record<string, unknown>) => (
    <div>
      <label htmlFor={fieldId(field)} className="text-sm font-semibold">
        {QUESTION[field].label}
      </label>
      {QUESTION[field].hint ? (
        <p id={hintId(field)} className="mt-0.5 text-sm text-muted-foreground">
          {QUESTION[field].hint}
        </p>
      ) : null}
      <input
        id={fieldId(field)}
        data-field={field}
        value={draft[field]}
        onChange={(event) => set(field, event.target.value)}
        maxLength={APPLICATION_LIMITS[field].max}
        placeholder={PLACEHOLDER[field]}
        aria-invalid={errors[field] ? true : undefined}
        aria-describedby={describedBy(field)}
        required
        className={cn(FIELD, 'mt-2 min-h-11')}
        {...props}
      />
      <ErrorText id={errorId(field)} message={errors[field]} />
    </div>
  );
  const longField = (field: 'about' | 'support', rows: number) => {
    const max = APPLICATION_LIMITS[field].max;
    const left = max - draft[field].length;
    return (
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={fieldId(field)} className="text-sm font-semibold">
            {QUESTION[field].label}
          </label>
          <span
            className={cn(
              'text-sm tabular-nums',
              left < 0 ? 'font-semibold text-destructive' : 'text-muted-foreground',
            )}
          >
            <span className="sr-only">Characters left: </span>
            {left}
          </span>
        </div>
        <textarea
          id={fieldId(field)}
          data-field={field}
          rows={rows}
          value={draft[field]}
          onChange={(event) => set(field, event.target.value)}
          placeholder={PLACEHOLDER[field]}
          aria-invalid={errors[field] ? true : undefined}
          aria-describedby={describedBy(field)}
          required
          className={cn(FIELD, 'mt-2 resize-y')}
        />
        <ErrorText id={errorId(field)} message={errors[field]} />
      </div>
    );
  };

  return (
    <form ref={form} onSubmit={submit} noValidate data-testid="partner-apply-form">
      <div className="grid gap-6">
        {textField('publicName', { type: 'text', autoComplete: 'name' })}

        <fieldset aria-describedby={errors.kind ? errorId('kind') : undefined}>
          <legend className="text-sm font-semibold">{QUESTION.kind.label}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {PARTNER_KINDS.map((kind, index) => (
              <label
                key={kind}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[0.9375rem] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                  draft.kind === kind
                    ? 'border-brand-500 bg-brand-500/15 text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground',
                )}
              >
                <input
                  type="radio"
                  name={`${id}-kind`}
                  value={kind}
                  checked={draft.kind === kind}
                  onChange={() => set('kind', kind)}
                  data-field={index === 0 ? 'kind' : undefined}
                  aria-invalid={errors.kind ? true : undefined}
                  required
                  className="sr-only"
                />
                {kindChoiceLabel(kind)}
              </label>
            ))}
          </div>
          <ErrorText id={errorId('kind')} message={errors.kind} />
        </fieldset>

        {textField('link', {
          type: 'text',
          inputMode: 'url',
          autoComplete: 'url',
          autoCapitalize: 'none',
          spellCheck: false,
        })}
        {longField('about', 4)}
        {longField('support', 3)}
        {textField('email', {
          type: 'email',
          autoComplete: 'email',
          autoCapitalize: 'none',
          spellCheck: false,
        })}

        <div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              data-field="consent"
              checked={draft.consent}
              onChange={(event) => set('consent', event.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? errorId('consent') : undefined}
              required
              className="mt-0.5 size-5 shrink-0 rounded border-input accent-brand-600"
            />
            <span className="type-meta text-pretty">{CONSENT_TEXT}</span>
          </label>
          <ErrorText id={errorId('consent')} message={errors.consent} />
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="brand" size="xl">
          Open my email to send <ArrowUpRight aria-hidden="true" className="size-4" />
        </Button>
        <p className="max-w-xs type-meta text-pretty text-muted-foreground">
          Opens your own email app with everything filled in. You press send.
        </p>
      </div>
      <p
        role="alert"
        className={cn('mt-4 text-sm font-medium text-destructive', !errorCount && 'sr-only')}
      >
        {errorCount
          ? `${errorCount} ${errorCount === 1 ? 'answer needs' : 'answers need'} a look before the email can be written.`
          : ''}
      </p>
    </form>
  );
}
