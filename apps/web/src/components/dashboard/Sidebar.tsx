// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/dashboard/Sidebar.tsx
// PURPOSE: Authenticated app navigation (Charter III §7, IX)
// FEATURES: collapsible, glassmorphism, active route, agent live status
// ═══════════════════════════════════════════════════════════════

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
LayoutDashboard,
Bot,
Workflow,
Users,
Share2,
Mic,
BarChart3,
FileBarChart,
Plug,
Settings,
Sparkles,
ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ease, duration } from "@valeron/ui/motion";

interface NavItem {
href: string;
label: string;
icon: typeof LayoutDashboard;
badge?: string;
}

const PRIMARY_NAV: NavItem[] = [
{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
{ href: "/agents", label: "Agents", icon: Bot, badge: "6" },
{ href: "/workflows", label: "Workflows", icon: Workflow },
{ href: "/crm", label: "CRM", icon: Users },
{ href: "/social", label: "Social", icon: Share2 },
{ href: "/voice", label: "Voice AI", icon: Mic },
];

const INSIGHTS_NAV: NavItem[] = [
{ href: "/analytics", label: "Analytics", icon: BarChart3 },
{ href: "/reports", label: "Reports", icon: FileBarChart },
];

const SYSTEM_NAV: NavItem[] = [
{ href: "/integrations", label: "Integrations", icon: Plug },
{ href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
const pathname = usePathname();
const [collapsed, setCollapsed] = useState(false);

const isActive = (href: string) =>
pathname === href || pathname?.startsWith(${href}/);

const renderItem = (item: NavItem) => {
const Icon = item.icon;
const active = isActive(item.href);
return (
<li key={item.href}>
<Link
href={item.href}
className={cn(
"group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-fast ease-luxe",
active
? "bg-white/[0.06] text-valeron-platinum"
: "text-valeron-silver hover:bg-white/[0.04] hover:text-valeron-platinum",
)}
>
{/* Active indicator */}
{active && (
<motion.span
layoutId="sidebar-active"
className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r-full bg-gradient-aurora"
transition={{ duration: duration.fast, ease: ease.luxe }}
/>
)}
<Icon
size={18}
strokeWidth={1.5}
className={cn(
"shrink-0 transition-colors duration-fast",
active ? "text-valeron-violet" : "text-valeron-silver group-hover:text-valeron-platinum",
)}
/>
{!collapsed && (
<>
<span className="flex-1 truncate">{item.label}</span>
{item.badge ? (
<span className="rounded-full bg-valeron-violet/15 px-2 py-0.5 text-[10px] font-semibold text-valeron-violet">
{item.badge}
</span>
) : null}
</>
)}
</Link>
</li>
);
};

return (
<motion.aside
animate={{ width: collapsed ? 76 : 264 }}
transition={{ duration: duration.base, ease: ease.luxe }}
className="sticky top-0 z-40 hidden h-screen shrink-0 border-r border-white/[0.06] glass-1 lg:flex lg:flex-col"

{/* Brand */}
<div className="flex h-16 items-center gap-2.5 border-b border-white/[0.06] px-5">
  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-gradient-aurora shadow-glow-violet">
    <Sparkles size={16} className="text-white" strokeWidth={2} />
  </span>
  <AnimatePresence>
    {!collapsed && (
      <motion.span
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -8 }}
        transition={{ duration: duration.fast, ease: ease.luxe }}
        className="font-heading text-base font-bold tracking-luxe text-valeron-platinum"
      >
        VALERON <span className="text-valeron-silver">OS</span>
      </motion.span>
    )}
  </AnimatePresence>
</div>

{/* Nav groups */}
<nav className="flex-1 overflow-y-auto py-4">
  <NavGroup label="Workspace" collapsed={collapsed}>
    {PRIMARY_NAV.map(renderItem)}
  </NavGroup>
  <NavGroup label="Insights" collapsed={collapsed}>
    {INSIGHTS_NAV.map(renderItem)}
  </NavGroup>
  <NavGroup label="System" collapsed={collapsed}>
    {SYSTEM_NAV.map(renderItem)}
  </NavGroup>
</nav>

{/* Live agents pulse */}
{!collapsed && (
  <div className="mx-3 mb-3 rounded-md glass-2 p-3">
    <div className="flex items-center gap-2">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-glow-pulse rounded-full bg-valeron-emerald" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-valeron-emerald" />
      </span>
      <span className="text-xs font-medium text-valeron-platinum">
        4 agents active
      </span>
    </div>
    <p className="mt-1 text-[11px] text-valeron-silver">
      Executive · Sales · Content · CRM
    </p>
  </div>
)}

{/* Collapse toggle */}
<button
  type="button"
  onClick={() => setCollapsed((v) => !v)}
  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
  className="flex h-12 items-center justify-center border-t border-white/[0.06] text-valeron-silver transition-colors duration-fast ease-luxe hover:text-valeron-platinum"
>
  <ChevronLeft
    size={16}
    className={cn("transition-transform duration-base ease-luxe", collapsed && "rotate-180")}
  />
</button>
</motion.aside>
);
}

function NavGroup({
label,
collapsed,
children,
}: {
label: string;
collapsed: boolean;
children: React.ReactNode;
}) {
return (
<div className="px-3 pb-4">
{!collapsed && (
<p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-valeron-silver/70">
{label}
</p>
)}
<ul className="flex flex-col gap-0.5">{children}</ul>
</div>
);
}
