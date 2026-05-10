// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/lib/utils.ts
// PURPOSE: Class-name merge + small UI helpers (Charter VII)
// ═══════════════════════════════════════════════════════════════

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Canonical className utility — use everywhere instead of template strings. */
export function cn(...inputs: ClassValue[]): string {
return twMerge(clsx(inputs));
}

/** Format a number into a compact human-readable form (1.2K, 3.4M). */
export function formatCompact(value: number): string {
return new Intl.NumberFormat("en-US", {
notation: "compact",
maximumFractionDigits: 1,
}).format(value);
}

/** Initials for avatar fallback (Charter IX §15). */
export function initialsOf(name: string): string {
return name
.split(" ")
.map((p) => p[0])
.filter(Boolean)
.slice(0, 2)
.join("")
.toUpperCase();
}
