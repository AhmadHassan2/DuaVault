import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, ImagePlus, LockKeyhole, Plus, Repeat2 } from "lucide-react";
import { HorseFilm } from "@/components/landing/horse-film";
import { ReadingPreview } from "@/components/landing/reading-preview";
import { Landscape } from "@/components/shell/landscape";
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
    <>
      <header className="safe-top mx-auto flex min-h-20 max-w-[1440px] items-center justify-between gap-1 px-4 sm:px-8 xl:min-h-24 xl:px-14">
        <Wordmark className="max-sm:gap-1 max-sm:[&>span]:text-[1.4rem] max-sm:[&_svg]:size-7" />
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-4">
          <a className="mr-4 hidden py-3 text-[15px] font-medium text-muted-foreground hover:text-primary md:block" href="#how-it-works">How it works</a>
          <ThemeToggle />
          <Button asChild variant="outline" className="px-3 max-sm:text-sm sm:px-5">
            <Link href={local ? "/home" : "/auth"}>{local ? "Open vault" : "Sign in"} <ArrowUpRight className="max-[360px]:hidden" /></Link>
          </Button>
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-5 sm:px-10 lg:px-12">
        <section className="grid items-center gap-6 pb-16 sm:pb-24 lg:min-h-[min(46rem,85svh)] lg:grid-cols-[45%_55%] lg:gap-0 lg:pt-10 lg:pb-20">
          <HorseFilm src="/videos/horse-rider.mp4" poster="/videos/horse-rider-poster.webp" />
          <div className="relative text-center lg:col-start-1 lg:row-start-1 lg:text-left">
            <h1 className="text-[clamp(3.5rem,12vw,5.5rem)] leading-[0.98] tracking-[-0.055em] lg:text-[clamp(5rem,7.5vw,7rem)]">
              A home for<br /><em className="font-normal text-primary">your duas.</em>
            </h1>
            <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-balance text-muted-foreground sm:text-lg lg:mx-0 lg:mt-7 lg:text-xl">
              Save a dua from a screenshot or a few lines of text. Come back to read it in Arabic or English, or practice from memory.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-5 lg:mt-9 lg:justify-start">
              <Button asChild size="lg" className="gap-3 px-5 text-base sm:px-7">
                <Link href={local ? "/add" : "/auth"}>Add a dua <Plus className="size-5" /></Link>
              </Button>
              <Button asChild variant="ghost" size="lg" className="px-3 sm:text-base">
                <a href="#preview">Try a preview <ArrowDown /></a>
              </Button>
            </div>
          </div>
        </section>
        <section id="your-daily-pause" aria-label="Explore DuaVault" className="grid items-center gap-12 border-t py-12 sm:py-20 lg:grid-cols-2 lg:gap-20">
          <div id="how-it-works" className="mx-auto w-full max-w-lg scroll-mt-12 lg:order-last">
            <h2 className="text-4xl tracking-[-0.045em] sm:text-5xl">How DuaVault works</h2>
            <ol className="mt-10 space-y-8">
              {steps.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-4">
                  <Icon aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-primary" strokeWidth={1.6} />
                  <div>
                    <h3 className="text-2xl font-medium">{title}</h3>
                    <p className="mt-1 max-w-sm leading-relaxed text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <ReadingPreview />
        </section>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t px-5 pt-8 text-sm text-muted-foreground sm:px-10">
        <span className="flex items-center gap-2">
          <LockKeyhole className="size-4 shrink-0" aria-hidden="true" />
          {local ? "Your vault stays in this browser on this device." : "Your personal vault is private to your account."}
        </span>
        <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline" href={local ? "/home" : "/auth"}>
          Open DuaVault <ArrowUpRight className="size-4" />
        </Link>
      </footer>
      <Landscape className="landing-landscape" />
    </>
  );
}
