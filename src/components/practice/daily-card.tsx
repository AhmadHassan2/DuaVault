"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Plus, RefreshCw, Sunrise } from "lucide-react";
import type { MemorizationProgress, SavedItem } from "@/core/types";
import { pickDailyItem } from "@/core/schedule/daily";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common";
import { Favorite, ReadingText } from "@/components/items/reader";
import { VerificationBadge } from "@/components/items/verification-badge";
import { addToMemorization, markPracticed } from "@/lib/actions";
import { cn } from "@/lib/utils";

export function DailyCard({
  items,
  progress,
  className,
}: {
  items: SavedItem[];
  progress: MemorizationProgress[];
  className?: string;
}) {
  const [skip, setSkip] = useState(0);
  // Pick once per mount/skip so marking practiced doesn't swap the card away mid-read.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pickedId = useMemo(() => pickDailyItem(items, new Date(), skip)?.id ?? null, [skip, items.length]);
  const item = items.find((i) => i.id === pickedId) ?? null;

  if (!item) {
    return (
      <EmptyState
        landscape
        icon={Sunrise}
        title="Your daily reading"
        description="Start with one dua you love. Read it here each day or practice from memory at your own pace."
        action={
          <Button asChild variant="page">
            <Link href="/add">Add dua <Plus /></Link>
          </Button>
        }
        className={className}
      />
    );
  }

  const inMemorization = progress.some((p) => p.itemId === item.id);
  const practicedToday = item.practiceCount > 0 && item.lastReviewedAt && new Date(item.lastReviewedAt).toDateString() === new Date().toDateString();

  return (
    <section aria-label="Today's dua" className={cn("paper-card min-w-0 p-5 text-center sm:p-9", className)} data-testid="daily-card">
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="text-sm text-primary">Today’s reading</p>
          <Link href={`/items/${item.id}`} className="mt-2 mb-6 block hover:text-primary">
            <h2 dir="auto" className="text-[1.75rem]">{item.title} <ArrowUpRight className="inline size-4" /></h2>
          </Link>
          <ReadingText item={item} />
          {item.verification.referenceLabel && (
            <p className="mt-3 text-sm text-muted-foreground">
              {item.verification.referenceLabel} <VerificationBadge status={item.verification.status} compact />
            </p>
          )}
          <Button variant="page" onClick={() => markPracticed(item)} disabled={!!practicedToday} className="mt-7">
            {practicedToday ? "Read today" : "Mark as read"} <Check />
          </Button>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Favorite item={item} />
            <Button variant="ghost" onClick={() => addToMemorization(item.id)} disabled={inMemorization}>
              {inMemorization ? "In memorization" : "Memorize"}
            </Button>
            {items.length > 1 && (
              <Button variant="ghost" size="icon" aria-label="Show another" onClick={() => setSkip((s) => s + 1)}>
                <RefreshCw />
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
