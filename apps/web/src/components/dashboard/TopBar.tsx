// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/dashboard/TopBar.tsx
// PURPOSE: Authenticated topbar (Charter IX §13 — Cmd+K required)
// FEATURES: search, command palette trigger, notifications, avatar
// ═══════════════════════════════════════════════════════════════

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Bell, Command as CommandIcon, Plus } from "lucide-react";
import { cn, initialsOf } from "@/lib/utils";
import { GlowButton } from "@/components/ui/GlowButton";
import { ease, duration } from "@valeron/ui/motion";

interface TopBarProps {
user?: {
name: string;
email: string;
avatarUrl?: string;
};
unreadNotifications?: number;
}

export function TopBar({
user = { name: "Anshul Sharma", email: "anshul@valeron.ai" },
unreadNotifications = 3,
}: TopBarProps) {
const [paletteOpen, setPaletteOpen] = useState(false);

// Charter IX §13: Cmd+K command palette
useEffect(() => {
const onKey = (e: KeyboardEvent) => {
if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
e.preventDefault();
setPaletteOpen((v) => !v);
}
};
window.addEventListener("keydown", onKey);
return () => window.removeEventListener("keydown", onKey);
}, []);

return (
<motion.header
initial={{ y: -16, opacity: 0 }}
animate={{ y: 0, opacity: 1 }}
transition={{ duration: duration.base, ease: ease.luxe }}
className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-white/[0.06] glass-1 px-6"

{/* Search trigger (opens command palette) */}
<button
  type="button"
  onClick={() => setPaletteOpen(true)}
  className={cn(
    "group flex h-10 flex-1 max-w-md items-center gap-3 rounded-md glass-2 px-4 text-left transition-all duration-fast ease-luxe",
    "hover:border-white/[0.14]",
  )}
>
  <Search size={16} className="text-valeron-silver" />
  <span className="flex-1 text-sm text-valeron-silver">
    Search agents, workflows, leads…
  </span>
  <kbd className="hidden items-center gap-1 rounded-sm border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-valeron-silver md:inline-flex">
    <CommandIcon size={10} />K
  </kbd>
</button>

{/* Spacer */}
<div className="flex-1" />

{/* Quick action */}
<GlowButton size="sm" variant="ghost" leftIcon={<Plus size={14} />}>
  New Workflow
</GlowButton>

{/* Notifications */}
<button
  type="button"
  aria-label={`${unreadNotifications} unread notifications`}
  className="relative grid h-10 w-10 place-items-center rounded-md glass-2 text-valeron-silver transition-colors duration-fast ease-luxe hover:text-valeron-platinum"
>
  <Bell size={16} />
  {unreadNotifications > 0 && (
    <span className="absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-valeron-rose px-1 text-[9px] font-bold text-white shadow-glow-rose">
      {unreadNotifications}
    </span>
  )}
</button>

{/* User avatar */}
<button
  type="button"
  aria-label="User menu"
  className="flex items-center gap-3 rounded-md p-1 pr-3 transition-colors duration-fast ease-luxe hover:bg-white/[0.04]"
>
  <span
    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-aurora font-mono text-xs font-bold text-white shadow-glow-violet"
    aria-hidden="true"
  >
    {initialsOf(user.name)}
  </span>
  <span className="hidden flex-col items-start leading-tight md:flex">
    <span className="text-xs font-medium text-valeron-platinum">{user.name}</span>
    <span className="text-[10px] text-valeron-silver">{user.email}</span>
  </span>
</button>

{/* TODO Phase 2.5: <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} /> */}
{paletteOpen && (
  <span className="sr-only" role="status">
    Command palette open — full implementation in Phase 2.5
  </span>
)}
</motion.header>
);
  }
