// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/marketing/HeroSection.tsx
// PURPOSE: Cinematic hero (Charter VIII §12 — cinematic moment)
// HEADLINE: "Meet Your Autonomous AI Workforce."
// ═══════════════════════════════════════════════════════════════

"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { AnimatedAIOrb } from "./AnimatedAIOrb";
import { ease, duration, staggerContainer, fadeUp } from "@valeron/ui/motion";

const TRUST_BADGES = [
"Real Estate", "Luxury Brands", "Startups", "Enterprise Teams",
] as const;

export function HeroSection() {
return (
<section className="relative overflow-hidden pt-32 pb-24 md:pt-40 md:pb-32">
<div className="container-luxe relative">
<motion.div
variants={staggerContainer}
initial="initial"
animate="animate"
className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2"
>
{/* Left — copy /}
<div className="relative z-10">
{/ Eyebrow */}
<motion.div
variants={fadeUp}
className="inline-flex items-center gap-2 rounded-full glass-2 px-4 py-1.5"
>
<Sparkles size={14} className="text-valeron-gold" />
<span className="text-xs font-medium tracking-wide text-valeron-platinum">
Milan AI Week 2026 · AI Agent Olympics
</span>
</motion.div>

      {/* Headline */}
      <motion.h1
        variants={fadeUp}
        className="mt-6 font-heading"
      >
        Meet Your{" "}
        <span className="text-gradient-aurora">Autonomous</span>
        <br />
        AI Workforce.
      </motion.h1>

      {/* Sub */}
      <motion.p
        variants={fadeUp}
        className="mt-6 max-w-xl text-lg leading-relaxed text-valeron-silver md:text-xl"
      >
        VALERON OS transforms modern businesses with intelligent
        autonomous agents that <span className="text-valeron-platinum">think</span>,{" "}
        <span className="text-valeron-platinum">execute</span>, and{" "}
        <span className="text-valeron-platinum">grow your company</span>{" "}
        automatically.
      </motion.p>

      {/* CTAs */}
      <motion.div
        variants={fadeUp}
        className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center"
      >
        <GlowButton size="lg" variant="primary" rightIcon={<ArrowRight size={18} />}>
          Launch Your Workforce
        </GlowButton>
        <GlowButton size="lg" variant="ghost" leftIcon={<Play size={16} />}>
          Watch the Demo
        </GlowButton>
      </motion.div>

      {/* Trust */}
      <motion.div variants={fadeUp} className="mt-12">
        <p className="text-xs uppercase tracking-[0.2em] text-valeron-silver/70">
          Built for
        </p>
        <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
          {TRUST_BADGES.map((label) => (
            <li
              key={label}
              className="text-sm font-medium text-valeron-silver"
            >
              {label}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>

    {/* Right — orb */}
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: duration.cinema, ease: ease.luxe, delay: 0.3 }}
      className="relative flex items-center justify-center"
    >
      <AnimatedAIOrb />
    </motion.div>
  </motion.div>

  {/* Stat strip below hero */}
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: duration.slow, ease: ease.luxe, delay: 0.8 }}
    className="mt-24 grid grid-cols-2 gap-px overflow-hidden rounded-lg glass-1 md:grid-cols-4"
  >
    {[
      { value: "6", label: "AI Agents" },
      { value: "24/7", label: "Autonomous Execution" },
      { value: "55+", label: "Languages Supported" },
      { value: "∞", label: "Workflows Possible" },
    ].map((stat) => (
      <div
        key={stat.label}
        className="bg-valeron-obsidian/60 px-6 py-8 text-center"
      >
        <div className="font-heading text-3xl font-bold text-gradient-aurora md:text-4xl">
          {stat.value}
        </div>
        <div className="mt-1 text-xs uppercase tracking-[0.2em] text-valeron-silver">
          {stat.label}
        </div>
      </div>
    ))}
  </motion.div>
</div>
</section> ); }
