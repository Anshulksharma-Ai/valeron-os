// ═══════════════════════════════════════════════════════════════
// FILE: packages/config/tailwind.preset.ts
// PURPOSE: Canonical design tokens (Charter II — LOCKED)
// CONSUMED BY: apps/web/tailwind.config.ts, packages/ui
// ═══════════════════════════════════════════════════════════════

import type { Config } from "tailwindcss";

/**
 * VALERON OS — Tailwind Preset
 * Source of truth for ALL color, spacing, radius, typography tokens.
 * DO NOT inline hex values or arbitrary Tailwind values anywhere
 * downstream (Charter II §7).
 */
export const valeronPreset: Partial<Config> = {
  darkMode: "class",
  theme: {
    extend: {
      // ─── Charter II §1: Color Palette ───────────────────────
      colors: {
        valeron: {
          obsidian: "#0A0A0F",
          onyx: "#14141C",
          graphite: "#1F1F2E",
          platinum: "#E5E5EC",
          silver: "#94949F",
          gold: "#D4AF37",
          violet: "#7C3AED",
          cyan: "#06B6D4",
          emerald: "#10B981",
          rose: "#F43F5E",
          amber: "#F59E0B",
        },
      },

      // ─── Charter II §1: Named Gradients ─────────────────────
      backgroundImage: {
        "gradient-aurora":
          "linear-gradient(135deg, #7C3AED 0%, #06B6D4 50%, #10B981 100%)",
        "gradient-luxe":
          "linear-gradient(135deg, #D4AF37 0%, #E5E5EC 100%)",
        "gradient-obsidian":
          "radial-gradient(ellipse at top, #14141C 0%, #0A0A0F 70%)",
        "gradient-agent":
          "linear-gradient(135deg, #7C3AED 0%, #F43F5E 100%)",
        "gradient-mesh":
          "radial-gradient(at 20% 30%, rgba(124,58,237,0.15) 0px, transparent 50%), radial-gradient(at 80% 20%, rgba(6,182,212,0.12) 0px, transparent 50%), radial-gradient(at 60% 80%, rgba(16,185,129,0.10) 0px, transparent 50%)",
      },

      // ─── Charter II §2: Typography ──────────────────────────
      fontFamily: {
        display: ["var(--font-playfair)", "serif"],
        heading: ["var(--font-satoshi)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      letterSpacing: {
        luxe: "-0.02em",
      },

      // ─── Charter II §3: Spacing Scale ───────────────────────
      // Tailwind defaults already cover 1/2/3/4/6/8/12/16/24/32
      // We only add named extras for clarity
      spacing: {
        "section": "96px",
        "section-lg": "128px",
      },

      // ─── Charter II §4: Radius Scale ────────────────────────
      borderRadius: {
        sm: "6px",
        md: "12px",
        lg: "20px",
        xl: "28px",
      },

      // ─── Charter II §5: Elevation / Glow ────────────────────
      boxShadow: {
        "glow-violet":
          "0 0 40px -8px rgba(124,58,237,0.45)",
        "glow-cyan":
          "0 0 40px -8px rgba(6,182,212,0.45)",
        "glow-gold":
          "0 0 40px -8px rgba(212,175,55,0.35)",
        "glow-emerald":
          "0 0 40px -8px rgba(16,185,129,0.40)",
        "glow-rose":
          "0 0 40px -8px rgba(244,63,94,0.40)",
        "glass-inner":
          "inset 0 1px 0 0 rgba(255,255,255,0.06)",
      },
      backdropBlur: {
        xs: "2px",
      },

      // ─── Charter VIII §3: Motion Durations (CSS) ────────────
      transitionDuration: {
        instant: "150ms",
        fast: "250ms",
        base: "400ms",
        slow: "700ms",
        cinema: "1200ms",
      },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22, 1, 0.36, 1)",
        snap: "cubic-bezier(0.4, 0, 0.2, 1)",
      },

      // ─── Animations ─────────────────────────────────────────
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.8" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "aurora-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "gradient-rotate": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        "aurora-shift": "aurora-shift 12s ease-in-out infinite",
        "gradient-rotate": "gradient-rotate 20s linear infinite",
      },
    },
  },
};

export default valeronPreset;
          
