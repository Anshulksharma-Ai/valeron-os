// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/ui/GlassCard.tsx
// PURPOSE: Canonical glass surface (Charter IX §3)
// USAGE: <GlassCard tier="2"><CardHeader/><CardBody/></GlassCard>
// ═══════════════════════════════════════════════════════════════

"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { ease, duration } from "@valeron/ui/motion";

type GlassTier = "1" | "2" | "3";

interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "ref"> {
tier?: GlassTier;
glow?: "violet" | "cyan" | "gold" | "emerald" | "rose" | "none";
interactive?: boolean;
children: ReactNode;
}

const TIER: Record<GlassTier, string> = {
"1": "glass-1",
"2": "glass-2",
"3": "glass-3",
};

const GLOW: Record<NonNullable<GlassCardProps["glow"]>, string> = {
violet: "shadow-glow-violet",
cyan: "shadow-glow-cyan",
gold: "shadow-glow-gold",
emerald: "shadow-glow-emerald",
rose: "shadow-glow-rose",
none: "",
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
(
{
tier = "1",
glow = "none",
interactive = false,
className,
children,
...rest
},
ref,
) => {
return (
<motion.div
ref={ref}
className={cn(
"relative rounded-lg shadow-glass-inner",
TIER[tier],
GLOW[glow],
interactive &&
"transition-all duration-fast ease-luxe hover:border-white/[0.14]",
className,
)}
whileHover={
interactive
? { scale: 1.02, transition: { duration: duration.fast, ease: ease.luxe } }
: undefined
}
{...rest}
>
{children}
</motion.div>
);
},
);
GlassCard.displayName = "GlassCard";

// ─── Sub-components (Charter IX §3 canonical pattern) ──────────

interface SubProps extends HTMLAttributes<HTMLDivElement> {
children: ReactNode;
}

export function CardHeader({ className, children, ...rest }: SubProps) {
return (
<div
className={cn(
"flex items-center justify-between gap-4 px-6 pt-6 pb-4",
className,
)}
{...rest}

{children}
</div> ); }
export function CardBody({ className, children, ...rest }: SubProps) {
return (
<div className={cn("px-6 py-4", className)} {...rest}>
{children}
</div>
);
}

export function CardFooter({ className, children, ...rest }: SubProps) {
return (
<div
className={cn(
"flex items-center justify-between gap-4 px-6 pt-4 pb-6 text-sm text-valeron-silver",
className,
)}
{...rest}

{children}
</div> ); }
export function CardTitle({ className, children, ...rest }: SubProps) {
return (
<h3
className={cn(
"font-heading text-lg font-semibold tracking-luxe text-valeron-platinum",
className,
)}
{...rest}

{children}
</h3> ); }
export function CardSubtitle({ className, children, ...rest }: SubProps) {
return (
<p className={cn("text-sm text-valeron-silver", className)} {...rest}>
{children}
</p>
);
  }
