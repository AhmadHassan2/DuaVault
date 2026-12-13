"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Heart, Type } from "lucide-react";
import type { SavedItem } from "@/core/types";
import { toggleFavorite } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { ArabicText } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";

const key = "duavault-reading";
const sizes = ["1.5rem", "1.875rem", "2.25rem"];
const defaults = "1:show";
let fallback = defaults;

function readPreferences() {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function subscribe(listener: () => void) {
  window.addEventListener(key, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(key, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useReading() {
  const value = useSyncExternalStore(subscribe, readPreferences, () => defaults);
  const [index, translation] = value.split(":");
  return {
    size: sizes[Number(index)] ? Number(index) : 1,
    english: translation !== "hide",
    update(size: number, english: boolean) {
      fallback = size + (english ? ":show" : ":hide");
      try {
        localStorage.setItem(key, fallback);
      } catch {
        // Retain the preference for the current session.
      }
      window.dispatchEvent(new Event(key));
    },
  };
}

export function ReadingSettings() {
  const { size, english, update } = useReading();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Reading preferences">
          <span className="font-display text-[23px] tracking-tight">Aa</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" aria-describedby={undefined}>
        <SheetTitle>Reading preferences</SheetTitle>
        <p className="mt-3 flex items-center gap-2 text-base"><Type className="size-4 text-primary" /> Arabic text size</p>
        <div className="flex gap-2" role="group" aria-label="Arabic text size">
          {["Small", "Medium", "Large"].map((label, i) => (
            <Button key={label} variant={i === size ? "default" : "outline"} aria-pressed={size === i}
              className="flex-1" onClick={() => update(i, english)}>{label}</Button>
          ))}
        </div>
        <div className="mt-2 flex items-center border-t pt-2">
          <label className="flex min-h-12 flex-1 items-center text-base" htmlFor="reader-english">Show English with Arabic</label>
          <Switch id="reader-english" checked={english} onCheckedChange={(checked) => update(size, checked)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Favorite({ item }: { item: SavedItem }) {
  return (
    <Button size="icon" variant="ghost" aria-label={item.isFavorite ? "Favorited" : "Favorite"}
      aria-pressed={item.isFavorite} onClick={() => toggleFavorite(item)}>
      <Heart className={cn("size-[21px]", item.isFavorite && "fill-current")} />
    </Button>
  );
}

export function ReadingText({ item, preview = false }: { item: SavedItem; preview?: boolean }) {
  const { size, english } = useReading();
  return (
    <div className={preview ? "space-y-3" : "space-y-4"}>
      {item.arabicText && (
        <div style={{ fontSize: sizes[size] }}>
          <ArabicText className={cn("text-center text-[1em] whitespace-pre-wrap text-ink sm:text-[1.08em]", preview && "line-clamp-3 [@media(max-height:740px)]:line-clamp-2")}>
            {item.arabicText}
          </ArabicText>
        </div>
      )}
      {item.transliteration && !preview && <p className="text-center leading-loose italic">{item.transliteration}</p>}
      {item.englishText && (english || !item.arabicText) && (
        <>
          {item.arabicText && <div aria-hidden="true" className="mx-auto flex w-24 items-center gap-2 text-primary">
            <span className="h-px flex-1 bg-current opacity-40" />
            <span className="size-1.5 rotate-45 border border-current" />
            <span className="h-px flex-1 bg-current opacity-40" />
          </div>}
          <p lang="en" dir="ltr" className={cn("mx-auto max-w-prose whitespace-pre-wrap text-foreground/85",
            item.arabicText ? "font-display text-xl leading-relaxed sm:text-[1.375rem]" : "font-display text-2xl leading-relaxed",
            item.englishText.length < 240 && "text-center",
            preview && "line-clamp-3 text-center")}>{item.englishText}</p>
        </>
      )}
    </div>
  );
}

export function TurningPage({ id, children, turn }: {
  id: string;
  children: React.ReactNode;
  turn?: (direction: number) => void;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [direction, setDirection] = useState(1);
  return (
    <div className="touch-pan-y touch-pinch-zoom overflow-clip"
      onTouchStart={(event) => {
        const touch = event.touches[0];
        start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={(event) => {
        const origin = start.current;
        start.current = null;
        if (!turn || !origin || event.touches.length) return;
        const touch = event.changedTouches[0];
        const dx = origin.x - touch.clientX;
        if (Math.abs(dx) > 54 && Math.abs(dx) > 2 * Math.abs(origin.y - touch.clientY)) {
          setDirection(Math.sign(dx));
          turn(Math.sign(dx));
        }
      }}>
      <motion.div key={id} initial={{ opacity: 0.5, x: direction * 18 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}>
        {children}
      </motion.div>
    </div>
  );
}
