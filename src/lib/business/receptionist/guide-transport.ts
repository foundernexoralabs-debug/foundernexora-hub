// @polsia:user-owned — how the Renor Guide panel reaches its answers and the report inbox: the API
// routes (/api/receptionist, /api/reports). This is the transport every server build uses.
//
// The static build (`npm run build:static`, Cloudflare Pages) has no API. It swaps this module for
// guide-transport.static.ts at build time (a resolve alias in next.user-config.ts), so neither
// build carries the other's code. Both export the same `guideApi`; the panel cannot tell them apart.
import type { z } from 'zod';
import { apiFetch } from '@/lib/api-client';
import {
  type AskRequest,
  AskResponse,
  GuideStatus,
  ReportResponse,
} from '@/lib/contracts/receptionist';

export interface GuideTransport {
  status: () => Promise<GuideStatus>;
  /** The answer as the API sends it (`degraded` may be left out). */
  ask: (body: AskRequest) => Promise<z.input<typeof AskResponse>>;
  /** Rejects with the API's error body in `cause` (field errors for an invalid report). */
  report: (body: Record<string, unknown>) => Promise<ReportResponse>;
}

export const guideApi: GuideTransport = {
  status: () => apiFetch('/api/receptionist', { schema: GuideStatus }),
  ask: (body) =>
    apiFetch('/api/receptionist', {
      method: 'POST',
      body: JSON.stringify(body),
      schema: AskResponse,
    }),
  report: (body) =>
    apiFetch('/api/reports', {
      method: 'POST',
      body: JSON.stringify(body),
      schema: ReportResponse,
    }),
};
