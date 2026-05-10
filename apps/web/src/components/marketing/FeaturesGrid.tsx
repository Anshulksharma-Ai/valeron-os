// apps/web/src/components/marketing/FeaturesGrid.tsx
"use client";

import { motion, type Variants } from "framer-motion";
import {
  Brain,
  Workflow,
  ShieldCheck,
  Sparkles,
  LineChart,
  Mic,
  Network,
  Lock,
} from "lucide-react";
import { fadeInUp, staggerContainer } from "@valeron/ui/motion";
import { cn } from "@/lib/utils";

type Feature = {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  accent?: "default" | "gold";
};

const FEATURES: Feature[] = [
  {
    icon: Brain,
    title: "Autonomous Reasoning",
    description:
      "Multi-step planning powered by Gemini Pro and orchestrated through LangGraph. Agents decompose objectives, evaluate trade-offs, and execute without supervision.",
    accent: "gold",
  },
  {
    icon: Network,
    title: "Multi-Agent Orchestration",
    description:
      "Specialized agents collaborate through a deterministic executive layer — sales, content, intelligence, CRM, and voice operating in concert.",
  },
  {
    icon: Workflow,
    title: "Composable Workflows",
    description:
      "Drag, branch, and version production workflows. Every node is observable, replayable, and policy-bound by the constitutional ruleset.",
  },
  {
    icon: LineChart,
    title: "Live Business Intelligence",
    description:
      "Streaming KPIs, lead scoring, and revenue attribution. Decisions surface with full provenance and citation back to source events.",
  },
  {
    icon: Mic,
    title: "Realtime Voice Layer",
    description:
      "Speechmatics-powered transcription with diarization, multilingual support, and automatic task extraction from meetings and calls.",
  },
  {
    icon: Sparkles,
    title: "Multimodal Context",
    description:
      "Documents, screenshots, decks, and images flow into a unified RAG layer. Agents reason across modalities with grounded retrieval.",
  },
  {
    icon: ShieldCheck,
    title: "Enterprise Governance",
    description:
      "Role-based access, audit trails, and constitutional guardrails enforced at the orchestration layer — every action is attributable.",
  },
  {
    icon: Lock,
    title: "Sovereign Deployment",
    description:
      "Self-host on Vultr, AWS, or private infrastructure. Bring your own keys, your own models, your own data residency.",
  },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export function FeaturesGrid() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative w-full py-24 sm:py-32"
    >
      {/* Ambient gradient */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(120,119,198,0.08),_transparent_60%)]"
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
            Platform Capabilities
          </motion.span>

          <motion.h2
            id="features-heading"
            variants={fadeInUp}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          >
            An operating system{" "}
            <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent">
              built for autonomy
            </span>
          </motion.h2>

          <motion.p
            variants={fadeInUp}
            className="mt-5 text-pretty text-lg leading-relaxed text-white/60"
          >
            Eight foundational systems that turn fragmented business operations
            into a single, intelligent workforce.
          </motion.p>
        </motion.div>

        <motion.ul
          role="list"
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-5%" }}
          className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isGold = feature.accent === "gold";

            return (
              <motion.li key={feature.title} variants={cardVariants}>
                <article
                  className={cn(
                    "group relative h-full overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 backdrop-blur-xl transition-all duration-500",
                    "hover:border-white/15 hover:bg-white/[0.04]",
                    "before:absolute before:inset-0 before:-z-10 before:bg-gradient-to-b before:from-white/[0.04] before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 hover:before:opacity-100"
                  )}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "relative mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-500",
                      isGold
                        ? "border-amber-300/20 bg-amber-300/[0.06] text-amber-200 group-hover:border-amber-300/40 group-hover:bg-amber-300/[0.1]"
                        : "border-white/10 bg-white/[0.04] text-white/80 group-hover:border-white/20 group-hover:bg-white/[0.06]"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                    {isGold && (
                      <span className="absolute inset-0 rounded-xl bg-amber-300/10 blur-md transition-opacity duration-500 group-hover:opacity-80" />
                    )}
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">
                    {feature.description}
                  </p>

                  {/* Hover accent line */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute bottom-0 left-6 right-6 h-px origin-left scale-x-0 bg-gradient-to-r transition-transform duration-700 group-hover:scale-x-100",
                      isGold
                        ? "from-amber-300/60 via-amber-200/30 to-transparent"
                        : "from-white/30 via-white/10 to-transparent"
                    )}
                  />
                </article>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}

export default FeaturesGrid;
