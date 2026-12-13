import { Landscape } from "@/components/shell/landscape";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  /** Accepted for call-site compatibility; intentionally not rendered. */
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-8 flex flex-wrap items-center justify-between gap-4 sm:mb-10", className)}>
      <div className="min-w-0">
        <h1 className="text-[2.5rem] leading-[1.08] font-medium tracking-[-0.045em] sm:text-[3.25rem]">{title}</h1>
        {description && <p className="mt-2 max-w-prose text-base leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionHeading({ title, action, className }: { title: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-[1.625rem] font-medium">{title}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  landscape = false,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  landscape?: boolean;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("empty-state mx-auto flex max-w-lg flex-col items-center py-12 text-center sm:py-16", className)}>
      <Icon className="mb-6 size-12 text-primary" strokeWidth={1.2} aria-hidden="true" />
      <h3 className="text-3xl font-medium">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-sm leading-relaxed text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
      {landscape && <Landscape className="empty-landscape" />}
    </div>
  );
}

export function ArabicText({ children, size = "lg", className }: { children: string; size?: "md" | "lg" | "xl"; className?: string }) {
  return (
    <p
      lang="ar"
      dir="rtl"
      className={cn(
        "arabic text-right whitespace-pre-line text-foreground",
        size === "md" && "text-xl",
        size === "lg" && "text-2xl sm:text-[1.7rem]",
        size === "xl" && "text-[1.75rem] sm:text-[2.1rem]",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div>
      <div className="text-lg leading-none font-semibold tabular-nums">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
