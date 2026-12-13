"use client";

import { Landscape } from "@/components/shell/landscape";
import { useState } from "react";
import { ArrowUpRight, Bell, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import type { SavedItem } from "@/core/types";
import { errorMessage } from "@/lib/actions";
import { getRepository } from "@/lib/data/repository";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ArabicText } from "@/components/common";

export function DailyReminder({ value, onChange }: {
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <div className="rounded-2xl border bg-card px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="daily-reminder" className="flex min-h-11 flex-1 items-center gap-2 font-medium">
          <Bell className="size-4 text-primary" /> Daily reminder
        </label>
        <Switch id="daily-reminder" checked={value !== null} onCheckedChange={(enabled) => onChange(enabled ? "07:30" : null)} />
      </div>
      {value !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
          <label htmlFor="reminder-time">Every day at</label>
          <Input type="time" id="reminder-time" aria-label="Reminder time" className="h-11 w-36" required
            value={value} onChange={(event) => onChange(event.target.value)} />
        </div>
      )}
      <p className="pb-1 text-sm text-muted-foreground">Preview only. Saved on this device.</p>
    </div>
  );
}

function formatTime(time: string) {
  return new Date("2000-01-01T" + time).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function DuaReminder({ item }: { item: SavedItem }) {
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState(item.reminderTime);
  const [saving, setSaving] = useState(false);
  const changed = time !== item.reminderTime;
  const previewTime = time && formatTime(time);

  async function save() {
    setSaving(true);
    try {
      await getRepository().updateItem(item.id, { reminderTime: time });
      setOpen(false);
      toast.success(time ? "Reminder saved" : "Reminder disabled");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(next) => {
      setTime(item.reminderTime);
      setOpen(next);
    }}>
      <SheetTrigger asChild>
        <button type="button" className="paper-card mt-5 flex w-full items-center gap-3 p-5 hover:border-primary text-left">
          <Bell className="size-5 text-primary" /> <span className="flex-1 font-medium">Daily reminder</span>
          <span className="text-muted-foreground">{item.reminderTime ? formatTime(item.reminderTime) : "Off"}</span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" aria-describedby={undefined}>
        <SheetTitle>Reminder</SheetTitle>
        <fieldset disabled={saving}>
          <DailyReminder value={time} onChange={setTime} />
          {changed && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Button variant="page" disabled={time === ""} onClick={save}>{time === null ? "Disable reminder" : "Save reminder"} <ArrowUpRight /></Button>
              <Button variant="ghost" onClick={() => setTime(item.reminderTime)}>Cancel</Button>
            </div>
          )}
        </fieldset>
        <h2 className="mt-2 text-xl">Lock screen preview</h2>
        <div className="relative isolate overflow-hidden rounded-2xl border bg-secondary px-3 pt-6 pb-14">
          <Landscape className="preview-scene" />
          <div className="mx-auto max-w-[350px] rounded-2xl bg-card/95 px-4 py-3 text-sm" data-testid="notification-preview">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="flex items-center gap-1.5"><Bell className="size-3.5" /> DuaVault</span>
              {previewTime && <span>{previewTime}</span>}
            </div>
            <p dir="auto" className="mt-2 truncate font-semibold">{item.title}</p>
            {item.arabicText && <ArabicText size="md" className="line-clamp-2 whitespace-pre-wrap">{item.arabicText}</ArabicText>}
            {item.englishText && <p dir="ltr" className={item.arabicText ? "line-clamp-1" : "line-clamp-3 whitespace-pre-wrap"}>{item.englishText}</p>}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
