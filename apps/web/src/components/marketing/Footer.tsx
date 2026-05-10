// apps/web/src/components/marketing/Footer.tsx
"use client";

import Link from "next/link";
import { Instagram, Github } from "lucide-react";

const NAV = {
  Product: ["Features", "Workflows", "Agents", "Pricing"],
  Company: ["Founder", "Manifesto", "Press", "Careers"],
  Resources: ["Documentation", "Constitution", "Changelog", "Status"],
  Legal: ["Privacy", "Terms", "Security", "DPA"],
};

export function Footer() {
  return (
    <footer
      aria-labelledby="footer-heading"
      className="relative border-t border-white/5 bg-black/40 backdrop-blur-2xl"
    >
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10">
          <div className="col-span-2">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-300 to-fuchsia-400 shadow-[0_0_20px_-4px_rgba(34,211,238,0.6)]" />
              <span className="font-display text-xl tracking-tight text-white">
                VALERON OS
              </span>
            </Link>
            <p className="mt-4 text-sm text-white/55 max-w-xs leading-relaxed">
              Your autonomous AI workforce. A cinematic enterprise operating
              system by Valeron Group.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://instagram.com/anshulksharma.lux"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white/70 hover:text-white hover:border-white/20 transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://github.com/Anshulksharma-Ai/valeron-os"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white/70 hover:text-white hover:border-white/20 transition"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {Object.entries(NAV).map(([heading, items]) => (
            <div key={heading}>
              <h3 className="text-xs uppercase tracking-[0.25em] text-white/40">
                {heading}
              </h3>
              <ul className="mt-4 space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <Link
                      href="#"
                      className="text-sm text-white/70 hover:text-white transition"
                    >
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} Valeron Group. All rights reserved.
          </p>
          <p className="text-xs text-white/40 tracking-wide">
            Crafted for AI Agent Olympics — Milan AI Week 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
