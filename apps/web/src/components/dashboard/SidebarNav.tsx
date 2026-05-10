/**
 * @file        apps/web/src/components/dashboard/SidebarNav.tsx
 * @description Sidebar navigation list with active route highlighting.
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { dashboardNavigation } from "@/config/navigation";
import { useActiveRoute } from "@/hooks/useActiveRoute";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const { isActive } = useActiveRoute();

  return (
    <nav aria-label="Primary" className="flex flex-col gap-6">
      {dashboardNavigation.map((group) => (
        <div key={group.id}>
          {!collapsed && (
            <div className="px-3 mb-2 text-[10px] font-semibold tracking-wider uppercase text-white/30">
              {group.label}
            </div>
          )}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60",
                      active
                        ? "text-white"
                        : "text-white/60 hover:text-white hover:bg-white/[0.04]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active"
                        transition={motionTokens.transitions.smooth}
                        className="absolute inset-0 rounded-lg bg-white/[0.06] ring-1 ring-white/10"
                        aria-hidden
                      />
                    )}
                    <Icon
                      className={cn(
                        "relative h-4 w-4 shrink-0",
                        active ? "text-indigo-300" : "text-white/50"
                      )}
                      aria-hidden
                    />
                    {!collapsed && (
                      <span className="relative flex-1 truncate">{item.label}</span>
                    )}
                    {!collapsed && item.shortcut && (
                      <kbd
                        className={cn(
                          "relative text-[10px] rounded border px-1.5 py-0.5 transition-opacity",
                          active
                            ? "border-white/15 text-white/60"
                            : "border-white/10 text-white/30 opacity-0 group-hover:opacity-100"
                        )}
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
                        }
