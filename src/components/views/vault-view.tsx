"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Bell, ChevronRight, ClipboardPaste, Ellipsis, Folder, ImagePlus, Library, NotebookPen, RefreshCw, Search, Settings } from "lucide-react";
import type { SavedItem } from "@/core/types";
import { dateKey, pickDailyItem } from "@/core/schedule/daily";
import { nextReminder } from "@/core/schedule/reminders";
import { getTypeDefinition, subcategoryLabel } from "@/core/taxonomy";
import { useItems } from "@/lib/data/hooks";
import { addToMemorization, markPracticed } from "@/lib/actions";
import { Landscape, Bookplate } from "@/components/shell/landscape";
import { Wordmark } from "@/components/shell/logo";
import { ArabicText } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Favorite, ReadingSettings, ReadingText, TurningPage } from "@/components/items/reader";
import { CollectionPicker } from "@/components/items/collection-picker";
import { setPendingUploads } from "@/lib/pending-uploads";
import { ACCEPTED_IMAGES } from "@/components/upload/quick-upload";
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
    <section aria-label="Featured dua" className="pt-5">
      <TurningPage id={item.id} turn={items.length > 1 ? turn : undefined}>
        <Link href={`/items/${item.id}`} aria-label={`Read ${item.title}`} className="block px-1 pb-1 focus-visible:outline-offset-[-2px]!">
          <h2 dir="auto" className="mb-3 text-center text-3xl leading-tight sm:text-4xl">{item.title}</h2>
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
        <h2 className="text-4xl">My duas</h2>
        <div className="flex gap-1 text-muted-foreground lg:hidden">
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
              <Link className="group block py-6" href={`/items/${dua.id}`}>
                <div className="flex items-center gap-2">
                  <h3 dir="auto" className="min-w-0 flex-1 text-2xl leading-tight group-hover:text-primary">{dua.title}</h3>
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

function EmptyVault() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  return (
    <section className="mx-auto w-full max-w-3xl text-center">
      <Bookplate />
      <h1 className="mt-4 text-[clamp(2.125rem,10.5vw,3.5rem)]! lg:text-[clamp(3.5rem,5.6vw,5.25rem)]! leading-[1.1]! tracking-[-0.055em]">
        Assalamu <em className="font-normal text-primary">alaikum</em>
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-balance text-muted-foreground sm:max-w-md sm:text-lg">
        Welcome to your vault. Start with a dua you’d love to read again.
      </p>
      <div className="mx-auto mt-6 flex max-w-xs flex-col justify-center gap-3 sm:max-w-none sm:flex-row">
        <input hidden type="file" ref={input} accept={ACCEPTED_IMAGES} onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          event.target.value = "";
          setPendingUploads([file]);
          router.push("/add?from=vault");
        }} />
        <Button size="lg" className="gap-3 px-6 text-base font-semibold" onClick={() => input.current?.click()}>
          <ImagePlus className="size-5" /> Choose screenshot
        </Button>
        <Button asChild variant="outline" size="lg" className="gap-3 px-6 text-base">
          <Link href="/add?paste=1"><ClipboardPaste className="size-5" /> Paste text</Link>
        </Button>
      </div>
      <Button variant="link" className="mt-2 lg:mt-3 lg:text-[15px]" asChild>
        <Link href="/add?sample=1">Try a sample screenshot <ArrowUpRight /></Link>
      </Button>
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
  const firstSave = !error && !loading && !duas.length;
  return (
    <div className={firstSave ? "first-save" : "vault-page lg:max-w-none"}>
      <header className={cn("vault-header mb-3 flex items-center justify-between gap-2 lg:hidden",
        firstSave && "safe-top mx-4 mb-0 mt-3")}>
        <Button variant="ghost" size="icon" asChild>
          <Link href="/find" aria-label="Search"><Search className="size-5" /></Link>
        </Button>
        <Link href="/" aria-label="DuaVault start page"><Wordmark className="[&_svg]:size-7" /></Link>
        <Button variant="ghost" size="icon" asChild>
          <Link href="/profile" aria-label="Settings"><Settings className="size-5" /></Link>
        </Button>
      </header>
      {error ? (
        <div role="alert" className="my-8">Couldn’t open your vault. <Button variant="link" onClick={reload}>Try again</Button></div>
      ) : loading ? (
        <div role="status" aria-label="Opening your vault" className="mt-6 h-32 animate-pulse rounded-lg bg-muted" />
      ) : firstSave ? (
        <>
          <EmptyVault />
          <div className="mx-auto flex items-center gap-4 text-sm text-muted-foreground sm:gap-8 lg:hidden">
            <Link className="py-3" href="/library">Library</Link>
            <Link className="py-3" href="/collections">Collections</Link>
            <Link className="py-3" href="/journal">Journal</Link>
          </div>
          <Landscape />
        </>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.18fr_1fr] lg:gap-14 xl:gap-20">
          <div className="min-w-0">
            <h1 className="sr-only">My Vault</h1>
            <div className="mb-4 text-center">
              <p className="font-display text-2xl italic text-primary">Assalamu alaikum</p>
              <p className="mt-1 text-sm text-muted-foreground">{date.format(now)}</p>
            </div>
            {(["moonlit", "dawn"] as const).map((scene) => (
              <Image
                key={scene}
                src={`/${scene}-courtyard.png`}
                alt=""
                width={1983}
                height={793}
                sizes={"(max-width: 640px) calc(100vw - 40px), 576px"}
                className={cn("vault-courtyard h-auto w-full sepia-[.16]", scene === "moonlit" ? "hidden dark:block" : "dark:hidden")}
              />
            ))}
            <FeaturedDua key={dateKey(now)} items={duas} now={now} />
          </div>
          <div className="min-w-0 lg:pt-4">
            {next && (
              <Link href={`/items/${next.item.id}`} className="mb-6 flex items-center gap-4 rounded-2xl border bg-card p-4 hover:border-primary">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-primary"><Bell className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">Next reminder · {next.at.toDateString() === now.toDateString() ? "Today" : "Tomorrow"} at {time.format(next.at)}</p>
                  <p dir="auto" className="mt-1 truncate font-medium">{next.item.title}</p>
                </div>
                <ChevronRight className="size-4 shrink-0" />
              </Link>
            )}
            <DuaIndex duas={duas} />
          </div>
        </div>
      )}
    </div>
  );
}
