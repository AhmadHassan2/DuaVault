import Image from "next/image";
import { cn } from "@/lib/utils";

export function Landscape({ className }: { className?: string }) {
  return (
    <div className={cn("landscape", className)} aria-hidden="true">
      <Image src="/moonlit-valley.png" alt="" fill sizes="(max-width: 680px) 760px, 100vw" className="night-scene hidden dark:block" />
      <Image src="/dawn-valley.png" alt="" fill sizes="(max-width: 680px) 760px, 100vw" className="day-scene dark:hidden" />
    </div>
  );
}

/** A poppy and olive leaves, drawn from the base of the stem upwards. */
export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 104" className={className} aria-hidden="true" fill="none">
      <g stroke="var(--leaf)" strokeLinecap="round" strokeWidth="1.4">
        <path d="M74 101Q22 82 29 26M43 76Q38 60 13 53M35 60Q34 43 54 30M58 92Q52 80 62 64" />
      </g>
      <g fill="var(--leaf)">
        <path d="M44 81Q19 85 6 66Q30 67 44 81M53 89Q31 86 19 93Q42 100 53 89" />
        <path d="M37 68Q51 62 49 46Q37 52 37 68M29 48Q13 44 10 30Q27 33 29 48" />
        <path d="M44 39Q42 21 55 14Q56 29 44 39M50 34Q57 23 73 24Q68 33 50 34" />
        <path d="M57 83Q60 67 76 66Q72 80 57 83M63 95Q64 86 79 82Q77 94 63 95" />
      </g>
      <g fill="var(--petal)">
        <path d="M29 30C16 26 12 18 14 10Q17 6 22 9Q23 0 31 3Q37 3 37 10Q45 6 43 17Q41 26 29 30" />
        <path d="M17 56Q5 57 2 47Q6 46 8 47Q10 40 15 44Q20 48 17 56" />
        <path d="M60 65Q54 50 66 47Q74 57 60 65" />
      </g>
      <path d="M22 9Q21 19 29 27Q38 16 37 10M30 10L29 26" stroke="var(--primary-foreground)" opacity=".5" />
      <path d="M22 26Q28 24 29 21Q32 26 37 25Q28 36 22 26" fill="var(--leaf)" />
      <circle cx="61" cy="13" r="3" fill="currentColor" />
    </svg>
  );
}

export function Bookplate() {
  return (
    <div className="bookplate relative mx-auto text-primary" aria-hidden="true">
      <Sprig className="absolute bottom-0 left-0 w-[29%]" />
      <Sprig className="absolute right-0 bottom-0 w-[29%] -scale-x-100" />
      <svg viewBox="0 0 184 92" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <g className="dark:hidden">
          <circle cx="92" cy="33" r="17" fill="#ffb35d" stroke="none" />
          <path d="M92 2V9M61 33h7m48 0h7M65 18l6 3m42 0 6-3M76 6l4 7m24 0 4-7" />
        </g>
        <path className="hidden dark:block" d="M94 9a15 15 0 1 0 10 23A18 18 0 0 1 94 9Z" fill="currentColor" stroke="none" />
        <path fill="var(--paper)" d="M92 88C81 81 65 78 49 79V43l6 1m37 44c11-7 27-10 43-9V43l-6 1" />
        <path fill="var(--card)" d="M92 82Q75 71 55 72V36Q75 35 92 47Q109 35 129 36V72Q109 71 92 82Zm0-35v35" />
        <path d="M63 47q12 0 21 6m-21 2q12 0 21 6m-21 2q12 0 21 6m37-22q-12 0-21 6m21 2q-12 0-21 6m21 2q-12 0-21 6" opacity=".55" />
      </svg>
    </div>
  );
}
