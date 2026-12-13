import { BookOpen, NotebookPen, Plus, Search, Settings, Layers, Library, Folder } from "lucide-react";

export const PRIMARY_NAV = [
  { href: "/home", label: "Vault", icon: BookOpen },
  { href: "/add", label: "Add dua", icon: Plus, emphasized: true },
  { href: "/practice", label: "Practice", icon: Layers },
] as const;

export const SECONDARY_NAV = [
  { href: "/library", label: "Library", icon: Library },
  { href: "/find", label: "Search", icon: Search },
  { href: "/collections", label: "Collections", icon: Folder },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/profile", label: "Settings", icon: Settings },
] as const;

export function isActive(pathname: string, href: string): boolean {
  if (href === "/home" && pathname.startsWith("/items/")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}
