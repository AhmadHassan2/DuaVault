"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { config } from "@/lib/config";
import { PRIMARY_NAV, SECONDARY_NAV, isActive } from "./nav-items";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Wordmark } from "./logo";
import { ReminderNotifier } from "@/components/reminders/reminder-notifier";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell min-h-dvh">
        {config.dataMode === "supabase" && <ReminderNotifier />}
        <Suspense fallback={<Navigation pathname="" />}>
          <ActiveNavigation />
        </Suspense>
        <main className="mx-auto w-full min-w-0 max-w-[1184px] px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-28 sm:px-8 lg:py-10 xl:px-12">
          {children}
        </main>
      </div>
    </MotionConfig>
  );
}

function ActiveNavigation() {
  return <Navigation pathname={usePathname()} />;
}

function Navigation({ pathname }: { pathname: string }) {
  const [vault, add, practice] = PRIMARY_NAV;
  const [library, search, collections, journal, settings] = SECONDARY_NAV;
  const current = (href: string) => isActive(pathname, href) ? "page" : undefined;

  return (
    <nav aria-label="Main" className="vault-nav">
      <div className="mx-auto grid max-w-md grid-cols-3 items-center lg:hidden">
        {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-label={label} aria-current={current(href)}
            className={href === "/add" ? "nav-add" : "nav-link"}>
            {href === "/add" ? <span className="add-icon"><Icon /></span> : <><Icon />{label}</>}
          </Link>
        ))}
      </div>
      <div className="mx-auto hidden h-20 max-w-[1440px] items-center justify-between gap-5 px-6 lg:flex xl:h-24 xl:px-14">
        <Link href="/" aria-label="DuaVault start page" className="inline-flex justify-self-start rounded-lg">
          <Wordmark />
        </Link>
        <div className="flex items-center gap-1 xl:gap-2">
          {[vault, library, collections, journal, practice].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={current(href)} className="desktop-nav-link">
              <Icon className="hidden size-[18px] xl:block" aria-hidden="true" />{label}
            </Link>
          ))}
        </div>
        <div className="flex items-center justify-self-end text-muted-foreground [&_svg]:size-5! [&_svg]:stroke-[1.7]">
          {[search, settings].map(({ href, label, icon: Icon }) => (
            <Button key={href} asChild variant="ghost" size="icon">
              <Link href={href} aria-label={label} title={label} className="aria-[current]:text-primary" aria-current={current(href)}>
                <Icon />
              </Link>
            </Button>
          ))}
          <ThemeToggle />
          <Button asChild className="ml-3 gap-2 px-5">
            <Link href={add.href} aria-current={current(add.href)}><add.icon />{add.label}</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
}
