// @polsia:user-owned — the films in "Watch it work": real videos on the Zero to Proof YouTube
// channel, listed by their YouTube id. Nothing here is a mock-up, a stock clip or a staged demo.
//
// Rules (tests/unit/videos.test.tsx holds the file to them):
//   - a video is listed only after it was opened on the channel and its id, title and channel were
//     confirmed (YouTube's own oEmbed record, 19 December 2026: every id below answered with the
//     title given here and the channel "ZERO TO PROOF", youtube.com/@zero2proof);
//   - the title is the video's own, word for word, without its "#shorts" tag;
//   - `shows` says only what the video's own cover frame shows. No view counts, no praise;
//   - the poster is the video's own cover, kept on this site (public/assets/watch/), so nothing is
//     requested from YouTube until the visitor presses play;
//   - the player is YouTube's privacy-enhanced one (youtube-nocookie.com), loaded on that press.
//
// To add a film: confirm it on the channel, save its cover as a .webp beside the others, and add
// an entry. To remove one, delete its entry; a video taken down on YouTube must come out the same
// day (the daily link check opens every `watchUrl`).
import { CHANNELS } from '@/lib/business/ecosystem';

export type ProofVideoKind = 'film' | 'short';

export interface ProofVideo {
  /** The YouTube video id (11 characters). */
  id: string;
  /** `film` is 16:9; `short` is 9:16. */
  kind: ProofVideoKind;
  /** The video's own title, without its "#shorts" tag. */
  title: string;
  /** What it shows, from its own cover frame. */
  shows: string;
  /** "1:40", when the channel lists it. */
  length?: string;
  poster: { src: string; width: number; height: number; alt: string };
  /** When the id, title and channel were last confirmed (ISO date). */
  checkedOn: string;
}

/** The channel every film is on. */
export const WATCH_CHANNEL = {
  name: 'Zero to Proof',
  url: CHANNELS.find((channel) => channel.id === 'youtube')?.url ?? null,
} as const;

/** Where the privacy-enhanced player is served from. The CSP allows frames from this host only. */
export const PLAYER_ORIGIN = 'https://www.youtube-nocookie.com';

const CHECKED = '2026-12-19';

export const PROOF_VIDEOS: readonly ProofVideo[] = [
  {
    id: '43ggPtZ_oWQ',
    kind: 'film',
    title: 'Building in Public with AI Tools: How I Test Every Idea',
    shows:
      'The method behind the channel, in under two minutes: real products, real tests, and receipts over hype.',
    length: '1:40',
    poster: {
      src: '/assets/watch/how-i-test-every-idea.webp',
      width: 960,
      height: 540,
      alt: 'The film’s cover: the words “Proof > Hype”, with Hype struck through, beside a receipt with four ticked lines.',
    },
    checkedOn: CHECKED,
  },
  {
    id: '5EfWuQ8P8YM',
    kind: 'short',
    title: 'I asked my AI app builder for a Kanban board. One card broke it',
    shows: 'A failure, kept in: adding one card to the board that was built threw an error.',
    poster: {
      src: '/assets/watch/kanban-one-card.webp',
      width: 540,
      height: 960,
      alt: 'The short’s cover: “Add one card”, an Error stamp over the board’s form, what the app said, and the line “It threw an error.”',
    },
    checkedOn: CHECKED,
  },
  {
    id: 'KSH74leU0ls',
    kind: 'short',
    title: 'I asked my AI app builder for a dentist website. The menu failed',
    shows:
      'A failure, kept in: on a phone, the menu of the site that was built opened with no links.',
    poster: {
      src: '/assets/watch/dentist-menu.webp',
      width: 540,
      height: 960,
      alt: 'The short’s cover: a dentist website in a phone view beside its opened menu, stamped “No links”, and the line “The menu shows no links.”',
    },
    checkedOn: CHECKED,
  },
];

/** The video's page on YouTube: the link that works without the player. */
export function watchUrl(video: Pick<ProofVideo, 'id' | 'kind'>): string {
  return video.kind === 'short'
    ? `https://www.youtube.com/shorts/${video.id}`
    : `https://www.youtube.com/watch?v=${video.id}`;
}

/**
 * The privacy-enhanced player's address. `autoplay=1` is set because this address is only ever
 * loaded by the visitor pressing play: nothing plays, and nothing is requested, before that.
 */
export function playerUrl(video: Pick<ProofVideo, 'id'>): string {
  return `${PLAYER_ORIGIN}/embed/${video.id}?autoplay=1&rel=0&playsinline=1`;
}
