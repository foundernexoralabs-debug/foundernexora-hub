// @vitest-environment node
// @polsia:user-owned — addresses people guess (/pricing, /changelog, /features, /signup, /login)
// land on the right page instead of a 404, and every redirect goes somewhere that exists.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { userNextConfig, userRedirects } from '../../next.user-config';
import { CAPABILITIES_PATH, RENOR_APP_ADDRESS } from '../../src/lib/business/capabilities';
import { WHATS_NEW_PATH } from '../../src/lib/business/releases';

const root = path.resolve(__dirname, '../..');
const find = (source: string) => userRedirects.find((entry) => entry.source === source);

/** Whether an internal path has a page in the App Router (route groups ignored). */
function hasPage(route: string): boolean {
  const app = path.join(root, 'src/app');
  const segments = route.split('/').filter(Boolean);
  for (const group of ['(custom)', '(setup)', '']) {
    if (existsSync(path.join(app, group, ...segments, 'page.tsx'))) return true;
  }
  return false;
}

describe('common addresses', () => {
  it.each([
    ['/pricing', '/renor/plans'],
    ['/changelog', WHATS_NEW_PATH],
    ['/features', CAPABILITIES_PATH],
    ['/signup', RENOR_APP_ADDRESS],
    ['/login', RENOR_APP_ADDRESS],
  ])('%s goes to %s, temporarily', (source, destination) => {
    const entry = find(source);
    expect(entry, source).toBeDefined();
    expect(entry?.destination).toBe(destination);
    expect(entry?.permanent).toBe(false);
  });

  it('never redirects a path that has its own page, and every internal target exists', () => {
    for (const entry of userRedirects) {
      if (entry.source.includes(':')) continue;
      expect(hasPage(entry.source), `${entry.source} has a page`).toBe(false);
      if (entry.destination.startsWith('/') && !entry.destination.includes(':'))
        expect(hasPage(entry.destination), `${entry.destination} exists`).toBe(true);
      else if (!entry.destination.startsWith('/'))
        expect(entry.destination).toBe(RENOR_APP_ADDRESS);
    }
  });

  it('is what Next serves', async () => {
    expect(await userNextConfig.redirects?.()).toEqual(userRedirects);
    expect(new Set(userRedirects.map((entry) => entry.source)).size).toBe(userRedirects.length);
  });
});
