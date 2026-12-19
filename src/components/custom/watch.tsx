// @polsia:user-owned — "Watch it work": real films from the Zero to Proof channel, on the home
// page and on /zero-to-proof. Server component; the only client part is each film's play button
// (watch-player.tsx). Every film comes from PROOF_VIDEOS (src/lib/business/videos.ts): a real
// video, its own title and cover, and a link to it on YouTube that works without the player.
// Styles: the "Watch it work" block in src/app/custom-style.css.
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Eyebrow } from '@/components/custom/ecosystem';
import { WatchPlayer } from '@/components/custom/watch-player';
import { PROOF_VIDEOS, type ProofVideo, WATCH_CHANNEL, watchUrl } from '@/lib/business/videos';
import { cn } from '@/lib/utils';

const LINK =
  'inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline';

function Film({ video, sizes }: { video: ProofVideo; sizes: string }) {
  return (
    <li className="watch-film" data-kind={video.kind}>
      <WatchPlayer video={video} sizes={sizes} />
      <div className="watch-film-copy">
        <h3 className="text-[1.0625rem] leading-snug font-semibold tracking-tight text-pretty">
          {video.title}
        </h3>
        <p className="mt-1.5 type-meta text-pretty text-muted-foreground">{video.shows}</p>
        <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className={LINK}>
          Watch on YouTube <ArrowUpRight aria-hidden="true" className="size-4" />
          <span className="sr-only">: {video.title} (opens in a new tab)</span>
        </a>
      </div>
    </li>
  );
}

/** The section, anchored at #watch. `band` gives it the banded background between plain sections. */
export function WatchItWork({ className, band = false }: { className?: string; band?: boolean }) {
  const films = PROOF_VIDEOS.filter((video) => video.kind === 'film');
  const shorts = PROOF_VIDEOS.filter((video) => video.kind === 'short');
  if (PROOF_VIDEOS.length === 0) return null;
  return (
    <section
      id="watch"
      aria-labelledby="watch-title"
      className={cn(
        'scroll-mt-20 px-5 py-9 sm:px-8 sm:py-24',
        band && 'border-y border-border bg-band',
        className,
      )}
    >
      <div className="mx-auto max-w-screen-xl">
        <div className="grid gap-4 sm:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
          <div>
            <Eyebrow>Watch it work</Eyebrow>
            <h2 id="watch-title" className="mt-3 font-display type-heading text-balance sm:mt-4">
              Real runs on camera, failures included.
            </h2>
          </div>
          <p className="type-lead text-pretty text-muted-foreground max-sm:text-[1.0625rem]">
            Films from {WATCH_CHANNEL.name}, the channel where Renor is built in public. They show
            what was asked for, what came back, and what broke.
          </p>
        </div>

        {/* One film leads; the shorts sit beside it on a wide screen and under it on a phone. */}
        <div className="watch-grid mt-6 sm:mt-12">
          {films.length > 0 ? (
            <ul className="watch-films" aria-label="Films">
              {films.map((video) => (
                <Film
                  key={video.id}
                  video={video}
                  sizes="(min-width: 1024px) 44rem, (min-width: 640px) 52vw, 92vw"
                />
              ))}
            </ul>
          ) : null}
          {shorts.length > 0 ? (
            <ul className="watch-shorts" aria-label="Shorts">
              {shorts.map((video) => (
                <Film key={video.id} video={video} sizes="(min-width: 640px) 10rem, 45vw" />
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-border pt-4 sm:mt-8">
          <p className="flex items-start gap-2 type-meta text-pretty text-muted-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Nothing loads from YouTube until you press play, and then from its privacy-enhanced
              player.
            </span>
          </p>
          {WATCH_CHANNEL.url ? (
            <a href={WATCH_CHANNEL.url} target="_blank" rel="noopener noreferrer" className={LINK}>
              The {WATCH_CHANNEL.name} channel{' '}
              <ArrowUpRight aria-hidden="true" className="size-4" />
              <span className="sr-only"> on YouTube (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
