// @polsia:user-owned — /renor/integrations is generated from the app's connector list and says no
// more than the app does: the page lists exactly the connectors in app-connectors.ts, once each,
// with the status the rules in integrations.ts give, the actions the app defines, and the approval
// each one needs. It is in the Renor menu, the footer, the sitemap and the structured data.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import IntegrationsPage, { metadata } from '../../src/app/(custom)/renor/integrations/page';
import {
  APP_CONNECTORS,
  APP_CONNECTORS_SOURCE,
  type AppConnector,
} from '../../src/lib/business/app-connectors';
import { CAPABILITIES } from '../../src/lib/business/capabilities';
import { DESTINATIONS, EXPLORE } from '../../src/lib/business/explore';
import {
  approvalRule,
  CONNECTOR_CAPABILITY,
  connectorStatus,
  HELD_BACK,
  INTEGRATION_GROUPS,
  INTEGRATIONS_PATH,
  usableConnectorLabels,
  visibleActions,
} from '../../src/lib/business/integrations';
import { navItems } from '../../src/lib/nav';

const html = renderToStaticMarkup(createElement(IntegrationsPage));
const ids = APP_CONNECTORS.map((connector) => connector.id);

/** Each rendered connector card: its id, status, approval rule and the actions it lists. */
const cards = [...html.matchAll(/<li data-connector-id="([^"]+)" data-status="([^"]+)"/g)].map(
  (match) => {
    const start = match.index ?? 0;
    const end = html.indexOf('data-connector-id=', start + 20);
    const card = html.slice(start, end === -1 ? undefined : end);
    return {
      id: match[1] ?? '',
      status: match[2] ?? '',
      approval: card.match(/data-approval="([^"]+)"/)?.[1],
      actions: [...card.matchAll(/data-action-id="([^"]+)"/g)].map((m) => m[1]),
    };
  },
);

/** The app's connector ids at dd4cc050 (release/9), in its own order (CONNECTOR_IDS). */
const APP_IDS_AT_SOURCE = [
  'notes',
  'tasks',
  'builder',
  'code',
  'resource',
  'github',
  'youtube',
  'youtube-channel',
  'slack',
  'google-calendar',
  'web',
  'vercel',
  'supabase',
  'email',
  'drive',
  'contacts',
  'composio',
  'external-app',
];

describe('the data file mirrors the app', () => {
  it('has the app’s connectors, in the app’s order, each once, from a named commit', () => {
    expect(ids).toEqual(APP_IDS_AT_SOURCE);
    expect(new Set(ids).size).toBe(ids.length);
    expect(APP_CONNECTORS_SOURCE.file).toBe('src/features/integrations/connectorPlatform.js');
    expect(APP_CONNECTORS_SOURCE.commit).toMatch(/^[0-9a-f]{8}$/);
  });

  it('gives every action an id, a label, read or write access and an approval flag', () => {
    for (const connector of APP_CONNECTORS as readonly AppConnector[]) {
      expect(connector.actions.length, connector.id).toBeGreaterThan(0);
      const actionIds = connector.actions.map((action) => action.id);
      expect(new Set(actionIds).size, connector.id).toBe(actionIds.length);
      for (const action of connector.actions) {
        expect(['read', 'write'], `${connector.id}/${action.id}`).toContain(action.access);
        expect(typeof action.approvalRequired, `${connector.id}/${action.id}`).toBe('boolean');
        expect(action.label.length, `${connector.id}/${action.id}`).toBeGreaterThan(2);
      }
    }
  });

  it('only the app’s own surfaces are “founderlab”; only Release 9’s channel connector is not in production', () => {
    for (const connector of APP_CONNECTORS as readonly AppConnector[]) {
      expect(connector.scope === 'founderlab', connector.id).toBe(connector.kind !== 'integration');
      expect(connector.since === null || connector.id === 'youtube-channel', connector.id).toBe(
        true,
      );
    }
  });

  it('backs the page’s promise: every change to an outside service waits for your yes', () => {
    for (const connector of APP_CONNECTORS as readonly AppConnector[]) {
      if (connector.scope !== 'external') continue;
      for (const action of visibleActions(connector))
        if (action.access === 'write')
          expect(action.approvalRequired, `${connector.id}/${action.id}`).toBe(true);
    }
  });
});

