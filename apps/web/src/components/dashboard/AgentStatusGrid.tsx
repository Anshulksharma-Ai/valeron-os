"use client";

import { motion } from "framer-motion";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Activity, AlertTriangle, CheckCircle2, PauseCircle } from "lucide-react";

export type AgentStatus = "active" | "idle" | "degraded" | "offline";

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  tasksCompleted: number;
  successRate: number; // 0..1
  avgLatencyMs: number;
  lastActiveAt: string; // ISO
}

interface AgentStatusGridProps {
  agents: Agent[];
  onSelect?: (agent: Agent) => void;
  className?: string;
}

const STATUS_META: Record<
  AgentStatus,
  { label: string; dot: string; ring: string; icon: React.ElementType }
> = {
  active: {
    label: "Active",
    dot: "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]",
    ring: "ring-emerald-400/30",
    icon: CheckCircle2,
  },
  idle: {
    label: "Idle",
    dot: "bg-sky-400",
    ring: "ring-sky-400/20",
    icon: PauseCircle,
  },
  degraded: {
    label: "Degraded",
    dot: "bg-amber-400 animate-pulse",
    ring: "ring-amber-400/30",
    icon: AlertTriangle,
  },
  offline: {
    label: "Offline",
    dot: "bg-zinc-500",
    ring: "ring-zinc-500/20",
    icon: Activity,
  },
};

const fmtRelative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export function AgentStatusGrid({ agents, onSelect, className }: AgentStatusGridProps) {
  return (
    <section
      aria-label="Agent status"
      className={cn(
        "grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {agents.map((agent, i) => {
        const meta = STATUS_META[agent.status];
        const Icon = meta.icon;
        return (
          <motion.button
            key={agent.id}
            type="button"
            onClick={() => onSelect?.(agent)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...motionTokens.transitions.smooth, delay: i * 0.04 }}
            whileHover={{ y: -2 }}
            className={cn(
              "glass-panel text-left rounded-xl p-5 border border-white/10",
              "bg-gradient-to-b from-white/[0.04] to-white/[0.01]",
              "hover:border-white/20 transition-colors ring-1",
              meta.ring,
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} aria-hidden />
                <span className="text-xs font-medium text-white/60">{meta.label}</span>
              </div>
              <Icon className="h-4 w-4 text-white/40" aria-hidden />
            </div>

            <h3 className="mt-3 text-base font-semibold text-white truncate">
              {agent.name}
            </h3>
            <p className="text-xs text-white/50 truncate">{agent.role}</p>

            <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div>
                <dt className="text-white/40">Tasks</dt>
                <dd className="text-white tabular-nums font-medium">
                  {agent.tasksCompleted.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-white/40">Success</dt>
                <dd className="text-white tabular-nums font-medium">
                  {(agent.successRate * 100).toFixed(1)}%
                </dd>
              </div>
              <div>
                <dt className="text-white/40">Latency</dt>
                <dd className="text-white tabular-nums font-medium">
                  {agent.avgLatencyMs}ms
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[11px] text-white/40">
              Last active {fmtRelative(agent.lastActiveAt)}
            </p>
          </motion.button>
        );
      })}
    </section>
  );
}
