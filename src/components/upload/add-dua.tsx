"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowUpRight, Images, Plus, Type } from "lucide-react";
import { takePendingUploads } from "@/lib/pending-uploads";
import { hasArabic } from "@/core/text/arabic";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { VaultView } from "@/components/views/vault-view";
import { Textarea } from "@/components/ui/textarea";
import { DuaReview, type DuaFields } from "./dua-review";
import { ACCEPTED_IMAGES } from "./quick-upload";
import sample from "./sample-dua.json";

const empty: DuaFields = {
  title: "", arabicText: "", englishText: "", subcategory: "other", recitationContext: "", reminderTime: null,
};

const example: DuaFields = {
  ...empty,
  title: sample.title,
  arabicText: sample.arabicText,
  englishText: sample.englishText,
  subcategory: "hardship",
};

type Draft = {
  fields: DuaFields;
  file?: File;
  imageUrl?: string;
  paste?: string;
  sample?: boolean;
};

const sampleDraft: Draft = { fields: example, sample: true, imageUrl: "/sample-dua.png" };

export function AddDua() {
  const router = useRouter();
  const params = useSearchParams();
  const fromVault = params.has("sample");
  const [draft, setDraft] = useState<Draft | null>(fromVault ? sampleDraft : null);
  const [pasting, setPasting] = useState(params.has("paste"));
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const reviewing = params.has("review") || fromVault;
  const imageUrl = draft?.imageUrl;

  useEffect(() => {
    return () => {
      if (imageUrl?.startsWith("blob:")) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  function review(next: Draft) {
    setDraft(next);
    window.history.pushState(null, "", "/add?review=1");
    window.scrollTo(0, 0);
  }

  async function choose(file: File) {
    setError("");
    if (!file.type.startsWith("image/") || file.size > 15 * 1024 * 1024) {
      return setError("Choose an image up to 15 MB.");
    }
    setLoading(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new window.Image();
      image.src = url;
      await image.decode();
      review({ fields: empty, file, imageUrl: url });
    } catch {
      URL.revokeObjectURL(url);
      setError("Couldn’t open that image. Try a PNG or JPEG screenshot.");
    } finally {
      setLoading(false);
    }
  }

  const openScreenshot = useEffectEvent(choose);
  const fromScreenshot = params.get("from") === "vault";
  useEffect(() => {
    if (!fromScreenshot) return;
    const [file] = takePendingUploads();
    if (file) queueMicrotask(() => void openScreenshot(file));
  }, [fromScreenshot]);

  function reviewPaste() {
    if (draft?.paste === text) return review(draft);
    const body = hasArabic(text) ? { arabicText: text } : { englishText: text };
    review({ fields: { ...empty, ...body }, paste: text });
  }

  if (reviewing && draft) {
    return (
      <DuaReview
        fields={draft.fields}
        onChange={(fields) => setDraft({ ...draft, fields })}
        onBack={() => fromVault ? router.replace("/add") : router.back()}
        onSaved={(item) => router.replace(`/items/${item.id}`)}
        screenshot={draft.file}
        imageUrl={draft.imageUrl}
        isSample={draft.sample}
        originalPaste={draft.paste}
      />
    );
  }

  return (
    <>
      <VaultView />
      <Sheet open onOpenChange={(open) => { if (!open) router.replace("/home"); }}>
        <SheetContent side="bottom" className="capture-sheet" showCloseButton={false} aria-describedby={undefined}>
          <div className="flex items-center justify-between">
            <SheetTitle>Add dua</SheetTitle>
            <SheetClose className="add-icon size-11! bg-secondary! text-secondary-foreground!" aria-label="Close">
              <Plus className="rotate-45" />
            </SheetClose>
          </div>
          <input hidden ref={input} type="file" accept={ACCEPTED_IMAGES} data-testid="file-input" onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void choose(file);
          }} />
          <fieldset disabled={loading} className="min-w-0">
            <div className="grid gap-3">
              <button type="button" className="capture-tile" onClick={() => input.current?.click()}>
                <Images aria-hidden="true" />
                <span className="flex-1">{loading ? "Opening image…" : "Choose screenshot"}
                  <span aria-hidden="true" className="mt-0.5 block text-sm font-normal text-muted-foreground">Transcribe from an image on this device</span>
                </span>
                <ArrowUpRight aria-hidden="true" />
              </button>
              <button type="button" className="capture-tile" aria-expanded={pasting} onClick={() => setPasting(!pasting)}>
                <Type aria-hidden="true" />
                <span className="flex-1">Paste text
                  <span aria-hidden="true" className="mt-0.5 block text-sm font-normal text-muted-foreground">Enter Arabic, English or both</span>
                </span>
                <Plus aria-hidden="true" className={pasting ? "rotate-45" : ""} />
              </button>
            </div>
            {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
            {pasting && (
              <div className="mt-6 space-y-3">
                <label htmlFor="paste" className="block font-medium">Dua text</label>
                <Textarea autoFocus id="paste" dir="auto" className="max-h-60 min-h-32 leading-loose md:text-base"
                  value={text} onChange={(event) => setText(event.target.value)} />
                <Button variant="page" disabled={!text.trim()} onClick={reviewPaste}>Review dua <ArrowUpRight /></Button>
              </div>
            )}
            {draft && draft.paste === undefined && (
              <Button variant="outline" className="mt-4 w-full" onClick={() => review(draft)}>Resume review <ArrowUpRight /></Button>
            )}
            <Button variant="link" className="mt-4 w-full" onClick={() => review(sampleDraft)}>
              Try a sample screenshot <ArrowUpRight />
            </Button>
          </fieldset>
        </SheetContent>
      </Sheet>
    </>
  );
}
