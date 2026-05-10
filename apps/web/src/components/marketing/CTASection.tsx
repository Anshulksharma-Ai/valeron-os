// apps/web/src/components/marketing/CTASection.tsx
"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GlowButton } from "@valeron/ui/GlowButton";
import { fadeUp, staggerContainer } from "@valeron/ui/motion";

export function CTASection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="relative py-32 px-6 overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.12),transparent_60%)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={staggerContainer}
        className="relative mx-auto max-w-4xl text-center"
      >
        <motion.span
          variants={fadeUp}
          className="inline-block px-4 py-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/5 text-xs uppercase tracking-[0.25em] text-cyan-200/80"
        >
          Deploy your AI workforce
        </motion.span>

        <motion.h2
          id="cta-heading"
          variants={fadeUp}
          className="mt-6 text-5xl md:text-7xl font-display tracking-tight text-white leading-[1.05]"
        >
          The future doesn't wait.
          <br />
          <span className="bg-gradient-to-r from-cyan-200 via-white to-fuchsia-200 bg-clip-text text-transparent">
            Neither should you.
          </span>
        </motion.h2>

        <motion.p
          variants={fadeUp}
          className="mt-6 text-lg text-white/60 max-w-2xl mx-auto"
        >
          Join the enterprises building autonomous operations on VALERON OS.
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <GlowButton variant="primary" className="group">
            Request Early Access
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </GlowButton>
          <GlowButton variant="ghost">Watch the Keynote</GlowButton>
        </motion.div>
      </motion.div>
    </section>
  );
}
