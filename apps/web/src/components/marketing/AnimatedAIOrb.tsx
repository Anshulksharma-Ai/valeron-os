// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/marketing/AnimatedAIOrb.tsx
// PURPOSE: Cinematic hero orb (Charter VIII §2 — three.js permitted here)
// PERF: Pure CSS/SVG — no three.js needed for this composition.
// Three.js variant reserved for /agents workspace visualizer.
// ═══════════════════════════════════════════════════════════════

"use client";

import { motion } from "framer-motion";
import { ease } from "@valeron/ui/motion";

export function AnimatedAIOrb() {
return (
<div
aria-hidden="true"
className="relative mx-auto h-[420px] w-[420px] max-w-full"

{/* Outer slow-rotating ring */}
<motion.div
  className="absolute inset-0 rounded-full border border-valeron-violet/20"
  animate={{ rotate: 360 }}
  transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
  style={{
    background:
      "conic-gradient(from 0deg, transparent 0deg, rgba(124,58,237,0.4) 90deg, transparent 180deg, rgba(6,182,212,0.4) 270deg, transparent 360deg)",
    maskImage:
      "radial-gradient(circle, transparent 58%, black 60%, black 64%, transparent 66%)",
    WebkitMaskImage:
      "radial-gradient(circle, transparent 58%, black 60%, black 64%, transparent 66%)",
  }}
/>

{/* Middle counter-rotating ring */}
<motion.div
  className="absolute inset-8 rounded-full"
  animate={{ rotate: -360 }}
  transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
  style={{
    background:
      "conic-gradient(from 0deg, transparent 0deg, rgba(212,175,55,0.5) 60deg, transparent 120deg, rgba(16,185,129,0.4) 240deg, transparent 300deg)",
    maskImage:
      "radial-gradient(circle, transparent 70%, black 72%, black 74%, transparent 76%)",
    WebkitMaskImage:
      "radial-gradient(circle, transparent 70%, black 72%, black 74%, transparent 76%)",
  }}
/>

{/* Core orb */}
<motion.div
  className="absolute inset-20 rounded-full bg-gradient-aurora shadow-glow-violet"
  animate={{
    scale: [1, 1.06, 1],
    rotate: [0, 90, 180, 270, 360],
  }}
  transition={{
    scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
    rotate: { duration: 24, repeat: Infinity, ease: "linear" },
  }}
  style={{ backgroundSize: "200% 200%" }}
/>

{/* Inner glow */}
<motion.div
  className="absolute inset-32 rounded-full bg-white/30 blur-2xl"
  animate={{ opacity: [0.4, 0.9, 0.4] }}
  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
/>

{/* Floating data nodes (orbiting) */}
{[0, 60, 120, 180, 240, 300].map((angle, i) => (
  <motion.div
    key={angle}
    className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-valeron-cyan shadow-glow-cyan"
    animate={{
      rotate: [angle, angle + 360],
    }}
    transition={{
      duration: 18 + i * 2,
      repeat: Infinity,
      ease: "linear",
    }}
    style={{
      transformOrigin: `0 ${i % 2 === 0 ? "180px" : "210px"}`,
    }}
  />
))}

{/* Ambient outer glow */}
<motion.div
  className="absolute inset-0 rounded-full bg-valeron-violet/20 blur-3xl"
  animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.1, 1] }}
  transition={{ duration: 5, repeat: Infinity, ease: ease.luxe }}
/>
</div> ); }
