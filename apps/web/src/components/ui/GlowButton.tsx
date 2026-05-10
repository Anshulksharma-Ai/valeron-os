// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/ui/GlowButton.tsx
// PURPOSE: Signature CTA button (Charter II §5, IX §14)
// VARIANTS: primary (violet glow), luxe (gold), ghost (subtle)
// ═══════════════════════════════════════════════════════════════

"use client";

import { forwardRef, type ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { ease, duration } from "@valeron/ui/motion";

type GlowVariant = "primary" | "luxe" | "ghost" | "outline";
type GlowSize = "sm" | "md" | "lg";

interface GlowButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
variant?: GlowVariant;
size?: GlowSize;
isLoading?: boolean;
leftIcon?: ReactNode;
rightIcon?: ReactNode;
children: ReactNode;
}

const SIZE: Record<GlowSize, string> = {
sm: "h-9 px-4 text-sm",
md: "h-11 px-6 text-sm",
lg: "h-14 px-8 text-base",
};

const VARIANT: Record<GlowVariant, string> = {
primary:
"bg-gradient-aurora text-white shadow-glow-violet hover:shadow-[0_0_60px_-8px_rgba(124,58,237,0.7)]",
luxe:
"bg-gradient-luxe text-valeron-obsidian shadow-glow-gold font-semibold",
ghost:
"bg-white/[0.04] text-valeron-platinum border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.14]",
outline:
"bg-transparent text-valeron-platinum border border-valeron-violet/40 hover:border-valeron-violet hover:bg-valeron-violet/10",
};

export const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
(
{
variant = "primary",
size = "md",
isLoading = false,
leftIcon,
rightIcon,
className,
children,
disabled,
...rest
},
ref,
) => {
return (
<motion.button
ref={ref}
disabled={disabled || isLoading}
whileHover={
!disabled && !isLoading
? { scale: 1.02, transition: { duration: duration.fast, ease: ease.luxe } }
: undefined
}
whileTap={!disabled && !isLoading ? { scale: 0.98 } : undefined}
className={cn(
"relative inline-flex items-center justify-center gap-2 rounded-md font-medium",
"transition-all duration-fast ease-luxe",
"disabled:cursor-not-allowed disabled:opacity-50",
SIZE[size],
VARIANT[variant],
className,
)}
{...rest}
>
{isLoading ? (
<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
) : (
<>
{leftIcon ? <span className="shrink-0">{leftIcon}</span> : null}
<span>{children}</span>
{rightIcon ? <span className="shrink-0">{rightIcon}</span> : null}
</>
)}
</motion.button>
);
},
);
GlowButton.displayName = "GlowButton";
