// @polsia:user-owned — test helper: stands in for app.renor.app, so pages that read the live
// release (src/lib/business/live-release.ts) render without the network. Not a test file itself
// (vitest.config.ts includes only *.test.ts(x)).
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { vi } from 'vitest';
import snapshot from '../../../src/lib/business/app-capabilities.snapshot.json';

export const APP = 'https://app.renor.app';

/** Production as it is in the committed snapshot: its manifest, and a matching /version.json. */
export function productionFiles(
  overrides: { manifest?: unknown; version?: unknown } = {},
): Record<string, unknown> {
  const { source: _source, ...manifest } = snapshot as typeof snapshot & { source: unknown };
  return {
    '/capabilities.json': overrides.manifest ?? manifest,
    '/version.json': overrides.version ?? {
      id: (snapshot as { source: { appVersion: string } }).source.appVersion,
      builtAt: snapshot.generatedAt,
      release: snapshot.release.name,
      date: snapshot.release.date,
      notes: ['The live release’s first note.', 'Its second note.'],
    },
  };
}

/** A fetch that answers from `files` for the app, and with `status` (default 503) for the rest. */
export function fakeAppFetch(files: Record<string, unknown> | null, status = 503) {
  return vi.fn(async (input: string | URL | Request) => {
    const url = new URL(typeof input === 'string' ? input : 'url' in input ? input.url : input);
    if (files && url.origin === APP && url.pathname in files)
      return new Response(JSON.stringify(files[url.pathname]), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    return new Response('DEPLOYMENT_PAUSED', { status, headers: { 'content-type': 'text/plain' } });
  });
}

/** Production answers with `files` (default: the committed snapshot's release). */
export function stubLiveApp(files: Record<string, unknown> = productionFiles()) {
  vi.stubGlobal('fetch', fakeAppFetch(files));
}

/** app.renor.app is down: every request answers 503, as a paused deployment does. */
export function stubAppDown() {
  vi.stubGlobal('fetch', fakeAppFetch(null));
}

type Page = () => ReactElement | Promise<ReactElement>;

/** Renders a page module's default export, awaiting it when it is an async server component. */
export async function renderPageModule(mod: { default: Page }): Promise<string> {
  const element = await mod.default();
  return renderToStaticMarkup(element ?? createElement('div'));
}
