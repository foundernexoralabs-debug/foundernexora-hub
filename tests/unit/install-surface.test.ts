// @vitest-environment node
// @polsia:user-owned — one installable Renor: the app at app.renor.app, never this website.
// 15 December 2026: the founder used the browser's "install this site" on renor.app and got a
// lower-quality copy of the website instead of Renor. renor.app now asks for an ordinary browser
// tab, and every install path points at the app's own install guide.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { userRedirects } from '../../next.user-config';
import manifest from '../../src/app/manifest';
import { INSTALL_GUIDE_URL, INSTALL_PATH } from '../../src/lib/business/install';
import { navItems } from '../../src/lib/nav';

const root = path.resolve(__dirname, '../..');

describe('this website does not present itself as an app', () => {
  const served = manifest();

  it('asks for an ordinary browser tab, never an app window', () => {
    expect(served.display).toBe('browser');
    expect(['standalone', 'fullscreen', 'minimal-ui']).not.toContain(served.display);
    expect(served).not.toHaveProperty('display_override');
  });

  it('names the real app, at app.renor.app, as the one to install', () => {
    expect(served.related_applications).toEqual([
      { platform: 'webapp', url: 'https://app.renor.app/manifest.webmanifest' },
    ]);
    expect(served.prefer_related_applications).toBe(true);
  });

  it('has no iOS "web app capable" switch that would open the site full screen', () => {
    for (const file of [
      'src/app/layout.tsx',
      'src/components/custom/head-content.tsx',
      'src/lib/viewport-config.ts',
    ]) {
      const source = readFileSync(path.join(root, file), 'utf-8');
      expect(source, file).not.toMatch(/apple-mobile-web-app-capable|appleWebApp|capable:\s*true/);
    }
  });
});

describe('"Install Renor" takes people to the app', () => {
  it('goes to the app’s own install guide', () => {
    expect(INSTALL_GUIDE_URL).toBe('https://app.renor.app/guides/install');
  });

  it('is in the Renor menu and the footer, and /install leads there', () => {
    const install = navItems.filter((item) => item.label === 'Install Renor');
    expect(install.map((item) => item.group).sort()).toEqual(['footer', 'primary']);
    for (const item of install) expect(item.href).toBe(INSTALL_PATH);
    expect(userRedirects).toContainEqual({
      source: '/install',
      destination: INSTALL_PATH,
      permanent: false,
    });
  });

  it('its page links to the guide and says why the website is not installed', () => {
    const page = readFileSync(path.join(root, 'src/app/(custom)/renor/install/page.tsx'), 'utf-8');
    expect(page).toMatch(/href=\{INSTALL_GUIDE_URL\}/);
    expect(page).toMatch(/not something to install/);
    expect(page).not.toMatch(/\bbots?\b/i);
  });
});
