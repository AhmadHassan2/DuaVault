"use client";

import Link from "next/link";
import { ArrowUpRight, History } from "lucide-react";
import { progressSummary, reviewQueue } from "@/core/schedule/srs";
import { neverRevisited } from "@/core/schedule/daily";
import { useItems, usePractice, useProgress } from "@/lib/data/hooks";
import { relativeTime } from "@/lib/format";
import { PageHeader, SectionHeading } from "@/components/common";
import { DailyCard } from "@/components/practice/daily-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function PracticeView() {
  const items = useItems();
  const progress = useProgress();
  const practice = usePractice();
  const all = items.data ?? [];
  const prog = progress.data ?? [];
  const summary = progressSummary(prog);
  const due = reviewQueue(prog);
  const byId = new Map(all.map((i) => [i.id, i]));
  const recent = (practice.data ?? []).filter((p) => p.kind !== "viewed").slice(0, 8);
  const unread = neverRevisited(all);

  const next = due[0] ?? [...prog].sort((a, b) => a.dueAt.localeCompare(b.dueAt))[0];
  const first = next && byId.get(next.itemId);

  const showHistory = !!(first || unread.length || recent.length);

  return (
    <div className="vault-page lg:max-w-5xl">
      <PageHeader title="Practice" />
      <div className={showHistory ? "grid items-start gap-8 lg:grid-cols-[1fr_21rem] lg:gap-12" : "mx-auto max-w-2xl"}>
        {items.loading || progress.loading ? (
          <div className="h-60 animate-pulse rounded-xl bg-muted" />
        ) : (
          <DailyCard items={all} progress={prog} />
        )}
        {showHistory && (
          <aside className="min-w-0 space-y-8">
            {first && (
              <section className="rounded-2xl bg-secondary p-5">
                <p className="text-sm text-primary">
                  {due.length ? `${due.length} ready to review` : `Next review ${relativeTime(next.dueAt)}`}
                </p>
                <h2 dir="auto" className="mt-2 text-3xl">{first.title}</h2>
                <Progress className="mt-6" value={(summary.memorized / summary.total) * 100} aria-label="Memorized share" />
                <p className="mt-2 text-sm text-muted-foreground">
                  {summary.learning} learning · {summary.familiar} familiar · {summary.memorized} memorized
                </p>
                <Button variant="page" className="mt-6" asChild>
                  <Link href="/practice/memorize">
                    {due.length ? "Start practice" : "Open flashcards"} <ArrowUpRight />
                  </Link>
                </Button>
              </section>
            )}
            {unread.length > 0 && (
              <section>
                <SectionHeading title="Unread" />
                <div className="divide-y border-y">
                  {unread.slice(0, 8).map((i) => (
                    <Link key={i.id} href={`/items/${i.id}`} className="block py-3 hover:text-primary">
                      {i.title}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {recent.length > 0 && (
              <section>
                <SectionHeading title="Recent practice" />
                <ul className="divide-y border-y">
                  {recent.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
                      <History className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">
                        {p.kind === "memorization_review" ? `Reviewed — ${p.rating}` : "Practiced"} · {byId.get(p.itemId)?.title ?? "Deleted item"}
                      </span>
                      <span className="text-xs text-muted-foreground">{relativeTime(p.at)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
