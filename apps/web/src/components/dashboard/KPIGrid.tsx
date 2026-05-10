// apps/web/src/components/dashboard/KPIGrid.tsx
"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Activity, DollarSign, Users, Zap } from "lucide-react";
import { GlassCard } from "@valeron/ui/GlassCard";
import { staggerContainer, fadeUp } from "@valeron/ui/motion";

type KPI = {
  label: string;
  value: string;
  delta: number;
  icon: React.ComponentType<{ className?: string }>;
  spark: number[];
};

const KPIS: KPI[] = [
  { label: "Pipeline Revenue", value: "$4.82M", delta: 12.4, icon: DollarSign, spark: [12, 18, 14, 22, 28, 26, 34, 38] },
  { label: "Active Agents", value: "248", delta: 8.1, icon: Zap, spark: [4, 6, 5, 8, 10, 12, 14, 16] },
  { label: "Workflows / day", value: "12,408", delta: 23.7, icon: Activity, spark: [20, 24, 28, 26, 32, 36, 42, 48] },
  { label: "Active Customers", value: "1,294", delta: -2.3, icon: Users, spark: [40, 38, 36, 39, 35, 34, 33, 32] },
];

function Sparkline({ data, positive }: { data: number[]; positive: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${100 - ((v - min) / range) * 100}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-12">
      <polyline
        points={points}
        fill="none"
        stroke={positive ? "rgb(103, 232, 249)" : "rgb(244, 114, 182)"}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function KPIGrid() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
    >
      {KPIS.map(({ label, value, delta, icon: Icon, spark }) => {
        const positive = delta >= 0;
        return (
          <motion.div key={label} variants={fadeUp}>
            <GlassCard className="p-5">
              <div className="flex items-start justify-between">
                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/70">
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    positive ? "text-cyan-300" : "text-fuchsia-300"
                  }`}
                >
                  {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(delta).toFixed(1)}%
                </span>
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.18em] text-white/45">{label}</p>
              <p className="mt-1 text-3xl font-display text-white">{value}</p>
              <div className="mt-3 -mx-1">
                <Sparkline data={spark} positive={positive} />
              </div>
            </GlassCard>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
