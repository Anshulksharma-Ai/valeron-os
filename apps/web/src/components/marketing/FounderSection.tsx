// apps/web/src/components/marketing/FounderSection.tsx
"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Instagram } from "lucide-react";
import { GlassCard } from "@valeron/ui/GlassCard";
import { staggerContainer, fadeUp } from "@valeron/ui/motion";

export function FounderSection() {
  return (
    <section
      id="founder"
      aria-labelledby="founder-heading"
      className="relative py-32 px-6 overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(252,211,77,0.06),transparent_60%)]"
      />

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
        className="relative mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-5 gap-12 items-center"
      >
        <motion.div variants={fadeUp} className="lg:col-span-2">
          <GlassCard className="relative aspect-[4/5] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-300/10 via-transparent to-cyan-400/10" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-40 h-40 rounded-full bg-gradient-to-br from-amber-200/30 to-cyan-300/20 backdrop-blur-xl border border-white/10 flex items-center justify-center text-5xl font-display text-white/90">
                AKS
              </div>
            </div>
            <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-xs uppercase tracking-[0.25em] text-amber-200/80">
                Founder & Architect
              </p>
              <p className="mt-1 text-xl font-display text-white">
                Anshul Kumar Sharma
              </p>
            </div>
          </GlassCard>
        </motion.div>

        <div className="lg:col-span-3 space-y-6">
          <motion.span
            variants={fadeUp}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-300/20 bg-amber-300/5 text-xs uppercase tracking-[0.2em] text-amber-200/80"
          >
            From the Founder
          </motion.span>

          <motion.h2
            id="founder-heading"
            variants={fadeUp}
            className="text-4xl md:text-5xl font-display tracking-tight text-white leading-tight"
          >
            We're not building a chatbot.
            <br />
            <span className="bg-gradient-to-r from-amber-200 to-amber-400 bg-clip-text text-transparent">
              We're building the workforce of 2030.
            </span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="text-lg text-white/65 leading-relaxed"
          >
            VALERON OS is the operating layer for autonomous enterprises. A
            cinematic, sovereign system where AI agents reason, plan, and
            execute across sales, operations, analytics, and intelligence —
            with the precision of an executive team and the scale of software.
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="text-base text-white/55 leading-relaxed"
          >
            This is the foundation we're presenting at Milan AI Week 2026 — a
            glimpse of how enterprise software will feel for the next decade.
          </motion.p>

          <motion.div variants={fadeUp} className="flex items-center gap-4 pt-4">
            <a
              href="https://instagram.com/anshulksharma.lux"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-sm text-white/80 hover:text-white hover:border-white/20 transition"
            >
              <Instagram className="w-4 h-4" />
              @anshulksharma.lux
            </a>
            <span className="text-xs uppercase tracking-[0.25em] text-white/40">
              Valeron Group
            </span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
