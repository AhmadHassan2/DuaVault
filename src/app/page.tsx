import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, ImagePlus, LockKeyhole, Plus, Repeat2 } from "lucide-react";
import { HorseFilm } from "@/components/landing/horse-film";
import { ReadingPreview } from "@/components/landing/reading-preview";
import { Wordmark } from "@/components/shell/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { config } from "@/lib/config";

const steps = [
  { icon: ImagePlus, title: "Save a dua", body: "Add a screenshot or paste text. Check the wording and choose a category." },
  { icon: BookOpen, title: "Read at your pace", body: "Adjust the Arabic text size or hide the English as you read." },
  { icon: Repeat2, title: "Practice from memory", body: "Revisit a saved dua with flashcards and track your progress." },
];

export default function LandingPage() {
  const local = config.dataMode === "local";
  return (
    <div className="safe-top mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
      <header className="flex items-center justify-between gap-2 py-4 sm:py-6">
        <Wordmark className="max-sm:gap-1 max-sm:[&>span]:text-xl" />
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-4">
          <ThemeToggle />
          <Button asChild variant="secondary" className="px-3 sm:px-5">
            <Link href={local ? "/home" : "/auth"}>{local ? "Open vault" : "Sign in"} <ArrowUpRight className="max-[360px]:hidden" /></Link>
          </Button>
        </nav>
      </header>
      <main>
        <section className="grid items-center gap-4 pb-16 sm:pb-20 lg:grid-cols-[42%_58%] lg:gap-0 lg:pt-12 lg:pb-28">
          <HorseFilm src="/videos/horse-rider.mp4" poster="/videos/horse-rider-poster.webp" />
          <div className="relative text-center lg:col-start-1 lg:row-start-1 lg:text-left">
            <h1 className="text-[clamp(2.75rem,12vw,4rem)] leading-[1.02] font-bold tracking-[-0.05em] lg:text-[clamp(4rem,6vw,5rem)]">
              Your duas,<br /><span className="text-primary">close at hand.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-sm text-lg leading-relaxed text-balance text-muted-foreground lg:mx-0 lg:text-xl">
              Turn the duas in your camera roll into a personal collection you can read and practice.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:gap-5 lg:justify-start">
              <Button asChild size="lg" className="h-13 w-full justify-between gap-5 px-5 text-base font-semibold sm:w-auto">
                <Link href={local ? "/add" : "/auth"}>Add a dua <Plus className="size-5" /></Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="text-base">
                <a href="#preview">Try a preview <ArrowDown /></a>
              </Button>
            </div>
          </div>
        </section>
        <section id="your-daily-pause" aria-label="Explore DuaVault" className="grid items-center gap-12 border-t py-12 sm:py-20 lg:grid-cols-2 lg:gap-20">
          <div className="mx-auto w-full max-w-lg lg:order-last">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How DuaVault works</h2>
            <ol className="mt-8 space-y-7">
              {steps.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <Icon aria-hidden="true" className="mt-1 size-6 shrink-0 text-primary" strokeWidth={1.6} />
                  <div>
                    <h3 className="text-xl font-semibold">{title}</h3>
                    <p className="mt-1 max-w-sm leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <ReadingPreview />
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t py-7 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
          {local ? "Your vault stays in this browser on this device." : "Your personal vault is private to your account."}
        </span>
        <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline" href={local ? "/home" : "/auth"}>
          Open DuaVault <ArrowUpRight className="size-4" />
        </Link>
      </footer>
    </div>
  );
}
