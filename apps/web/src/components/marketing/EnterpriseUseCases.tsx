// apps/web/src/components/marketing/EnterpriseUseCases.tsx
"use client";

import { motion, type Variants } from "framer-motion";
import {
  Building2,
  Gem,
  Rocket,
  Megaphone,
  ArrowUpRight,
} from "lucide-react";
import { fadeInUp, staggerContainer } from "@valeron/ui/motion";
import { cn } from "@/lib/utils";

type UseCase = {
  id: string;
  industry: string;
  icon: React.ComponentType<{ className?: string }>;
  headline: string;
  scenario: string;
  outcomes: { label: string; value: string }[];
  span?: "default" | "wide";
  accent?: "default" | "gold";
};

const USE_CASES: UseCase[] = [
  {
    id: "real-estate",
    industry: "Real Estate",
    icon: Building2,
    headline: "From inquiry to site visit — autonomously.",
    scenario:
      "Inbound leads are qualified, enriched, and nurtured across WhatsApp and email. Site visits are scheduled, brokers are briefed, and CRM stays clean — without a single manual touch.",
    outcomes: [
      { label: "Response time", value: "< 30s" },
      { label: "Lead-to-visit conversion", value: "+47%" },
      { label: "Manual follow-ups", value: "−92%" },
    ],
    span: "wide",
    accent: "gold",
  },
  {
    id: "luxury",
    industry: "Luxury Brands",
    icon: Gem,
    headline: "White-glove, at scale.",
    scenario:
      "Personalized concierge across every channel — preserving brand voice while operating 24/7 across timezones.",
    outcomes: [
      { label: "Engagement rate", value: "+3.2x" },
      { label: "Avg. response", value: "Instant" },
    ],
  },
  {
    id: "startup",
    industry: "Startups",
    icon: Rocket,
    headline: "A go-to-market team in a single license.",
    scenario:
      "Sales, content, intelligence, and CRM — all running from day one. Replace a five-person ops team with one operating system.",
    outcomes: [
      { label: "Time to first deal", value: "−68%" },
      { label: "Headcount avoided", value: "5+" },
    ],
  },
  {
    id: "agency",
    industry: "Marketing Agencies",
    icon: Megaphone,
    headline: "Run more accounts without scaling cost.",
    scenario:
      "Content, scheduling, reporting, and competitor intelligence delivered per-client. White-labeled, branded, and accountable.",
    outcomes: [
      { label: "Accounts per strategist", value: "3.4x" },
      { label: "Content throughput", value: "+210%" },
      { label: "Reporting overhead", value: "−85%" },
    ],
    span: "wide",
  },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

export function EnterpriseUseCases() {
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-heading"
      className="relative w-full py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10%" }}
          className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div className="max-w-2xl">
            <motion.span
              variants={fadeInUp}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/60 backdrop-blur"
            >
              <span className="h-1 w-1 rounded-full bg-amber-400/80" />
              Enterprise Use Cases
            </motion.span>

            <motion.h2
              id="use-cases-heading"
              variants={fadeInUp}
              className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            >
              Built for the way{" "}
              <span className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-300 bg-clip-text text-transparent">
                modern businesses operate.
              </span>
            </motion.h2>
          </div>

          <motion.p
            variants={fadeInUp}
            className="max-w-md text-pretty text-base leading-relaxed text-white/60"
          >
            Verticalized intelligence with measurable outcomes. Every deployment
            is observable, attributable, and tuned to your domain.
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-5%" }}
          className="mt-16 grid grid-cols-1 gap-5 lg:grid-cols-3"
        >
          {USE_CASES.map((useCase) => {
            const Icon = useCase.icon;
            const isWide = useCase.span === "wide";
            const isGold = useCase.accent === "gold";

            return (
              <motion.article
                key={useCase.id}
                variants={cardVariants}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-3xl border p-7 backdrop-blur-2xl transition-all duration-500 sm:p-9",
                  "hover:-translate-y-0.5",
                  isGold
                    ? "border-amber-300/20 bg-gradient-to-br from-amber-300/[0.05] via-white/[0.015] to-transparent hover:border-amber-300/30"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.03]",
                  isWide && "lg:col-span-2"
                )}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-500",
                        isGold
                          ? "border-amber-300/30 bg-amber-300/[0.08] text-amber-100"
                          : "border-white/12 bg-white/[0.04] text-white/85"
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden />
                    </div>
                    <div className="text-xs font-medium uppercase tracking-[0.18em] text-white/55">
                      {useCase.industry}
                    </div>
                  </div>

                  <ArrowUpRight
                    className="h-4 w-4 text-white/30 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white/70"
                    aria-hidden
                  />
                </div>

                {/* Body */}
                <h3 className="mt-7 text-balance text-2xl font-semibold tracking-tight text-white sm:text-[1.65rem] sm:leading-tight">
                  {useCase.headline}
                </h3>

                <p className="mt-4 text-pretty text-sm leading-relaxed text-white/60">
                  {useCase.scenario}
                </p>

                {/* Outcomes */}
                <dl
                  className={cn(
                    "mt-auto grid gap-x-6 gap-y-4 border-t border-white/[0.06] pt-6",
                    isWide
                      ? "grid-cols-3 sm:gap-x-8"
                      : "grid-cols-2",
                    "mt-8"
                  )}
                >
                  {useCase.outcomes.map((outcome) => (
                    <div key={outcome.label}>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/45">
                        {outcome.label}
                      </dt>
                      <dd
                        className={cn(
                          "mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl",
                          isGold
                            ? "bg-gradient-to-r from-amber-100 to-amber-300 bg-clip-text text-transparent"
                            : "text-white"
                        )}
                      >
                        {outcome.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Hover sheen */}
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r opacity-0 transition-opacity duration-700 group-hover:opacity-100",
                    isGold
                      ? "from-transparent via-amber-300/40 to-transparent"
                      : "from-transparent via-white/30 to-transparent"
                  )}
                />
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export default EnterpriseUseCases;
