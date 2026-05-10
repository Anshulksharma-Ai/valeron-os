"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import Image from "next/image";
import { motionTokens } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  avatarUrl?: string;
  logoUrl?: string;
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  autoPlayMs?: number;
  className?: string;
}

export function TestimonialCarousel({
  testimonials,
  autoPlayMs = 7000,
  className,
}: TestimonialCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = testimonials.length;

  const go = useCallback(
    (dir: 1 | -1) => setIndex((i) => (i + dir + total) % total),
    [total]
  );

  useEffect(() => {
    if (paused || total <= 1) return;
    timerRef.current = setInterval(() => go(1), autoPlayMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, autoPlayMs, go, total]);

  if (total === 0) return null;
  const t = testimonials[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "glass-panel relative rounded-2xl border border-white/10",
        "bg-gradient-to-b from-white/[0.04] to-white/[0.01]",
        "p-8 md:p-12 overflow-hidden",
        className
      )}
    >
      <Quote
        className="absolute top-6 right-6 h-16 w-16 text-white/[0.04]"
        aria-hidden
      />

      <AnimatePresence mode="wait">
        <motion.figure
          key={t.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={motionTokens.transitions.smooth}
          className="relative"
        >
          <blockquote className="text-lg md:text-2xl leading-relaxed text-white/90 font-medium max-w-3xl">
            “{t.quote}”
          </blockquote>

          <figcaption className="mt-8 flex items-center gap-4">
            {t.avatarUrl && (
              <Image
                src={t.avatarUrl}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 rounded-full object-cover ring-1 ring-white/10"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-white">{t.author}</div>
              <div className="text-xs text-white/50">
                {t.role} · {t.company}
              </div>
            </div>
            {t.logoUrl && (
              <Image
                src={t.logoUr
