"use client";

import {
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, CornerDownLeft } from "lucide-react";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group?: string;
  keywords?: string[];
  shortcut?: string[];
  perform: () => void;
}

interface CommandPaletteProps {
  items: CommandItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ items, open, onOpenChange }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global ⌘K / Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent | any) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => {
      const hay = [i.label, i.hint, i.group, ...(i.keywords ?? [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    filtered.forEach((i) => {
      const g = i.group ?? "General";
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(i);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const flat = filtered;

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((a) => Math.min(a + 1, flat.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => Math.max(a - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        flat[active]?.perform();
        onOpenChange(false);
      }
    },
    [flat, active, onOpenChange]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={motionTokens.transitions.fast}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
            aria-hidden
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={motionTokens.transitions.smooth}
            className={cn(
              "relative w-full max-w-xl rounded-2xl overflow-hidden",
              "glass-panel border border-white/10",
              "bg-zinc-950/80 shadow-2xl"
            )}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Search className="h-4 w-4 text-white/40" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Type a command or search…"
                className="flex-1 bg-transparent outline-none text-white placeholder:text-white/30 text-sm"
                aria-label="Search commands"
              />
              <kbd className="text-[10px] text-white/40 border border-white/10 rounded px-1.5 py-0.5">
                ESC
              </kbd>
            </div>

            <div role="listbox" className="max-h-80 overflow-y-auto py-2">
              {flat.length === 0 && (
                <p className="px-4 py-6 text-center text-sm text-white/40">
                  No results for &ldquo;{query}&rdquo;
                </p>
              )}
              {grouped.map(([group, list]) => (
                <div key={group} className="mb-1">
                  <div className="px-4 pt-2 pb-1 text-[10px] uppercase tracking-wider text-white/30">
                    {group}
                  </div>
                  {list.map((item) => {
                    const idx = flat.indexOf(item);
                    const isActive = idx === active;
                    return (
                      <button
                        key={item.id}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActive(idx)}
                        onClick={() => {
                          item.perform();
                          onOpenChange(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between gap-3 px-4 py-2 text-left text-sm",
                          isActive ? "bg-white/[0.06] text-white" : "text-white/70"
                        )}
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="truncate">{item.label}</span>
                          {item.hint && (
                            <span className="text-xs text-white/40 truncate">
                              {item.hint}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {item.shortcut?.map((k) => (
                            <kbd
                              key={k}
                              className="text-[10px] text-white/50 border border-white/10 rounded px-1.5 py-0.5"
                            >
                              {k}
                            </kbd>
                          ))}
                          {isActive && (
                            <CornerDownLeft className="h-3.5 w-3.5 text-white/40 ml-1" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-4 py-2 border-t border-white/10 text-[11px] text-white/40">
              <span>↑ ↓ navigate · ↵ select</span>
              <span>⌘K to toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
     }
