"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Ellipsis, Pencil } from "lucide-react";
import type { SavedItem } from "@/core/types";
import { subcategoryLabel } from "@/core/taxonomy";
import { useItems } from "@/lib/data/hooks";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { OriginalScreenshot } from "@/components/upload/dua-review";
import { DuaReminder } from "@/components/reminders/dua-reminder";
import { Favorite, ReadingSettings, ReadingText, TurningPage } from "./reader";

export function DuaReading({ item, imageUrl, onEdit, children }: {
  item: SavedItem;
  imageUrl: string | null;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { data } = useItems();
  const duas = data?.filter((entry) => entry.contentType === "dua") ?? [];
  const index = duas.findIndex((entry) => entry.id === item.id);
  const multiple = index >= 0 && duas.length > 1;
  function turn(direction: number) {
    const next = duas[(index + direction + duas.length) % duas.length];
    router.replace(`/items/${next.id}`);
  }
  return (
    <>
      <div className="reader-tools mb-5 flex items-center justify-between gap-1">
        <Button asChild variant="ghost" className="-ml-3 text-muted-foreground">
          <Link href="/home"><ArrowLeft /> Vault</Link>
        </Button>
        <div className="flex gap-1.5">
          <Favorite item={item} />
          <ReadingSettings />
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" aria-label="More options"><Ellipsis className="size-6" /></Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="item-options" aria-describedby={undefined}>
              <SheetTitle className="pr-10 [overflow-wrap:anywhere]">{item.title}</SheetTitle>
              <Button variant="ghost" className="justify-start px-0" onClick={onEdit}><Pencil /> Edit dua</Button>
              {item.screenshotKey && (imageUrl
                ? <OriginalScreenshot url={imageUrl} isSample={item.sampleScreenshot} />
                : <p>Screenshot unavailable</p>)}
              {children}
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <TurningPage id={item.id} turn={multiple ? turn : undefined}>
        <article className="paper-card px-5 py-8 sm:px-12 sm:py-12" data-testid="reading-card">
          <p className="mb-3 text-center text-sm font-medium text-primary">{subcategoryLabel("dua", item.subcategory)}</p>
          <h1 dir="auto" className="mb-7 text-center">{item.title}</h1>
          <ReadingText item={item} />
          {(item.sourceText || item.verification.referenceLabel) && (
            <p className="mt-6 text-center text-sm text-muted-foreground">
              {item.sampleScreenshot ? "Sample source" : "Source"} · {item.sourceText || item.verification.referenceLabel}
            </p>
          )}
          {item.recitationContext && (
            <section className="mt-7 border-l-2 border-primary/50 pl-4">
              <h2 className="text-xl">Recitation context</h2>
              <p dir="auto" className="mt-1 leading-loose whitespace-pre-wrap">{item.recitationContext}</p>
            </section>
          )}
        </article>
      </TurningPage>
      {multiple && (
        <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
          <Button variant="ghost" aria-label="Previous dua" onClick={() => turn(-1)}><ChevronLeft /> Previous</Button>
          <span aria-live="polite">{index + 1} / {duas.length}</span>
          <Button variant="ghost" aria-label="Next dua" onClick={() => turn(1)}>Next <ChevronRight /></Button>
        </div>
      )}
      <DuaReminder key={item.id + item.reminderTime} item={item} />
    </>
  );
}
