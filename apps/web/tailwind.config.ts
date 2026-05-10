// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/tailwind.config.ts
// PURPOSE: Web-app Tailwind config — extends the Valeron preset
// CHARTER: II (design tokens), VII §13 (path aliases)
// ═══════════════════════════════════════════════════════════════

import type { Config } from "tailwindcss";
import { valeronPreset } from "@valeron/config/tailwind.preset";

const config: Config = {
  presets: [valeronPreset as Config],
  content: [
    "./src/**/*.{ts,tsx,mdx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  plugins: [],
};

export default config;
