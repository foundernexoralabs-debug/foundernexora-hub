// @polsia:user-owned — "Watch it work" (src/lib/business/videos.ts, watch.tsx, watch-player.tsx):
// only real films from the Zero to Proof channel, their own titles and covers, nothing requested
// from YouTube until the visitor presses play, and a link that works without the player.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WatchItWork } from '../../src/components/custom/watch';
import { WatchPlayer } from '../../src/components/custom/watch-player';
import { CHANNELS } from '../../src/lib/business/ecosystem';
import {
  PLAYER_ORIGIN,
  PROOF_VIDEOS,
  playerUrl,
  WATCH_CHANNEL,
  watchUrl,
} from '../../src/lib/business/videos';
import { FRAME_SOURCES } from '../../src/lib/csp';
import { renderPageModule, stubLiveApp } from './helpers/live-app';

vi.mock('next/navigation', () => ({ usePathname: () => '/' }));
vi.mock('../../src/components/custom/founder-orb.css', () => ({}));
vi.mock('../../src/components/custom/home.css', () => ({}));
vi.mock('../../src/components/custom/build-log.css', () => ({}));
vi.mock('../../src/components/custom/orb-launcher.css', () => ({}));

const root = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(root, file), 'utf-8');

/** Width and height of a .webp file (VP8, VP8L or VP8X), read from its header. */
function webpSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(file);
  const format = bytes.toString('ascii', 12, 16);
  if (format === 'VP8 ')
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  if (format === 'VP8L') {
    const bits = bytes.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
}

