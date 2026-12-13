"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function HorseFilm({ src, poster }: { src: string; poster: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const syncPlayback = () => {
      if (!visible || document.hidden || reducedMotion.matches || manuallyPaused.current) {
        player.pause();
      } else {
        void player.play().catch(() => undefined);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 });
    observer.observe(player);
    reducedMotion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      player.pause();
    };
  }, []);

  return (
    <div className="relative -mx-5 sm:mx-auto sm:w-full sm:max-w-2xl lg:col-start-2 lg:row-start-1 lg:-ml-10 lg:w-[calc(100%+5rem)] lg:max-w-none">
      <video
        ref={video}
        src={src}
        poster={poster}
        width={1280}
        height={720}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="A man riding a galloping horse through a green valley at dawn"
        className="horse-film aspect-[3/2] w-full object-cover object-[38%_center] sm:aspect-video"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setUnavailable(true)}
      />
      {!unavailable && (
        <button
          type="button"
          className="absolute right-5 bottom-2 grid size-11 place-items-center rounded-xl bg-card text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring sm:right-10"
          aria-label={playing ? "Pause horse animation" : "Play horse animation"}
          onClick={() => {
            const player = video.current;
            if (!player) return;
            if (player.paused) {
              manuallyPaused.current = false;
              void player.play().catch(() => setUnavailable(true));
            } else {
              manuallyPaused.current = true;
              player.pause();
            }
          }}
        >
          {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
        </button>
      )}
    </div>
  );
}
