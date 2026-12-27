// @polsia:shared — edit only through declared slots. Code installed by polsia/template-next@0.3.0.
//
// D18: Next.js 16 renamed `middleware.ts` → `proxy.ts`. Do NOT create a
// `middleware.ts`. The Polsia validator rejects the old name (it is not a
// local biome rule — `npm run lint` only scans src/tests).
//
// NEXT.JS DOES NOT LOAD THIS FILE (found 15 December 2026). The app lives in src/app, so
// Next looks for the proxy at src/proxy.ts (it searches the folder that holds app/). This
// root file was never built: `.next/server/middleware-manifest.json` is empty, and live
// renor.app served no Content-Security-Policy header at all, although this file was meant
// to set one on every page with a per-request nonce.
//
// The CSP now lives in next.config.ts headers() (buildStaticCsp in src/lib/csp.ts) and
// covers every route, with no per-request work, so pages are prerendered and served from
// the CDN (Vercel free-plan CPU). Trade-off: docs/static-rendering-and-csp.md.
//
// This file stays because the Polsia ownership map lists it (the middleware_chain slot).
// It does nothing. If a module ever needs middleware: move the file to src/proxy.ts and
// keep the matcher to the routes that need it. Never match every page: each matched page
// view is a function invocation on Vercel's metered CPU. A route that needs a strict
// per-request nonce can use buildCsp() from src/lib/csp.ts, scoped to that route only.

import { type NextRequest, NextResponse } from 'next/server';

export function proxy(_request: NextRequest) {
  // @polsia:slot middleware_chain start
  // Modules contribute middleware entries (e.g., rate-limit, webhook
  // signature pre-checks) here via their manifest `contributions` block.
  // The installer maintains ordering per the module's `ordering` field.
  // Do NOT hand-edit this slot — the install-hash check will reject it.
  // @polsia:slot middleware_chain end

  return NextResponse.next();
}

export const config = {
  // Private report triage only. Public pages, static files and metadata routes are never
  // matched, so a proxy here could never cost a public page view.
  matcher: [{ source: '/admin/:path*' }],
};
