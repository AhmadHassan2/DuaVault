import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-9 text-primary", className)}
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M5 18v-3C5 9 11 6 16 2c5 4 11 7 11 13v3" />
      <path d="M2 15c5 0 10 1 14 5 4-4 9-5 14-5v11c-6 0-10 1-14 4-4-3-8-4-14-4zM16 20v10" />
      <path d="M18.8 13a3.5 3.5 0 0 1-4.4-4.5 3.6 3.6 0 1 0 4.4 4.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="pt-1 font-display text-[1.8rem] leading-none font-semibold tracking-[-0.055em]">DuaVault</span>
    </span>
  );
}
