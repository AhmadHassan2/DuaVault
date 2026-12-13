"use client";

import { useEffect, useRef, useState } from "react";
import { Sprig } from "@/components/shell/landscape";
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
    <div className="horse-frame relative mx-auto w-full max-w-[min(30rem,50svh)] lg:col-start-2 lg:row-start-1 lg:max-w-[36rem] lg:justify-self-end">
      <svg viewBox="0 0 560 484" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 w-full text-gold">
        <defs>
          <clipPath id="horse-arch" clipPathUnits="objectBoundingBox">
            <path d="M.037 1V.46C.037 .17 .38 .16 .5 .042C.62 .16 .963 .17 .963 .46V1Z" />
          </clipPath>
        </defs>
        <g stroke="currentColor">
          <path d="M11 475V221C11 72 210 70 280 8C350 70 549 72 549 221V475" />
          <path d="M5 475V221C5 68 210 62 280 2C350 62 555 68 555 221V475" opacity=".55" />
        </g>
      </svg>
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
        className="horse-film aspect-[560/484] w-full object-cover object-[30%_center]"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setUnavailable(true)}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[2%] z-10 text-gold max-sm:translate-x-[4%]">
        <Sprig className="absolute -left-[4%] bottom-0 w-[17%] -rotate-12" />
        <Sprig className="absolute -left-[7%] bottom-0 w-[12%] -rotate-45" />
      </div>
      {!unavailable && (
        <button
          type="button"
          className="absolute right-6 bottom-1 grid size-11 place-items-center rounded-full border bg-card text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring sm:right-10"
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
