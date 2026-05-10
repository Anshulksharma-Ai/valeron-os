// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/layout/AnimatedGradient.tsx
// PURPOSE: Slow ambient mesh-gradient backdrop (Charter VIII §3)
// ═══════════════════════════════════════════════════════════════

"use client";

import { motion } from "framer-motion";
import { ease } from "@valeron/ui/motion";

export function AnimatedGradient() {
return (
<div
aria-hidden="true"
className="pointer-events-none fixed inset-0 z-0 overflow-hidden"

{/* Layer 1 — slow violet/cyan radial drift */}
<motion.div
  className="absolute -top-1/3 -left-1/4 h-[80vh] w-[80vw] rounded-full blur-3xl"
  style={{
    background:
      "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 60%)",
  }}
  animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
  transition={{ duration: 22, repeat: Infinity, ease: ease.luxe }}
/>

{/* Layer 2 — cyan counter-drift */}
<motion.div
  className="absolute -bottom-1/3 -right-1/4 h-[80vh] w-[80vw] rounded-full blur-3xl"
  style={{
    background:
      "radial-gradient(circle, rgba(6,182,212,0.14) 0%, transparent 60%)",
  }}
  animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
  transition={{ duration: 26, repeat: Infinity, ease: ease.luxe }}
/>

{/* Layer 3 — emerald accent */}
<motion.div
  className="absolute top-1/2 left-1/2 h-[50vh] w-[50vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
  style={{
    background:
      "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 60%)",
  }}
  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
  transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
/>

{/* Cinematic noise overlay */}
<div className="absolute inset-0 noise-overlay" />
</div> ); }
