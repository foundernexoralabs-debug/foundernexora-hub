// @polsia:user-owned — the Renor Guide on the static site (Cloudflare Pages, `npm run build:static`).
//
// The static export has no server, so /api/receptionist and /api/reports do not exist there. The
// Guide still works in its offline mode, which never needed a server in the first place:
//   - questions: the same answerQuestion() as the API with no model configured, so the answer
//     comes from the curated knowledge base, with its sources, and refuses or says "I don't know"
//     exactly as the server would;
//   - reports: the same email route the API uses when no private store is configured: a filled-in
//     email with a reference number, sent from the visitor's own email app.
// Nothing is stored or sent anywhere by this file. Only the static build uses it, through
// guide-transport.static.ts; a server build (Vercel) keeps the API, with live answers and the
// private report store when they are configured.
import { answerQuestion } from '@/lib/business/receptionist/answer';
import { createReference, deliveryMessage, mailtoHref } from '@/lib/business/receptionist/reports';
import {
  type AskRequest,
  AskResponse,
  type GuideStatus,
  ReportRequest,
  type ReportResponse,
} from '@/lib/contracts/receptionist';

/** What GET /api/receptionist reports when no model and no report store are configured. */
export function staticStatus(): GuideStatus {
  return { mode: 'offline', reports: 'email' };
}

/** One question, answered in the browser from the knowledge base (offline mode). */
export async function staticAnswer(request: AskRequest): Promise<AskResponse> {
  const { response } = await answerQuestion(request, { config: null });
  return AskResponse.parse(response);
}

/** Thrown with the same body shape the API returns for an invalid report. */
export class StaticReportError extends Error {
  constructor(readonly body: { error: string; errors: Record<string, string> }) {
    // `cause` carries the body, as apiFetch does, so the panel shows the same field errors.
    super(body.error, { cause: body });
  }
}

/** One report, handed back as a filled-in email (the API's not-configured route). */
export async function staticReport(input: unknown): Promise<ReportResponse> {
  const parsed = ReportRequest.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues)
      errors[String(issue.path[0] ?? 'form')] ??= issue.message;
    throw new StaticReportError({ error: 'Check the form', errors });
  }
  const reference = createReference();
  const mailto = mailtoHref(parsed.data, reference);
  return {
    reference,
    status: 'email',
    message: deliveryMessage({ status: 'email', mailto, reason: 'not-configured' }),
    mailto,
  };
}
