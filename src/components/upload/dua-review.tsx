"use client";

import { useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Expand } from "lucide-react";
import { getTypeDefinition } from "@/core/taxonomy";
import type { SavedItem } from "@/core/types";
import { getRepository } from "@/lib/data/repository";
import { errorMessage } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DailyReminder } from "@/components/reminders/dua-reminder";
import sample from "./sample-dua.json";

export type DuaFields = Pick<SavedItem, "title" | "arabicText" | "englishText" | "subcategory" | "recitationContext" | "reminderTime">;

export function OriginalScreenshot({ url, isSample, expanded = false }: {
  url: string;
  isSample?: boolean;
  expanded?: boolean;
}) {
  const title = isSample ? "Sample screenshot" : "Original screenshot";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="flex w-full flex-col gap-2 rounded-lg text-primary hover:underline">
          <span className="flex min-h-11 items-center gap-2"><Expand className="size-4" />{expanded ? title : "View " + title.toLowerCase()}</span>
          {expanded && (
            <span className="w-full rounded-xl bg-muted p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- original local image */}
              <img src={url} alt={title} className="mx-auto max-h-[38dvh] lg:max-h-[65dvh] rounded-md object-contain" />
            </span>
          )}
        </button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="sm:max-w-2xl [&>button]:size-11">
        <DialogTitle>{title}</DialogTitle>
        <div className="max-h-[75dvh] overflow-auto">
          {/* eslint-disable-next-line @next/next/no-img-element -- original local image */}
          <img src={url} alt={title} className="mx-auto w-full" />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DuaReview({ fields, onChange, onBack, onSaved, item, screenshot, imageUrl, isSample, originalPaste }: {
  fields: DuaFields;
  onChange: (fields: DuaFields) => void;
  onBack: () => void;
  onSaved: (item: SavedItem) => void;
  item?: SavedItem;
  screenshot?: Blob;
  imageUrl?: string | null;
  isSample?: boolean;
  originalPaste?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const update = (patch: Partial<DuaFields>) => onChange({ ...fields, ...patch });

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!fields.title.trim()) return setError("Enter a title.");
    if (!fields.arabicText.trim() && !fields.englishText.trim()) {
      return setError("Enter Arabic or English text to save this dua.");
    }
    setError("");
    setSaving(true);
    try {
      const repo = getRepository();
      const unverified = { status: "unverified" as const, notes: [], checkedAt: new Date().toISOString() };
      let result: SavedItem;
      if (item) {
        const changed = fields.arabicText !== item.arabicText || fields.englishText !== item.englishText;
        result = await repo.updateItem(item.id, {
          ...fields,
          ...(changed && { verification: unverified }),
        });
      } else {
        let image = screenshot;
        if (isSample) {
          const response = await fetch("/sample-dua.png");
          if (!response.ok) throw new Error("Couldn’t load the sample screenshot. Please try again.");
          image = await response.blob();
        }
        result = await repo.createItem({
          ...fields,
          contentType: "dua",
          originalPaste,
          sampleScreenshot: isSample,
          sourceText: isSample ? sample.sourceText : null,
          screenshotKey: null,
          ocrRawText: null,
          ocrConfidence: null,
          transliteration: null,
          verification: unverified,
          notes: "",
          tags: [],
          isFavorite: false,
        }, image);
      }
      setSaved(true);
      await new Promise((resolve) => setTimeout(resolve, 300));
      onSaved(result);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form className={`vault-page review-page ${imageUrl ? "lg:max-w-5xl" : ""}`} onSubmit={save}>
      <fieldset disabled={saving} className="min-w-0 space-y-5">
        <div>
          <Button type="button" className="-ml-2 text-muted-foreground" variant="ghost" onClick={onBack}>
            <ArrowLeft /> {item ? "Cancel" : "Back to Add dua"}
          </Button>
          <h1 className="mt-3">{item ? "Edit dua" : "Review & Save"}</h1>
        </div>
        <div className={imageUrl ? "grid gap-6 lg:grid-cols-[.85fr_1.15fr] lg:items-start lg:gap-12" : ""}>
          {imageUrl && (
            <div className="min-w-0 lg:sticky lg:top-6">
              <OriginalScreenshot url={imageUrl} isSample={isSample} expanded />
            </div>
          )}
          <div className="min-w-0 space-y-5">
            {originalPaste !== undefined && (
              <details>
                <summary className="cursor-pointer py-3 font-medium text-primary">Original pasted text</summary>
                <p dir="auto" className="rounded-xl bg-muted p-4 leading-loose whitespace-pre-wrap">{originalPaste}</p>
              </details>
            )}
            <div className="space-y-2">
              <label htmlFor="dua-title" className="font-medium">Title</label>
              <Input id="dua-title" dir="auto" required value={fields.title} onChange={(e) => update({ title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label htmlFor="dua-arabic" className="font-medium">Arabic text</label>
              <Textarea id="dua-arabic" lang="ar" dir="rtl" className="arabic min-h-32 p-3 text-right text-2xl leading-[2.15] md:text-3xl"
                value={fields.arabicText} onChange={(e) => update({ arabicText: e.target.value })} />
            </div>
            <div className="space-y-2">
              <label htmlFor="dua-english" className="font-medium">English text</label>
              <Textarea id="dua-english" dir="ltr" lang="en" className="min-h-24 leading-relaxed md:text-base"
                value={fields.englishText} onChange={(e) => update({ englishText: e.target.value })} />
              <p className="text-sm text-muted-foreground">Include Arabic, English or both.</p>
            </div>
            <div className="space-y-2">
              <label htmlFor="dua-category" className="font-medium">Category</label>
              <select id="dua-category" className="block w-full rounded-lg border px-3" value={fields.subcategory}
                onChange={(e) => update({ subcategory: e.target.value })}>
                {getTypeDefinition("dua").subcategories.map(({ slug, label }) => <option key={slug} value={slug}>{label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="dua-context" className="font-medium">Recitation context (optional)</label>
              <Textarea id="dua-context" dir="auto" className="leading-loose md:text-base" placeholder="When to recite, as written in the source"
                value={fields.recitationContext ?? ""} onChange={(e) => update({ recitationContext: e.target.value })} />
            </div>
            <DailyReminder value={fields.reminderTime} onChange={(reminderTime) => update({ reminderTime })} />
            <div className="sticky bottom-0 z-10 bg-background pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {error && <p role="alert" className="mb-3 text-destructive">{error}</p>}
              <Button variant="page" type="submit" aria-live="polite">
                {saved ? "Saved" : saving ? "Saving…" : item ? "Save changes" : "Save to vault"}
                {saved ? <Check /> : <ArrowUpRight />}
              </Button>
            </div>
          </div>
        </div>
      </fieldset>
    </form>
  );
}

export function EditDua({ item, imageUrl, onClose }: {
  item: SavedItem;
  imageUrl: string | null;
  onClose: () => void;
}) {
  const { title, arabicText, englishText, subcategory, recitationContext, reminderTime } = item;
  const [fields, setFields] = useState<DuaFields>({ title, arabicText, englishText, subcategory, recitationContext, reminderTime });
  return (
    <DuaReview fields={fields} onChange={setFields} onBack={onClose} onSaved={onClose}
      item={item} imageUrl={imageUrl} isSample={item.sampleScreenshot} originalPaste={item.originalPaste} />
  );
}
