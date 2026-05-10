// apps/web/src/components/marketing/WorkflowVisualizer.tsx
"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useMemo } from "react";
import { fadeInUp, staggerContainer } from "@valeron/ui/motion";
import { cn } from "@/lib/utils";

type WorkflowNode = {
  id: string;
  label: string;
  sublabel: string;
  x: number; // percentage
  y: number; // percentage
  tone: "executive" | "agent" | "outcome";
};

type WorkflowEdge = {
  from: string;
  to: string;
  delay: number;
};

const NODES: WorkflowNode[] = [
  { id: "trigger", label: "Trigger", sublabel: "Inbound lead", x: 8, y: 50, tone: "outcome" },
  { id: "exec", label: "Executive Agent", sublabel: "Plans & delegates", x: 30, y: 50, tone: "executive" },
  { id: "intel", label: "Intelligence", sublabel: "Enrichment", x: 55, y: 18, tone: "agent" },
  { id: "sales", label: "Sales Agent", sublabel: "Outreach", x: 55, y: 50, tone: "agent" },
  { id: "content", label: "Content Agent", sublabel: "Personalization", x: 55, y: 82, tone: "agent" },
  { id: "crm", label: "CRM Sync", sublabel: "Source of truth", x: 80, y: 34, tone: "outcome" },
  { id: "report", label: "Report", sublabel: "Realtime BI", x: 80, y: 66, tone: "outcome" },
];

const EDGES: WorkflowEdge[] = [
  { from: "trigger", to: "exec", delay: 0 },
  { from: "exec", to: "intel", delay: 0.4 },
  { from: "exec", to: "sales", delay: 0.55 },
  { from: "exec", to: "content", delay: 0.7 },
  { from: "intel", to: "crm", delay: 1.0 },
  { from: "sales", to: "crm", delay: 1.15 },
  { from: "content", to: "report", delay: 1.3 },
  { from: "sales", to: "report", delay: 1.45 },
];

const TONE_CLASSES: Record<WorkflowNode["tone"], string> = {
  executive:
    "border-amber-300/30 bg-amber-300/[0.08] text-amber-100 shadow-[0_0_40px_-10px_rgba(251,191,36,0.35)]",
  agent: "border-white/15 bg-white/[0.04] text-white",
  outcome: "border-white/10 bg-white/[0.02] text-white/80",
};

const pathVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (delay: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] },
      opacity: { duration: 0.4, delay },
    },
  }),
};

const nodeVariants: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  show: (delay: number) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function WorkflowVisualizer() {
  const prefersReducedMotion = useReducedMotion();

  const nodeMap = useMemo(
    () => Object.fromEntries(NODES.map((n) => [n.id, n])),
    []
  );

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="relative w-full py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10%" }}
          className="mx-auto max-w-2xl text-center"
        >
          <motion.span
            variants={fadeInUp}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/60 backdrop-blur"
          >
            <span className="h-1 w-1 rounded-full bg-amber-400/80" />
            Live Orchestration
          </motion.span>

          <motion.h2
            id="workflow-heading"
            variants={fadeInUp}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            One signal.{" "}
            <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent">
              An entire workforce in motion.
            </span>
          </motion.h2>

          <motion.p
            variants={fadeInUp}
            className="mt-5 text-pretty text-lg leading-relaxed text-white/60"
          >
            Every event triggers a deterministic plan. Agents act in parallel,
            outcomes converge in your systems of record.
          </motion.p>
        </motion.div>

        {/* Visualizer */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-16 overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.015] p-4 backdrop-blur-2xl sm:p-8"
        >
          {/* Inner grid texture */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px]"
          />

          <div className="relative aspect-[16/9] w-full">
            {/* SVG edges */}
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="rgba(251, 191, 36, 0.0)" />
                  <stop offset="50%" stopColor="rgba(251, 191, 36, 0.5)" />
                  <stop offset="100%" stopColor="rgba(255, 255, 255, 0.15)" />
                </linearGradient>
              </defs>

              {EDGES.map((edge) => {
                const from = nodeMap[edge.from];
                const to = nodeMap[edge.to];
                if (!from || !to) return null;

                return (
                  <motion.path
                    key={`${edge.from}-${edge.to}`}
                    d={`M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}`}
                    stroke="url(#edge-gradient)"
                    strokeWidth="0.25"
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    custom={prefersReducedMotion ? 0 : edge.delay}
                    variants={pathVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-10%" }}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            {NODES.map((node, index) => (
              <motion.div
                key={node.id}
                custom={prefersReducedMotion ? 0 : index * 0.08}
                variants={nodeVariants}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "-10%" }}
                style={{
                  left: `${node.x}%`,
                  top: `${node.y}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className={cn(
                    "group relative rounded-xl border px-3 py-2 backdrop-blur-xl transition-all duration-500 sm:px-4 sm:py-2.5",
                    TONE_CLASSES[node.tone]
                  )}
                >
                  <div className="text-[10px] font-medium uppercase tracking-[0.14em] opacity-60 sm:text-xs">
                    {node.sublabel}
                  </div>
                  <div className="text-sm font-semibold tracking-tight sm:text-base">
                    {node.label}
                  </div>

                  {node.tone === "executive" && !prefersReducedMotion && (
                    <span
                      aria-hidden
                      className="absolute inset-0 -z-10 rounded-xl bg-amber-300/10 blur-xl"
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/[0.06] pt-6 text-xs text-white/50">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-300/80" />
              Executive layer
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white/60" />
              Specialized agents
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white/30" />
              Systems of record
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default WorkflowVisualizer;
