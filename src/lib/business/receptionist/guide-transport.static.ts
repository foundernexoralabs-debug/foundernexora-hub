// @polsia:user-owned — the Renor Guide's transport on the static site (Cloudflare Pages). The
// static build resolves '@/lib/business/receptionist/guide-transport' to this file
// (next.user-config.ts), so the panel answers in the browser, in offline mode, with no API:
// static-guide.ts explains what that means for questions and reports.
import type { GuideTransport } from '@/lib/business/receptionist/guide-transport';
import { staticAnswer, staticReport, staticStatus } from '@/lib/business/receptionist/static-guide';

export const guideApi: GuideTransport = {
  status: async () => staticStatus(),
  ask: (body) => staticAnswer(body),
  report: (body) => staticReport(body),
};