describe('the list', () => {
  it('holds real YouTube ids, each once, checked on a date', () => {
    expect(PROOF_VIDEOS.length).toBeGreaterThan(0);
    const ids = PROOF_VIDEOS.map((video) => video.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const video of PROOF_VIDEOS) {
      expect(video.id, video.title).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(video.checkedOn, video.title).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('keeps each video’s own title, without tags, counts or praise', () => {
    const copy = JSON.stringify(PROOF_VIDEOS);
    expect(copy).not.toMatch(/#shorts?\b/i);
    expect(copy).not.toMatch(/\d[\d.,]*\s*k?\s+(views?|subscribers?|likes?|followers?)\b/i);
    expect(copy).not.toMatch(/\bbots?\b/i);
    expect(copy).not.toMatch(
      /amazing|incredible|revolutionar|game[- ]chang|must[- ]watch|viral|testimonial/i,
    );
  });

  it('keeps every cover on this site, at the size the page declares', () => {
    for (const video of PROOF_VIDEOS) {
      expect(video.poster.src, video.title).toMatch(/^\/assets\/watch\/[a-z0-9-]+\.webp$/);
      const file = path.join(root, 'public', video.poster.src);
      expect(existsSync(file), video.poster.src).toBe(true);
      expect(webpSize(file), video.poster.src).toEqual({
        width: video.poster.width,
        height: video.poster.height,
      });
      // A film is 16:9 and a short 9:16, the ratios the player box is laid out with.
      const ratio = video.poster.width / video.poster.height;
      expect(ratio, video.title).toBeCloseTo(video.kind === 'short' ? 9 / 16 : 16 / 9, 2);
      expect(video.poster.alt.length, video.title).toBeGreaterThan(20);
    }
  });

  it('links each video on YouTube and plays it from the privacy-enhanced player', () => {
    for (const video of PROOF_VIDEOS) {
      expect(watchUrl(video)).toBe(
        video.kind === 'short'
          ? `https://www.youtube.com/shorts/${video.id}`
          : `https://www.youtube.com/watch?v=${video.id}`,
      );
      const player = new URL(playerUrl(video));
      expect(player.origin).toBe('https://www.youtube-nocookie.com');
      expect(player.pathname).toBe(`/embed/${video.id}`);
    }
    // The CSP allows exactly the host the player is served from.
    expect(FRAME_SOURCES).toEqual([PLAYER_ORIGIN]);
    expect(WATCH_CHANNEL.url).toBe(CHANNELS.find((channel) => channel.id === 'youtube')?.url);
  });
});

describe('the section', () => {
  const html = renderToStaticMarkup(WatchItWork({}));

  it('shows every film with its title, its cover and a link that works without the player', () => {
    for (const video of PROOF_VIDEOS) {
      expect(html).toContain(video.title.replace(/&/g, '&amp;'));
      expect(html).toContain(`href="${watchUrl(video).replace(/&/g, '&amp;')}"`);
      expect(html).toContain(encodeURIComponent(video.poster.src));
    }
    expect(html).toContain('id="watch"');
    expect(html).toContain('Watch it work');
  });

  it('requests nothing from YouTube before a press: no frame, no script, no remote image', () => {
    expect(html).not.toMatch(/<iframe/i);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/src="https?:\/\//i);
    expect(html).not.toMatch(/ytimg|youtube-nocookie/i);
    expect(html).not.toMatch(/autoplay/i);
    // The only YouTube addresses are links the visitor chooses to follow.
    for (const match of html.matchAll(/youtube\.com[^"]*/g))
      expect(html).toContain(`href="https://www.${match[0]}"`);
  });

  it('gives every cover a named play button and lazy loading', () => {
    const buttons = [...html.matchAll(/<button[^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
    expect(buttons).toHaveLength(PROOF_VIDEOS.length);
    for (const label of buttons) expect(label).toMatch(/^Play “.+”\. The video loads from YouTube/);
    expect((html.match(/loading="lazy"/g) ?? []).length).toBe(PROOF_VIDEOS.length);
  });

  it('is on the home page and on Zero to Proof', async () => {
    stubLiveApp();
    const mod = (await import('../../src/app/(setup)/page')) as Parameters<
      typeof renderPageModule
    >[0];
    const home = await renderPageModule(mod);
    expect(home).toContain('id="watch"');
    expect(home).not.toMatch(/<iframe/i);
    expect(read('src/app/(custom)/zero-to-proof/page.tsx')).toContain('<WatchItWork />');
  }, 30_000);

  it('tells visitors what the player loads, in the privacy notice', () => {
    const privacy = read('src/app/(custom)/privacy/page.tsx');
    expect(privacy).toMatch(/privacy-enhanced player/);
    expect(privacy).toMatch(/until you press play/);
  });
});

describe('the player', () => {
  let container: HTMLDivElement | null = null;
  afterEach(() => {
    container?.remove();
    container = null;
  });

  it('swaps the cover for the player only on a press, in the same box', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const video = PROOF_VIDEOS[0];
    if (!video) throw new Error('no video');
    container = document.createElement('div');
    document.body.append(container);
    const rootNode = createRoot(container);
    await act(async () => {
      rootNode.render(<WatchPlayer video={video} sizes="100vw" />);
    });
    const box = container.querySelector('.watch-player');
    expect(box?.getAttribute('data-playing')).toBe('false');
    expect(container.querySelector('iframe')).toBeNull();
    const button = container.querySelector('button');
    expect(button).not.toBeNull();
    await act(async () => {
      button?.click();
    });
    const frame = container.querySelector('iframe');
    expect(frame?.getAttribute('src')).toBe(playerUrl(video));
    expect(frame?.getAttribute('title')).toContain(video.title);
    // Same box, so nothing on the page moves; the cover and its button are gone.
    expect(container.querySelector('.watch-player')).toBe(box);
    expect(box?.getAttribute('data-playing')).toBe('true');
    expect(container.querySelector('button')).toBeNull();
    await act(async () => {
      rootNode.unmount();
    });
  });

  it('keeps each box at its video’s ratio from the first paint', () => {
    const css = read('src/app/custom-style.css');
    expect(css).toMatch(/\.watch-player \{[^}]*aspect-ratio: 16 \/ 9;/);
    expect(css).toMatch(/\.watch-player\[data-kind="short"\] \{[^}]*aspect-ratio: 9 \/ 16;/);
  });
});
