// apps/web/src/components/marketing/PricingTiers.tsx
"use client";

import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";
import { GlassCard } from "@valeron/ui/GlassCard";
import { GlowButton } from "@valeron/ui/GlowButton";
import { staggerContainer, fadeUp } from "@valeron/ui/motion";

type Tier = {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  featured?: boolean;
  executive?: boolean;
};

const TIERS: Tier[] = [
  {
    name: "Operator",
    price: "$49",
    cadence: "/seat / month",
    description: "For lean teams deploying their first AI workforce.",
    features: [
      "5 autonomous agents",
      "Workflow orchestration",
      "Standard integrations",
      "Email + chat support",
    ],
    cta: "Start Free Trial",
  },
  {
    name: "Enterprise",
    price: "$249",
    cadence: "/seat / month",
    description: "For organizations scaling AI across departments.",
    features: [
      "Unlimited agents",
      "Multi-agent reasoning graphs",
      "CRM, sales & analytics suite",
      "SSO, SOC2, audit trails",
      "Dedicated success engineer",
    ],
    cta: "Talk to Sales",
    featured: true,
  },
  {
    name: "Sovereign",
    price: "Custom",
    cadence: "executive tier",
    description: "Private deployment, sovereign data, white-glove ops.",
    features: [
      "Private cloud / on-prem",
      "Custom agent architectures",
      "Founders' direct line",
      "Quarterly strategy reviews",
      "Regulatory & compliance pod",
    ],
    cta: "Request Briefing",
    executive: true,
  },
];

export function PricingTiers() {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative py-32 px-6"
    >
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="text-center mb-20"
        >
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-xs uppercase tracking-[0.2em] text-white/60"
          >
            <Sparkles className="w-3 h-3" /> Pricing
          </motion.span>
          <motion.h2
            id="pricing-heading"
            variants={fadeUp}
            className="mt-6 text-4xl md:text-6xl font-display tracking-tight text-white"
          >
            Built for every scale of ambition.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-5 text-lg text-white/60 max-w-2xl mx-auto"
          >
            From your first deployed agent to a sovereign enterprise workforce.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
        >
          {TIERS.map((tier) => (
            <motion.div key={tier.name} variants={fadeUp}>
              <GlassCard
                className={`relative h-full p-8 flex flex-col ${
                  tier.featured
                    ? "ring-1 ring-cyan-400/40 shadow-[0_0_60px_-20px_rgba(34,211,238,0.5)]"
                    : tier.executive
                    ? "ring-1 ring-amber-300/30 shadow-[0_0_60px_-20px_rgba(252,211,77,0.35)]"
                    : ""
                }`}
              >
                {tier.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] uppercase tracking-[0.25em] rounded-full bg-cyan-400/20 border border-cyan-400/30 text-cyan-200">
                    Most Adopted
                  </span>
                )}
                {tier.executive && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] uppercase tracking-[0.25em] rounded-full bg-amber-300/10 border border-amber-300/30 text-amber-200">
                    Executive
                  </span>
                )}

                <h3 className="text-sm uppercase tracking-[0.2em] text-white/50">
                  {tier.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-5xl font-display text-white">
                    {tier.price}
                  </span>
                  <span className="text-sm text-white/50">{tier.cadence}</span>
                </div>
                <p className="mt-4 text-sm text-white/60 leading-relaxed">
                  {tier.description}
                </p>

                <ul className="mt-8 space-y-3 flex-1">
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-3 text-sm text-white/75"
                    >
                      <Check
                        className={`w-4 h-4 mt-0.5 shrink-0 ${
                          tier.executive ? "text-amber-300" : "text-cyan-300"
                        }`}
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <GlowButton
                    variant={tier.featured ? "primary" : "ghost"}
                    className="w-full justify-center"
                  >
                    {tier.cta}
                  </GlowButton>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
