import Image from "next/image";
import { cn } from "@/lib/utils";

export function Landscape({ className }: { className?: string }) {
  return (
    <div className={cn("landscape", className)} aria-hidden="true">
      <Image src="/moonlit-valley.png" alt="" fill sizes="(max-width: 680px) 760px, 100vw" className="hidden dark:block" />
      <Image src="/dawn-valley.png" alt="" fill sizes="(max-width: 680px) 760px, 100vw" className="dark:hidden" />
    </div>
  );
}

/** A small engraved book, used only at the start of a new vault. */
export function Bookplate() {
  return (
    <svg viewBox="0 0 120 76" className="bookplate mx-auto text-primary" fill="none" stroke="currentColor"
      strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M60 67c-8-6-19-8-34-7V32l5 1m29 34c8-6 19-8 34-7V32l-5 1" />
      <path d="M60 63c-8-7-18-9-29-9V25c12 0 21 4 29 11 8-7 17-11 29-11v29c-11 0-21 2-29 9Zm0-27v27" />
      <path d="M37 34c6 1 12 3 17 7m-17 0c6 1 12 3 17 7m29-14c-6 1-12 3-17 7m17 0c-6 1-12 3-17 7" opacity=".5" />
      <path d="M63 6a9 9 0 1 0 5 15A10 10 0 0 1 63 6Z" fill="currentColor" stroke="none" />
      <path d="M45 20l-5-6m37 6 5-6M18 38l-9-3m9 14H6m96-11 9-3m-9 14h12" strokeWidth="1.25" />
    </svg>
  );
}
