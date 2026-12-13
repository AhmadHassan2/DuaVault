"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Bell, ChevronRight, Ellipsis, Folder, Library, NotebookPen, Plus, RefreshCw, Search, Settings } from "lucide-react";
import type { SavedItem } from "@/core/types";
import { dateKey, pickDailyItem } from "@/core/schedule/daily";
import { nextReminder } from "@/core/schedule/reminders";
import { getTypeDefinition, subcategoryLabel } from "@/core/taxonomy";
import { useItems } from "@/lib/data/hooks";
import { addToMemorization, markPracticed } from "@/lib/actions";
import { ArabicText } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Favorite, ReadingSettings, ReadingText, TurningPage } from "@/components/items/reader";
import { CollectionPicker } from "@/components/items/collection-picker";
import { cn } from "@/lib/utils";

const categories = getTypeDefinition("dua").subcategories;
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

function FeaturedDua({ items, now }: { items: SavedItem[]; now: Date }) {
  const [selected, setSelected] = useState(() => pickDailyItem(items, now)?.id);
  const [open, setOpen] = useState(false);
  const current = Math.max(0, items.findIndex((item) => item.id === selected));
  const item = items[current];
  function turn(direction: number) {
    setSelected(items[(current + direction + items.length) % items.length].id);
  }

  return (
    <section aria-label="Featured dua" className="pt-4">
      <TurningPage id={item.id} turn={items.length > 1 ? turn : undefined}>
        <Link href={`/items/${item.id}`} aria-label={`Read ${item.title}`} className="block px-1 pb-1 focus-visible:outline-offset-[-2px]!">
          <h2 dir="auto" className="mb-2 text-center text-[1.625rem] leading-tight">{item.title}</h2>
          <ReadingText item={item} preview />
          <span className="mt-3 flex items-center justify-center gap-1 text-sm font-medium text-primary">
            Read in full <ArrowUpRight className="size-4" />
          </span>
        </Link>
      </TurningPage>
      <div className="reader-tools mx-auto mt-3 flex justify-center gap-3">
        <Favorite item={item} />
        <ReadingSettings />
        {items.length > 1 && (
          <Button variant="ghost" size="icon" aria-label="Another dua" onClick={() => turn(1)}>
            <RefreshCw className="size-5" />
          </Button>
        )}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="More options"><Ellipsis className="size-6" /></Button>
          </SheetTrigger>
          <SheetContent side="bottom" aria-describedby={undefined}>
            <SheetTitle className="pr-10 [overflow-wrap:anywhere]">{item.title}</SheetTitle>
            <Button variant="page" asChild><Link href={`/items/${item.id}`}>Open dua <ArrowUpRight /></Link></Button>
            <CollectionPicker itemId={item.id} />
            <Button variant="ghost" onClick={() => { void markPracticed(item); setOpen(false); }}>Mark as practiced</Button>
            <Button variant="ghost" onClick={() => { void addToMemorization(item.id); setOpen(false); }}>Memorize</Button>
          </SheetContent>
        </Sheet>
      </div>
    </section>
  );
}

