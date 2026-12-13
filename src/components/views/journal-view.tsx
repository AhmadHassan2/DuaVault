"use client";

import Link from "next/link";
import { ArrowUpRight, Bell, Lock, NotebookPen, Plus } from "lucide-react";
import { topicLabel } from "@/core/classify/topics";
import { useJournal } from "@/lib/data/hooks";
import { relativeTime } from "@/lib/format";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";

export function JournalView() {
  const journal = useJournal();
  return (
    <div className="vault-page lg:max-w-5xl">
      <PageHeader
        title="Journal"
        actions={journal.data?.length ? (
          <Button asChild>
            <Link href="/journal/new">
              <Plus /> New entry
            </Link>
          </Button>
        ) : null}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <section className="min-w-0">
          {journal.loading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="paper-card h-24 animate-pulse" />
              ))}
            </div>
          ) : journal.data?.length ? (
            <ul className="divide-y">
              {journal.data.map((e) => (
                <li key={e.id}>
                  <Link href={`/journal/${e.id}`} className="block py-5 hover:text-primary">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="truncate text-2xl font-medium">{e.title || "Untitled reflection"}</h2>
                      <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(e.updatedAt)}</span>
                    </div>
                    {e.body && <p className="mt-1.5 line-clamp-2 font-display text-lg text-muted-foreground italic">{e.body}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      {e.topic && <span className="text-primary">{topicLabel(e.topic)}</span>}
                      {e.reminderEnabled && e.reminderTime && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Bell className="size-3" /> {e.reminderTime}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={NotebookPen}
              title="What’s on your mind?"
              description="Write the duas you make in your own words, or notes on something you read."
              action={
                <Button asChild variant="page">
                  <Link href="/journal/new">Write your first entry <Plus /></Link>
                </Button>
              }
            />
          )}
        </section>
        <aside className="paper-card p-6">
          <h2 className="mb-2 text-2xl">Writing prompts</h2>
          {["Blessings I am grateful to Allah for", "Dua for my family", "What I am asking Allah for"].map((prompt) => (
            <Link key={prompt} href={`/journal/new?prompt=${encodeURIComponent(prompt)}`}
              className="flex items-center justify-between gap-3 border-b py-4 hover:text-primary">
              {prompt} <ArrowUpRight className="size-4 shrink-0 text-primary" />
            </Link>
          ))}
          <p className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" /> Private entries stay separate from your library.
          </p>
        </aside>
      </div>
    </div>
  );
}