describe('statuses are honest', () => {
  it('a connector the app cannot run is planned, never usable', () => {
    for (const connector of APP_CONNECTORS as readonly AppConnector[])
      if (!connector.executor)
        expect(connectorStatus(connector).status, connector.id).toBe('planned');
    expect(
      (APP_CONNECTORS as readonly AppConnector[]).filter((c) => !c.executor).map((c) => c.id),
    ).toEqual(['drive', 'contacts', 'external-app']);
  });

  it('a connector from a release that is not live, or held back, stays planned', () => {
    const channel = (APP_CONNECTORS as readonly AppConnector[]).find(
      (c) => c.id === 'youtube-channel',
    );
    if (!channel) throw new Error('youtube-channel');
    expect(connectorStatus(channel, { release9Live: false })).toMatchObject({
      status: 'planned',
      basis: 'next-release',
    });
    // Release 9 has the code, but Google setup is not done: still planned when Release 9 is live.
    expect(connectorStatus(channel, { release9Live: true })).toMatchObject({
      status: 'planned',
      basis: 'held-back',
    });
    for (const id of Object.keys(HELD_BACK)) expect(ids).toContain(id);
  });

  it('follows the capability registry where it has a line, and is preview otherwise', () => {
    for (const connector of APP_CONNECTORS as readonly AppConnector[]) {
      const status = connectorStatus(connector);
      const lineId = CONNECTOR_CAPABILITY[connector.id as keyof typeof CONNECTOR_CAPABILITY];
      const line = CAPABILITIES.find((item) => item.id === lineId);
      if (!connector.executor || connector.since) continue;
      if (lineId) {
        expect(line, `${connector.id} → ${lineId}`).toBeDefined();
        expect(status.status, connector.id).toBe(line?.status);
        expect(status.basis, connector.id).toBe('registry');
      } else {
        expect(status.status, connector.id).toBe('preview');
      }
      // Live only when the registry says so.
      if (status.status === 'live') expect(line?.status, connector.id).toBe('live');
    }
  });
});

describe('/renor/integrations', () => {
  it('lists exactly the connectors in the data file, once each', () => {
    expect(cards.map((card) => card.id).sort()).toEqual([...ids].sort());
    expect(cards).toHaveLength(APP_CONNECTORS.length);
  });

  it('groups every connector once, by what people get done', () => {
    const grouped = INTEGRATION_GROUPS.flatMap((group) => group.connectors);
    expect([...grouped].sort()).toEqual([...ids].sort());
    expect(new Set(grouped).size).toBe(grouped.length);
    for (const group of INTEGRATION_GROUPS) {
      expect(html, group.id).toContain(`data-group="${group.id}"`);
      expect(html, group.id).toContain(`href="#${group.id}"`);
    }
  });

  it('shows each connector’s status, approval rule and actions as the data gives them', () => {
    for (const card of cards) {
      const connector = (APP_CONNECTORS as readonly AppConnector[]).find((c) => c.id === card.id);
      if (!connector) throw new Error(card.id);
      expect(card.status, card.id).toBe(connectorStatus(connector).status);
      expect(card.approval, card.id).toBe(approvalRule(connector));
      expect(card.actions, card.id).toEqual(visibleActions(connector).map((action) => action.id));
    }
  });

  it('a planned connector says what it will do, never what it can do', () => {
    const planned = (APP_CONNECTORS as readonly AppConnector[]).filter(
      (connector) => connectorStatus(connector).status === 'planned',
    );
    expect(html.match(/What it will do/g)?.length).toBe(planned.length);
    expect(html.match(/What it can do/g)?.length).toBe(APP_CONNECTORS.length - planned.length);
  });

  it('marks every approval-required action with “Needs your yes”, and no other', () => {
    const needed = (APP_CONNECTORS as readonly AppConnector[]).flatMap((connector) =>
      visibleActions(connector).filter((action) => action.approvalRequired),
    );
    expect(html.match(/Needs your yes/g)?.length).toBe(needed.length);
  });

  it('carries its title, description, canonical path and structured data', () => {
    expect(JSON.stringify(metadata.title)).toContain('Renor AI integrations');
    expect(metadata.alternates?.canonical).toBe(INTEGRATIONS_PATH);
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? '';
    const graph = JSON.parse(json)['@graph'] as Record<string, unknown>[];
    const list = graph.find((node) => node['@type'] === 'ItemList') as
      | { itemListElement: { name: string }[] }
      | undefined;
    expect(list?.itemListElement.map((item) => item.name)).toEqual(usableConnectorLabels());
    // Structured data never lists something planned.
    for (const connector of APP_CONNECTORS as readonly AppConnector[])
      if (connectorStatus(connector).status === 'planned')
        expect(usableConnectorLabels(), connector.id).not.toContain(connector.label);
    expect(graph.some((node) => node['@type'] === 'WebPage')).toBe(true);
  });

  it('says nothing it cannot back: no b-o-t word, no numbers of users, no “unlimited”', () => {
    const text = html.replace(/<[^>]+>/g, ' ');
    const word = ['b', 'o', 't'].join('');
    expect(text).not.toMatch(new RegExp(`\\b${word}s?\\b`, 'i'));
    expect(text).not.toMatch(/unlimited|\b\d{2,}[,\d]* (?:users|customers|teams)\b/i);
  });

  it('is in the Renor menu, the footer, the sitemap and the next-steps bands', async () => {
    const entries = navItems.filter((item) => item.href === INTEGRATIONS_PATH);
    expect(entries.map((item) => `${item.group}:${item.menu}`).sort()).toEqual([
      'footer:Renor',
      'primary:Renor',
    ]);
    vi.stubEnv('SKIP_ENV_VALIDATION', '1');
    const { default: sitemap } = await import('../../src/app/sitemap');
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    expect(paths).toContain(INTEGRATIONS_PATH);
    expect(DESTINATIONS.integrations.href).toBe(INTEGRATIONS_PATH);
    expect(EXPLORE.integrations.destinations).not.toContain('integrations');
    expect(EXPLORE.capabilities.destinations).toContain('integrations');
  });
});
