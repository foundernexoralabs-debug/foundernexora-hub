// Types for scripts/cloudflare-pages.mjs (Cloudflare Pages adapter), used by
// tests/unit/cloudflare-pages.test.ts.
export type HeaderRule = {
  source: string;
  headers: { key: string; value: string }[];
  has?: unknown;
  missing?: unknown;
  locale?: unknown;
  basePath?: unknown;
};
export type RedirectRule = {
  source: string;
  destination: string;
  permanent?: boolean;
  statusCode?: number;
  has?: unknown;
  missing?: unknown;
  locale?: unknown;
  basePath?: unknown;
};
export const SERVER_ONLY_PATHS: readonly string[];
export const LIMITS: Readonly<{
  headerRules: number;
  headerLineChars: number;
  staticRedirects: number;
  dynamicRedirects: number;
  redirectRuleChars: number;
}>;
export function toPagesPattern(source: string): { pattern: string; splatParam: string | null };
export function renderHeadersFile(rules: HeaderRule[]): string;
export function redirectStatus(rule: { statusCode?: number; permanent?: boolean }): number;
export function patternMatches(pattern: string, path: string): boolean;
export function renderRedirectsFile(rules: RedirectRule[]): string;
export function renderContentTypeRules(files: { path: string; type: string }[]): string;
export function sniffImageType(bytes: Uint8Array): string | null;
export function rulesFromRoutesManifest(manifest: unknown): {
  headers: HeaderRule[];
  redirects: RedirectRule[];
};
