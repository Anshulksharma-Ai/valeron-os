"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Range = "7d" | "30d" | "90d" | "12m";

interface RevenuePoint {
  date: string;
  revenue: number;
  forecast?: number;
}

interface RevenueChartProps {
  data: Record<Range, RevenuePoint[]>;
  currency?: string;
  className?: string;
}

const RANGES: { id: Range; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "12m", label: "12M" },
];

const formatCurrency = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: n >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(n);

export function RevenueChart({
  data,
  currency = "USD",
  className,
}: RevenueChartProps) {
  const [range, setRange] = useState<Range>("30d");
  const series = data[range] ?? [];

  const { total, delta } = useMemo(() => {
    if (series.length < 2) return { total: 0, delta: 0 };
    const total = series.reduce((s, p) => s + p.revenue, 0);
    const first = series[0].revenue || 1;
    const last = series[series.length - 1].revenue;
    return { total, delta: ((last - first) / first) * 100 };
  }, [series]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionTokens.transitions.smooth}
      className={cn(
        "glass-panel rounded-2xl p-6 border border-white/10",
        "bg-gradient-to-b from-white/[0.04] to-white/[0.01]",
        className
      )}
      aria-labelledby="revenue-chart-title"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2
            id="revenue-chart-title"
            className="text-sm font-medium text-white/60 tracking-wide uppercase"
          >
            Revenue
          </h2>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-white tabular-nums">
              {formatCurrency(total, currency)}
            </span>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                delta >= 0 ? "text-emerald-400" : "text-rose-400"
              )}
            >
              {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
            </span>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Time range"
          className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-1"
        >
          {RANGES.map((r) => (
            <button
              key={r.id}
              role="tab"
              aria-selected={range === r.id}
              onClick={() => setRange(r.id)}
              className={cn(
                "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                range === r.id
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:text-white"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(99,102,241)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="rgb(99,102,241)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="forecastFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(16,185,129)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="rgb(16,185,129)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatCurrency(v, currency)}
              width={60}
            />
            <Tooltip
              cursor={{ stroke: "rgba(255,255,255,0.15)" }}
              contentStyle={{
                background: "rgba(10,10,12,0.9)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                fontSize: 12,
              }}
              labelStyle={{ color: "rgba(255,255,255,0.6)" }}
              formatter={(v: number) => formatCurrency(v, currency)}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="rgb(129,140,248)"
              strokeWidth={2}
              fill="url(#revFill)"
            />
            <Area
              type="monotone"
              dataKey="forecast"
              stroke="rgb(52,211,153)"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              fill="url(#forecastFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
