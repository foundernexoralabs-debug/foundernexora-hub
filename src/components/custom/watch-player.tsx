'use client';
// @polsia:user-owned — one film in "Watch it work": its own cover, kept on this site, under a
// play button. Pressing play swaps the cover for YouTube's privacy-enhanced player
// (youtube-nocookie.com) in the same box, so nothing is requested from YouTube before that press,
// nothing plays on its own, and nothing on the page moves (the box keeps the video's aspect
// ratio). Without JavaScript the cover still shows, and the "Watch on YouTube" link beside each
// film (watch.tsx) is the way in.
import { Play } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { type ProofVideo, playerUrl } from '@/lib/business/videos';
import { cn } from '@/lib/utils';

export function WatchPlayer({
  video,
  sizes,
  className,
}: {
  video: ProofVideo;
  /** The cover's rendered width, for the responsive image. */
  sizes: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // Keyboard and screen-reader focus follows the press into the player.
  useEffect(() => {
    if (playing) frameRef.current?.focus();
  }, [playing]);

  return (
    <div
      className={cn('watch-player', className)}
      data-kind={video.kind}
      data-playing={playing ? 'true' : 'false'}
    >
      {playing ? (
        <iframe
          ref={frameRef}
          src={playerUrl(video)}
          title={`${video.title} (YouTube player)`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <>
          <Image
            src={video.poster.src}
            alt={video.poster.alt}
            width={video.poster.width}
            height={video.poster.height}
            sizes={sizes}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="watch-play"
            aria-label={`Play “${video.title}”. The video loads from YouTube when you press play.`}
          >
            <span aria-hidden="true" className="watch-play-disc">
              <Play className="size-5 translate-x-px fill-current" strokeWidth={0} />
            </span>
            {video.length ? (
              <span aria-hidden="true" className="watch-length type-mono">
                {video.length}
              </span>
            ) : null}
          </button>
        </>
      )}
    </div>
  );
}
