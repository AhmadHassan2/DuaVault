"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type { ContentType, SavedItem } from "@/core/types";
import { TAXONOMY, getTypeDefinition } from "@/core/taxonomy";
import { topicLabel } from "@/core/classify/topics";
import { searchItems } from "@/core/search/search";
import { useItems, useProgress } from "@/lib/data/hooks";
import { EmptyState, PageHeader } from "@/components/common";
import { ItemCard, ItemCardSkeleton } from "@/components/items/item-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type Filter = "all" | "favorites" | "memorized" | "unrevisited";
type Sort = "saved" | "practiced" | "title";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "Everything" },
  { id: "favorites", label: "Favorites" },
  { id: "memorized", label: "Memorized" },
  { id: "unrevisited", label: "Never revisited" },
];

export function LibraryView({ type }: { type?: ContentType }) {
  const items = useItems();
  const progress = useProgress();
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState<Filter>(() => {
    const f = new URLSearchParams(window.location.search).get("filter");
    return FILTERS.some((x) => x.id === f) ? (f as Filter) : "all";
  });
  const [sort, setSort] = useState<Sort>("saved");
  const [tag, setTag] = useState<string>("any");
  const [subcategory, setSubcategory] = useState<string>("any");

  const progressById = useMemo(() => new Map((progress.data ?? []).map((p) => [p.itemId, p.state])), [progress.data]);
  const all = items.data ?? [];
  const scoped = type ? all.filter((i) => i.contentType === type) : all;
  const allTags = [...new Set(scoped.flatMap((i) => i.tags))].sort();

  const visible = useMemo(() => {
    let list: SavedItem[] = scoped;
    if (filter === "favorites") list = list.filter((i) => i.isFavorite);
    if (filter === "memorized") list = list.filter((i) => progressById.get(i.id) === "memorized");
    if (filter === "unrevisited") list = list.filter((i) => !i.lastReviewedAt);
    if (tag !== "any") list = list.filter((i) => i.tags.includes(tag));
    if (subcategory !== "any") list = list.filter((i) => i.subcategory === subcategory);
    if (query.trim()) {
      const hits = searchItems(list, query);
      return hits.map((h) => h.item);
    }
    const sorted = [...list];
    if (sort === "saved") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === "practiced") sorted.sort((a, b) => (b.lastReviewedAt ?? "").localeCompare(a.lastReviewedAt ?? ""));
    if (sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
    return sorted;
  }, [scoped, filter, tag, subcategory, query, sort, progressById]);

  const def = type ? getTypeDefinition(type) : null;
  const counts = new Map(TAXONOMY.map((t) => [t.type, all.filter((i) => i.contentType === t.type).length]));
  const anyFilter = filter !== "all" || tag !== "any" || subcategory !== "any" || query.trim();

  if (!type && !items.loading && !items.error && !all.length) {
    return (
      <div className="vault-page lg:max-w-5xl">
        <PageHeader title="Library" />
        <EmptyState
          landscape
          icon={BookOpen}
          title="Start your library"
          description="Keep verses, duas and other readings together. Import a screenshot or add text to begin."
          action={
            <Button size="lg" asChild>
              <Link href="/add?mode=library">Import to library <ArrowUpRight /></Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="vault-page lg:max-w-5xl">
      <PageHeader
        title={def ? def.label : "Library"}
        description={def ? def.description : undefined}
        actions={
          <Button asChild variant="outline">
            <Link href="/add?mode=library">Import to library <ArrowUpRight /></Link>
          </Button>
        }
      />

      <nav aria-label="Categories" className="-mx-4 mb-6 flex gap-5 overflow-x-auto border-b px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {[{ href: "/library", label: "All", count: all.length, active: !type }, ...TAXONOMY.map((t) => ({ href: `/library/${t.type}`, label: t.label, count: counts.get(t.type) ?? 0, active: type === t.type }))].map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            className={cn(
              "-mb-px min-h-11 border-b-2 py-2.5 text-sm whitespace-nowrap transition-colors",
              tab.active ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label} <span className="text-muted-foreground tabular-nums">{tab.count}</span>
          </Link>
        ))}
      </nav>

      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in Arabic or English…"
            className="h-12 rounded-full pl-11"
            dir="auto"
            aria-label="Search your library"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={cn(
                "rounded-full px-3 py-1 text-sm transition-colors",
                filter === f.id ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {f.label}
            </button>
          ))}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="size-4 text-muted-foreground" />
            {def && (
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger size="sm" className="w-40" aria-label="Subcategory">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">All subcategories</SelectItem>
                  {def.subcategories.map((s) => (
                    <SelectItem key={s.slug} value={s.slug}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {allTags.length > 0 && (
              <Select value={tag} onValueChange={setTag}>
                <SelectTrigger size="sm" className="w-36" aria-label="Topic">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any topic</SelectItem>
                  {allTags.map((t) => (
                    <SelectItem key={t} value={t}>
                      {topicLabel(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)} disabled={!!query.trim()}>
              <SelectTrigger size="sm" className="w-44" aria-label="Sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="saved">Recently saved</SelectItem>
                <SelectItem value="practiced">Recently practiced</SelectItem>
                <SelectItem value="title">Title A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {items.loading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ItemCardSkeleton key={i} />
          ))}
        </div>
      ) : items.error ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm">Couldn&apos;t load your library: {items.error.message}</p>
      ) : visible.length ? (
        <>
          <div className="flex justify-end gap-1" role="group" aria-label="Library layout">
            <Button variant={layout === "grid" ? "secondary" : "ghost"} size="icon" onClick={() => setLayout("grid")} aria-label="Grid view" aria-pressed={layout === "grid"}><LayoutGrid /></Button>
            <Button variant={layout === "list" ? "secondary" : "ghost"} size="icon" onClick={() => setLayout("list")} aria-label="List view" aria-pressed={layout === "list"}><List /></Button>
          </div>
          <div className={layout === "grid" ? "grid gap-5 sm:grid-cols-2" : "divide-y"} data-testid="library-grid">
            {visible.map((item) => layout === "grid" ? (
              <ItemCard key={item.id} item={item} memorization={progressById.get(item.id)} />
            ) : (
              <Link key={item.id} href={`/items/${item.id}`} className="block py-4 hover:text-primary">
                <span className="block truncate" dir="auto">{item.title}</span>
                <span className="block truncate text-sm text-muted-foreground">{item.englishText || getTypeDefinition(item.contentType).singular}</span>
              </Link>
            ))}
          </div>
        </>
      ) : anyFilter ? (
        <EmptyState
          icon={Search}
          title="Nothing matches"
          description="Try a different word, or clear the filters."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setFilter("all");
                setTag("any");
                setSubcategory("any");
              }}
            >
              <X /> Clear filters
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={BookOpen}
          title={def ? `No ${def.label.toLowerCase()} yet` : "Nothing saved yet"}
          description="Saved screenshots are sorted into categories here. You can change the category at any time."
          action={
            <Button asChild>
              <Link href="/add">Save a screenshot</Link>
            </Button>
          }
        />
      )}
    </div>
  );
}
