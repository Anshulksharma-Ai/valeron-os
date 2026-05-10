// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/layout/FloatingOrbs.tsx
// PURPOSE: Subtle particle orbs that drift behind UI (Charter VIII)
// PERF: 12 orbs max, transform-only animations (60fps target).
// ═══════════════════════════════════════════════════════════════

"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

interface Orb {
id: number;
size: number;
x: number;
y: number;
delay: number;
duration: number;
hue: "violet" | "cyan" | "gold";
}

const HUE_MAP: Record<Orb["hue"], string> = {
violet: "rgba(124,58,237,0.18)",
cyan: "rgba(6,182,212,0.14)",
gold: "rgba(212,175,55,0.10)",
};

export function FloatingOrbs() {
// Charter VIII §11: deterministic seeds for SSR stability
const orbs = useMemo<Orb[]>(() => {
const seed = [
{ x: 12, y: 18, size: 280, hue: "violet" as const },
{ x: 78, y: 12, size: 220, hue: "cyan" as const },
{ x: 42, y: 64, size: 180, hue: "violet" as const },
{ x: 88, y: 72, size: 240, hue: "cyan" as const },
{ x: 22, y: 86, size: 160, hue: "gold" as const },
{ x: 64, y: 38, size: 140, hue: "violet" as const },
{ x: 8, y: 52, size: 200, hue: "cyan" as const },
{ x: 52, y: 8, size: 120, hue: "gold" as const },
];
return seed.map((s, i) => ({
id: i,
...s,
delay: i * 0.8,
duration: 14 + (i % 5) * 2,
}));
}, []);

return (
<div
aria-hidden="true"
className="pointer-events-none fixed inset-0 z-0 overflow-hidden"

{orbs.map((orb) => (
  <motion.div
    key={orb.id}
    className="absolute rounded-full blur-3xl"
    style={{
      width: orb.size,
      height: orb.size,
      left: `${orb.x}%`,
      top: `${orb.y}%`,
      background: `radial-gradient(circle, ${HUE_MAP[orb.hue]} 0%, transparent 70%)`,
    }}
    animate={{
      y: [0, -24, 0],
      x: [0, 12, 0],
      opacity: [0.5, 0.9, 0.5],
    }}
    transition={{
      duration: orb.duration,
      delay: orb.delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
))}
</div> ); }
