// apps/web/src/components/dashboard/LiveActivityFeed.tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlassCard } from "@valeron/ui/GlassCard";

type Event = {
  id: string;
  agent: string;
  action: string;
  target: string;
  status: "success" | "running" | "warn";
  ts: string;
};

const SEED: Omit<Event, "id" | "ts">[] = [
  { agent: "Atlas", action: "closed deal", target: "Helix Capital — $182k", status: "success" },
  { agent: "Orion", action: "drafted proposal", target: "Northwind Energy", status: "running" },
  { agent: "Vega", action: "synced CRM", target: "HubSpot · 1,204 records", status: "success" },
  { agent: "Lyra", action: "flagged churn risk", target: "Acme Robotics", status: "warn" },
  { agent: "Nova", action: "generated forecast", target: "Q2 EMEA", status: "success" },
  { agent: "Kepler", action: "scheduled meeting", target: "CFO · BlackRock", status: "running" },
];

const STATUS_STYLES: Record<Event["status"], string> = {
  success: "bg-cyan-300",
  running: "bg-amber-300 animate-pulse",
  warn: "bg-fuchsia-400",
};

export function LiveActivityFeed() {
  const [events, setEvents] = useState<Event[]>(() =>
    SEED.slice(0, 5).map((e, i) => ({
      ...e,
      id: `${Date.now()}-${i}`,
      ts: relative(i * 12),
    }))
  );

  useEffect(() => {
    const t = setInterval(() => {
      const seed = SEED[Math.floor(Math.random() * SEED.length)];
      setEvents((prev) =>
        [{ ...seed, id: crypto.randomUUID(), ts: "just now" }, ...prev].slice(0, 8)
      );
    }, 4200);
    return () => clearInterval(t);
  }, []);

  return (
    <GlassCard className="p-6 h-full">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm uppercase tracking-[0.2em] text-white/50">Live Activity</h3>
          <p className="mt-1 text-base font-display text-white">Workforce telemetry</p>
        </div>
        <span className="inline-flex items-center gap-2 text-xs text-cyan-300">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
          streaming
        </span>
      </div>

      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {events.map((e) => (
            <motion.li
              key={e.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start gap-3 p-3 rounded-lg border border-white/5 bg-white/[0.02]"
            >
              <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${STATUS_STYLES[e.status]}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white/85 truncate">
                  <span className="font-medium text-white">{e.agent}</span>{" "}
                  <span className="text-white/55">{e.action}</span>{
