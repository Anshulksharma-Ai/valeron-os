// ═══════════════════════════════════════════════════════════════
// FILE: packages/ui/src/motion.ts
// PURPOSE: Canonical Framer Motion tokens (Charter VIII — LOCKED)
// IMPORT VIA: import { ease, duration, fadeUp } from "@valeron/ui/motion"
// ═══════════════════════════════════════════════════════════════

import type { Transition, Variants } from "framer-motion";

/** Charter VIII §3: Easings */
export const ease = {
luxe: [0.22, 1, 0.36, 1] as const, // signature
snap: [0.4, 0, 0.2, 1] as const,
bounce: [0.68, -0.55, 0.265, 1.55] as const,
};

/** Charter VIII §3: Durations (seconds) */
export const duration = {
instant: 0.15,
fast: 0.25,
base: 0.4,
slow: 0.7,
cinema: 1.2,
} as const;

/** Default transition used across the app */
export const transitionLuxe: Transition = {
duration: duration.base,
ease: ease.luxe,
};

/** Charter VIII §4: Page transition */
export const pageTransition: Variants = {
initial: { opacity: 0, y: 8 },
animate: { opacity: 1, y: 0, transition: transitionLuxe },
exit: { opacity: 0, y: -8, transition: { duration: duration.fast, ease: ease.luxe } },
};

/** Common fade-up for sections / cards */
export const fadeUp: Variants = {
initial: { opacity: 0, y: 24 },
animate: { opacity: 1, y: 0, transition: transitionLuxe },
};

/** Charter VIII §5: Stagger container (max 12 children) */
export const staggerContainer: Variants = {
initial: {},
animate: {
transition: {
staggerChildren: 0.06,
delayChildren: 0.1,
},
},
};

/** Charter VIII §6: Hover scale */
export const hoverLift = {
scale: 1.02,
transition: { duration: duration.fast, ease: ease.luxe },
};

/** Charter VIII §9: Glow pulse for ambient elements */
export const glowPulse: Variants = {
animate: {
opacity: [0.4, 0.8, 0.4],
transition: {
duration: 3,
repeat: Infinity,
ease: "easeInOut",
},
},
};
