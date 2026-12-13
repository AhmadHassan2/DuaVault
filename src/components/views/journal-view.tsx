"use client";

import Link from "next/link";
import { Bell, Lock, NotebookPen, Plus } from "lucide-react";
import { topicLabel } from "@/core/classify/topics";
import { useJournal } from "@/lib/data/hooks";
import { relativeTime } from "@/lib/format";
import { EmptyState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";

export function JournalView() {
  const journal = useJournal();
  return (
    <div className="vault-page">
      <PageHeader
        title="Journal"
        actions={journal.data?.length ? (
          <Button asChild variant="link">
            <Link href="/journal/new">
              <Plus /> New entry
            </Link>
          </Button>
        ) : null}
      />
      <p className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="size-3.5" /> Private entries stay separate from your library.
      </p>
      <details className="mb-4">
        <summary className="cursor-pointer py-3 text-sm text-primary">Writing prompts</summary>
        {["Blessings I am grateful to Allah for", "Dua for my family", "What I am asking Allah for"].map((prompt) => (
          <Link key={prompt} href={`/journal/new?prompt=${encodeURIComponent(prompt)}`} className="block py-3 text-sm hover:text-primary">
            {prompt}
          </Link>
        ))}
      </details>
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
                {e.body && <p className="mt-1.5 line-clamp-2 font-display text-[1.02rem] text-muted-foreground italic">{e.body}</p>}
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
          title="No entries yet"
          description="Write the duas you make in your own words, or notes on something you read."
          action={
            <Button asChild variant="page">
              <Link href="/journal/new">Write your first entry <Plus /></Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
