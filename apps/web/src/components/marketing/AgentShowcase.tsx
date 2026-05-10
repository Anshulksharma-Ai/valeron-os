// apps/web/src/components/marketing/AgentShowcase.tsx
"use client";

import { motion, type Variants } from "framer-motion";
import { useState } from "react";
import {
  Briefcase,
  Sparkles,
  TrendingUp,
  Users,
  Mic2,
  Crown,
} from "lucide-react";
import { fadeInUp, staggerContainer } from "@valeron/ui/motion";
import { cn } from "@/lib/utils";

type Agent = {
  id: string;
  name: string;
  role: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  capabilities: string[];
  signal: string;
  isExecutive?: boolean;
};

const AGENTS: Agent[] = [
  {
    id: "executive",
    name: "Atlas",
    role: "Executive Agent",
    icon: Crown,
    description:
      "The central orchestrator. Decomposes objectives, delegates to specialized agents, monitors execution, and reconciles outcomes against business goals.",
    capabilities: [
      "Goal decomposition",
      "Agent delegation",
      "Policy enforcement",
      "Outcome reconciliation",
    ],
    signal: "Coordinating 6 active workflows",
    isExecutive: true,
  },
  {
    id: "sales",
    name: "Nova",
    role: "Sales Agent",
    icon: Briefcase,
    description:
      "Handles lead nurturing with sales psychology, objection handling, and adaptive follow-up cadences across WhatsApp, email, and voice.",
    capabilities: [
      "Lead qualification",
      "Objection handling",
      "Multi-channel outreach",
      "Urgency engineering",
    ],
    signal: "47 conversations in flight",
  },
  {
    id: "content",
    name: "Lumen",
    role: "Content Agent",
    icon: Sparkles,
    description:
      "Generates viral-ready captions, reel hooks, hashtag strategies, and full social calendars informed by realtime trend analysis.",
    capabilities: [
      "Hook generation",
      "Trend analysis",
      "Calendar planning",
      "Brand voice tuning",
    ],
    signal: "Drafted 24 pieces today",
  },
  {
    id: "intelligence",
    name: "Oracle",
    role: "Market Intelligence",
    icon: TrendingUp,
    description:
      "Continuous competitor analysis, pricing intelligence, and market forecasting. Produces grounded recommendations with full citation trails.",
    capabilities: [
      "Competitor tracking",
      "Pricing analysis",
      "Trend forecasting",
      "Strategic synthesis",
    ],
    signal: "Monitoring 18 competitors",
  },
  {
    id: "crm",
    name: "Ledger",
    role: "CRM Agent",
    icon: Users,
    description:
      "Maintains your source of truth. Updates lead stages, summarizes interactions, schedules follow-ups, and prevents data drift across systems.",
    capabilities: [
      "Lead stage updates",
      "Interaction summaries",
      "Follow-up scheduling",
      "Data hygiene",
    ],
    signal: "1,284 records synced",
  },
  {
    id: "voice",
    name: "Echo",
    role: "Voice AI Agent",
    icon: Mic2,
    description:
      "Realtime transcription with diarization, multilingual Hindi-English understanding, automatic meeting summaries, and task extraction.",
    capabilities: [
      "Realtime transcription",
      "Speaker diarization",
      "Meeting summaries",
      "Task extraction",
    ],
    signal: "Listening to 3 live calls",
  },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function AgentShowcase() {
  const [activeId, setActiveId] = useState<string>(AGENTS[0].id);
  const activeAgent = AGENTS.find((a) => a.id === activeId) ?? AGENTS[0];
  const ActiveIcon = activeAgent.icon;

  return (
    <section
      id="agents"
      aria-labelledby="agents-heading"
      className="relative w-full py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom,_rgba(251,191,36,0.05),_transparent_50%)]"
      />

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
            The Workforce
          </motion.span>

          <motion.h2
            id="agents-heading"
            variants={fadeInUp}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            Six agents.{" "}
            <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent">
              One coherent workforce.
            </span>
          </motion.h2>

          <motion.p
            variants={fadeInUp}
            className="mt-5 text-pretty text-lg leading-relaxed text-white/60"
          >
            Each agent is purpose-built, constitutionally bound, and orchestrated
            by a deterministic executive layer.
          </motion.p>
        </motion.div>

        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          {/* Agent list */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-5%" }}
            className="lg:col-span-5"
          >
            <ul role="list" className="space-y-2">
              {AGENTS.map((agent) => {
                const Icon = agent.icon;
                const isActive = agent.id === activeId;

                return (
                  <motion.li key={agent.id} variants={cardVariants}>
                    <button
                      type="button"
                      onClick={() => setActiveId(agent.id)}
                      onMouseEnter={() => setActiveId(agent.id)}
                      aria-pressed={isActive}
                      className={cn(
                        "group relative flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-500 backdrop-blur-xl",
                        isActive
                          ? agent.isExecutive
                            ? "border-amber-300/30 bg-amber-300/[0.06]"
                            : "border-white/15 bg-white/[0.04]"
                          : "border-white/[0.06] bg-white/[0.015] hover:border-white/10 hover:bg-white/[0.025]"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border transition-colors duration-500",
                          isActive
                            ? agent.isExecutive
                              ? "border-amber-300/40 bg-amber-300/10 text-amber-200"
                              : "border-white/20 bg-white/[0.06] text-white"
                            : "border-white/10 bg-white/[0.03] text-white/60"
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold tracking-tight text-white">
                            {agent.name}
                          </span>
                          {agent.isExecutive && (
                            <span className="rounded-full border border-amber-300/30 bg-amber-300/[0.08] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-200">
                              Executive
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-white/50">{agent.role}</div>
                      </div>

                      {isActive && (
                        <motion.span
                          layoutId="agent-active-indicator"
                          className={cn(
                            "absolute inset-y-3 left-0 w-0.5 rounded-r-full",
                            agent.isExecutive ? "bg-amber-300" : "bg-white/60"
                          )}
                          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        />
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>

          {/* Active agent detail */}
          <div className="lg:col-span-7">
            <motion.article
              key={activeAgent.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "relative h-full overflow-hidden rounded-3xl border p-8 backdrop-blur-2xl sm:p-10",
                activeAgent.isExecutive
                  ? "border-amber-300/20 bg-gradient-to-br from-amber-300/[0.04] to-white/[0.01]"
                  : "border-white/[0.08] bg-white/[0.02]"
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-2xl border",
                      activeAgent.isExecutive
                        ? "border-amber-300/30 bg-amber-300/[0.08] text-amber-100"
                        : "border-white/15 bg-white/[0.05] text-white"
                    )}
                  >
                    <ActiveIcon className="h-6 w-6" aria-hidden />
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-[0.16em] text-white/50">
                      {activeAgent.role}
                    </div>
                    <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                      {activeAgent.name}
                    </h3>
                  </div>
                </div>

                <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 text-xs text-emerald-300 sm:flex">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  Active
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-white/70">
                {activeAgent.description}
              </p>

              {/* Capabilities */}
              <div className="mt-8">
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
                  Capabilities
                </div>
                <ul role="list" className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeAgent.capabilities.map((capability) => (
                    <li
                      key={capability}
                      className="flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-sm text-white/75"
                    >
                      <span
                        className={cn(
                          "h-1 w-1 flex-shrink-0 rounded-full",
                          activeAgent.isExecutive ? "bg-amber-300" : "bg-white/50"
                        )}
                      />
                      {capability}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Signal */}
              <div className="mt-8 flex items-center gap-3 border-t border-white/[0.06] pt-6">
                <div className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
                  Live Signal
                </div>
                <div className="text-sm font-medium text-white/80">
                  {activeAgent.signal}
                </div>
              </div>
            </motion.article>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AgentShowcase;