function DuaIndex({ duas }: { duas: SavedItem[] }) {
  const [filter, setFilter] = useState(() => {
    try {
      return sessionStorage.getItem("duavault-filter") ?? "all";
    } catch {
      return "all";
    }
  });
  const filters = [
    { slug: "all", label: "All" },
    { slug: "favorites", label: "Favorites" },
    ...categories.filter(({ slug }) => duas.some((item) => item.subcategory === slug)),
  ];
  const active = filters.some(({ slug }) => slug === filter) ? filter : "all";
  const visible = duas.filter((dua) => active === "all" || (active === "favorites" ? dua.isFavorite : dua.subcategory === active));

  return (
    <section className="min-w-0 pt-4 lg:pt-0">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[1.625rem]">My duas</h2>
        <div className="flex gap-1 text-muted-foreground">
          <Button variant="ghost" size="icon" asChild><Link aria-label="Collections" href="/collections"><Folder className="size-5" /></Link></Button>
          <Button variant="ghost" size="icon" asChild><Link aria-label="Journal" href="/journal"><NotebookPen className="size-5" /></Link></Button>
          <Button variant="ghost" size="icon" asChild><Link aria-label="Library" href="/library"><Library className="size-5" /></Link></Button>
        </div>
      </div>
      {!!duas.length && <>
        <div role="group" aria-label="Filter by category" className="mt-2 flex gap-5 overflow-x-auto border-b [scrollbar-width:none]">
          {filters.map(({ slug, label }) => (
            <button type="button" key={slug} aria-pressed={active === slug}
              className={cn("relative shrink-0 px-1 text-[15px] outline-offset-[-3px]!", active === slug
                ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground")}
              onClick={() => {
                setFilter(slug);
                try {
                  sessionStorage.setItem("duavault-filter", slug);
                } catch {
                  // The filter still works when session storage is unavailable.
                }
              }}>
              {label}
              {active === slug && <motion.span layoutId="active-category" transition={{ duration: 0.18 }}
                className="absolute inset-x-1 bottom-0 h-0.5 bg-primary" />}
            </button>
          ))}
        </div>
        <ul aria-label="Saved duas" className="divide-y">
          {visible.map((dua) => (
            <li key={dua.id}>
              <Link className="group block py-5" href={`/items/${dua.id}`}>
                <div className="flex items-center gap-2">
                  <h3 dir="auto" className="min-w-0 flex-1 text-[1.375rem] leading-tight group-hover:text-primary">{dua.title}</h3>
                  {dua.reminderTime && <Bell aria-label="Reminder set" className="size-4 text-primary" />}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">{subcategoryLabel("dua", dua.subcategory)}</p>
                {dua.arabicText ? <ArabicText className="mt-1 line-clamp-1 whitespace-pre-wrap text-ink">{dua.arabicText}</ArabicText>
                  : <p dir="ltr" className="mt-2 line-clamp-2 leading-relaxed whitespace-pre-wrap">{dua.englishText}</p>}
              </Link>
            </li>
          ))}
        </ul>
        {!visible.length && <p className="py-6 text-muted-foreground">Tap the heart on a dua to add it here.</p>}
      </>}
    </section>
  );
}

export function VaultView() {
  const { data, loading, error, reload } = useItems();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const duas = data?.filter((item) => item.contentType === "dua") ?? [];
  const next = nextReminder(duas, now);
  return (
    <div className="vault-page lg:max-w-none">
      <header className="vault-header mb-4 flex items-center justify-between gap-2 lg:justify-end">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/find" aria-label="Search"><Search className="size-[21px]" /></Link>
        </Button>
        <div className="text-center lg:order-first lg:mr-auto">
          <h1 className="text-[1.875rem] font-extrabold tracking-[-0.045em] lg:sr-only" aria-label="My Vault">DuaVault</h1>
          <p className="mt-1 text-sm text-muted-foreground lg:mt-0 lg:text-base">{date.format(now)}</p>
        </div>
        <Button variant="ghost" size="icon" asChild>
          <Link href="/profile" aria-label="Settings"><Settings className="size-[21px]" /></Link>
        </Button>
      </header>
      <div className={cn("mx-auto", duas.length ? "lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-10 xl:gap-16" : "max-w-xl")}>
        <div className="min-w-0">
          <Image
            src="/moonlit-courtyard.png"
            alt=""
            width={1983}
            height={793}
            sizes="(max-width: 640px) calc(100vw - 40px), 640px"
            loading="eager"
            className="vault-courtyard h-auto w-full rounded-xl"
          />
          {error ? (
            <div role="alert" className="my-8">Couldn’t open your vault. <Button variant="link" onClick={reload}>Try again</Button></div>
          ) : loading ? (
            <div role="status" aria-label="Opening your vault" className="mt-6 h-32 animate-pulse rounded-lg bg-muted" />
          ) : !duas.length ? (
            <section className="mx-auto max-w-sm pt-8 text-center">
              <h2 className="text-[1.75rem] leading-tight">Your vault is empty</h2>
              <p className="mx-auto mt-2 max-w-[17rem] leading-relaxed text-muted-foreground">
                Save a screenshot or paste a dua you’d like to read again.
              </p>
              <Button asChild variant="page" className="mt-7"><Link href="/add">Add dua <Plus /></Link></Button>
              <Button variant="link" className="mt-2" asChild>
                <Link href="/add?sample=1">Try a sample screenshot <ArrowUpRight /></Link>
              </Button>
            </section>
          ) : (
            <>
              <FeaturedDua key={dateKey(now)} items={duas} now={now} />
              {next && (
                <Link href={`/items/${next.item.id}`} className="mt-3 flex items-center gap-3 rounded-xl bg-card px-3 py-2.5 hover:bg-muted">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-gold"><Bell className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">Next reminder · {next.at.toDateString() === now.toDateString() ? "Today" : "Tomorrow"} at {time.format(next.at)}</p>
                    <p dir="auto" className="mt-1 truncate font-medium">{next.item.title}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0" />
                </Link>
              )}
            </>
          )}
        </div>
        {duas.length ? <DuaIndex duas={duas} /> : (
          <div className="mx-auto mt-8 grid max-w-sm grid-cols-3 gap-3 border-t pt-5 text-sm text-muted-foreground">
            {[
              { label: "Library", href: "/library", icon: Library },
              { label: "Collections", href: "/collections", icon: Folder },
              { label: "Journal", href: "/journal", icon: NotebookPen },
            ].map(({ label, href, icon: Icon }) => (
              <Link className="group flex flex-col items-center gap-2 hover:text-primary" key={href} href={href}>
                <span className="grid size-11 place-items-center rounded-xl bg-secondary text-secondary-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
