// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/marketing/MarketingNav.tsx
// PURPOSE: Top navigation for public/marketing pages
// CHARTERS: III §7 (marketing folder), IX (glass surfaces, a11y)
// ═══════════════════════════════════════════════════════════════

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles } from "lucide-react";
import { GlowButton } from "@/components/ui/GlowButton";
import { cn } from "@/lib/utils";
import { ease, duration } from "@valeron/ui/motion";

const NAV_LINKS = [
{ href: "/features", label: "Features" },
{ href: "/enterprise", label: "Enterprise" },
{ href: "/pricing", label: "Pricing" },
{ href: "/about", label: "About" },
] as const;

export function MarketingNav() {
const [scrolled, setScrolled] = useState(false);
const [open, setOpen] = useState(false);

useEffect(() => {
const onScroll = () => setScrolled(window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
return () => window.removeEventListener("scroll", onScroll);
}, []);

return (
<motion.header
initial={{ y: -24, opacity: 0 }}
animate={{ y: 0, opacity: 1 }}
transition={{ duration: duration.slow, ease: ease.luxe }}
className={cn(
"fixed inset-x-0 top-0 z-50 transition-all duration-base ease-luxe",
scrolled ? "py-3" : "py-5",
)}

<div className="container-luxe">
  <nav
    className={cn(
      "flex items-center justify-between rounded-lg px-5 py-3 transition-all duration-base ease-luxe",
      scrolled ? "glass-2 shadow-glow-violet/0" : "glass-1",
    )}
  >
    {/* Logo */}
    <Link
      href="/"
      className="group flex items-center gap-2.5"
      aria-label="Valeron OS home"
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-md bg-gradient-aurora shadow-glow-violet">
        <Sparkles size={18} className="text-white" strokeWidth={2} />
      </span>
      <span className="font-heading text-lg font-bold tracking-luxe text-valeron-platinum">
        VALERON
        <span className="ml-1 text-valeron-silver">OS</span>
      </span>
    </Link>

    {/* Desktop links */}
    <ul className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="rounded-sm px-4 py-2 text-sm text-valeron-silver transition-colors duration-fast ease-luxe hover:text-valeron-platinum"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>

    {/* Desktop CTA */}
    <div className="hidden items-center gap-3 md:flex">
      <Link
        href="/login"
        className="text-sm text-valeron-silver transition-colors duration-fast ease-luxe hover:text-valeron-platinum"
      >
        Sign in
      </Link>
      <GlowButton size="sm" variant="primary">
        Launch OS
      </GlowButton>
    </div>

    {/* Mobile toggle */}
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-label="Toggle menu"
      aria-expanded={open}
      className="grid h-10 w-10 place-items-center rounded-md text-valeron-platinum md:hidden"
    >
      {open ? <X size={20} /> : <Menu size={20} />}
    </button>
  </nav>

  {/* Mobile menu */}
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: duration.fast, ease: ease.luxe }}
        className="mt-2 overflow-hidden rounded-lg glass-2 md:hidden"
      >
        <ul className="flex flex-col p-2">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-sm px-4 py-3 text-sm text-valeron-silver transition-colors duration-fast ease-luxe hover:bg-white/[0.04] hover:text-valeron-platinum"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 border-t border-white/[0.06] p-3">
            <GlowButton size="md" variant="primary" className="w-full">
              Launch OS
            </GlowButton>
          </li>
        </ul>
      </motion.div>
    )}
  </AnimatePresence>
</div>
</motion.header>
);
  }
