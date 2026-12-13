"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { config } from "@/lib/config";
import { PRIMARY_NAV, SECONDARY_NAV, isActive } from "./nav-items";
import { Wordmark } from "./logo";
import { ReminderNotifier } from "@/components/reminders/reminder-notifier";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell min-h-dvh lg:flex">
        {config.dataMode === "supabase" && <ReminderNotifier />}
        <Suspense fallback={<Navigation pathname="" />}>
          <ActiveNavigation />
        </Suspense>
        <main className="mx-auto w-full min-w-0 max-w-[1184px] flex-1 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-28 sm:px-8 lg:py-10 xl:px-12">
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
  return (
    <nav aria-label="Main" className="vault-nav">
      <Link href="/home" className="mb-12 hidden px-3 lg:block">
        <Wordmark />
      </Link>
      <div className="mx-auto grid max-w-md grid-cols-3 items-center lg:flex lg:flex-col lg:items-stretch lg:gap-1">
        {PRIMARY_NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={isActive(pathname, href) ? "page" : undefined}
            className={href === "/add" ? "nav-add" : "nav-link"}
          >
            {href === "/add" ? <span className="add-icon"><Icon /></span> : <Icon />}
            <span className={href === "/add" ? "hidden lg:block" : ""}>{label}</span>
          </Link>
        ))}
      </div>
      <div className="mt-6 hidden flex-col gap-1 border-t pt-6 lg:flex">
        {SECONDARY_NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isActive(pathname, href) ? "page" : undefined} className="nav-link">
            <Icon /> {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
