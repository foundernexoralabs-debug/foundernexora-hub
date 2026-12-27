// Types for scripts/check-links.mjs (link health), used by tests/unit/link-health.test.ts.
export type LinkFailure = { url: string; problem: string; from: string[] };
export type LinkReport = {
  pages: string[];
  appLinks: string[];
  external: string[];
  failures: LinkFailure[];
};
export const DEFAULTS: Readonly<{
  base: string;
  siteOrigins: string[];
  appOrigin: string;
  timeoutMs: number;
  concurrency: number;
  maxPages: number;
}>;
export function extractLinks(html: string, pageUrl: string): string[];
export function extractIds(html: string): Set<string>;
export function sitemapLocations(xml: string): string[];
export function checkLinks(options?: {
  base?: string;
  siteOrigins?: string[];
  appOrigin?: string;
  checkApp?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  concurrency?: number;
  maxPages?: number;
}): Promise<LinkReport>;
export function optionsFrom(
  argv?: string[],
  env?: Record<string, string | undefined>,
): { base: string; appOrigin: string; checkApp: boolean };
