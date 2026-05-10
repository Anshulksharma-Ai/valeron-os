// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/app/layout.tsx
// PURPOSE: Root layout — fonts, providers, global ambient effects
// CHARTERS: I §8, II §2 (typography), VIII (motion), IX (UI)
// ═══════════════════════════════════════════════════════════════

import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { AnimatedGradient } from "@/components/layout/AnimatedGradient";
import { FloatingOrbs } from "@/components/layout/FloatingOrbs";
import { cn } from "@/lib/utils";
import "./globals.css";

// ─── Charter II §2: Typography stack ───────────────────────────
const inter = Inter({
subsets: ["latin"],
variable: "--font-inter",
display: "swap",
});

const playfair = Playfair_Display({
subsets: ["latin"],
variable: "--font-playfair",
display: "swap",
});

const jetbrains = JetBrains_Mono({
subsets: ["latin"],
variable: "--font-jetbrains",
display: "swap",
});

// Satoshi is a custom local font (place files in apps/web/public/fonts/)
const satoshi = localFont({
src: [
{ path: "../../public/fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
{ path: "../../public/fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
{ path: "../../public/fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
{ path: "../../public/fonts/Satoshi-Black.woff2", weight: "900", style: "normal" },
],
variable: "--font-satoshi",
display: "swap",
});

// ─── SEO ───────────────────────────────────────────────────────
export const metadata: Metadata = {
title: {
default: "VALERON OS — Your Autonomous AI Workforce",
template: "%s · VALERON OS",
},
description:
"VALERON OS transforms modern businesses with intelligent autonomous agents that think, execute, and grow your company automatically.",
keywords: [
"AI agents", "autonomous AI", "enterprise AI", "AI workforce",
"Valeron Group", "Anshul Kumar Sharma", "AI operating system",
],
authors: [{ name: "Anshul Kumar Sharma", url: "https://instagram.com/anshulksharma.lux" }],
creator: "Valeron Group",
metadataBase: new URL("https://valeron.ai"),
openGraph: {
title: "VALERON OS — Your Autonomous AI Workforce",
description: "AI Employees for Modern Businesses.",
url: "https://valeron.ai",
siteName: "VALERON OS",
type: "website",
locale: "en_US",
},
twitter: {
card: "summary_large_image",
title: "VALERON OS",
description: "Your Autonomous AI Workforce.",
},
};

export const viewport: Viewport = {
themeColor: "#0A0A0F",
width: "device-width",
initialScale: 1,
};

// ─── Layout ────────────────────────────────────────────────────
export default function RootLayout({
children,
}: {
children: React.ReactNode;
}) {
return (
<html
lang="en"
suppressHydrationWarning
className={cn(
inter.variable,
playfair.variable,
jetbrains.variable,
satoshi.variable,
)}

<body className="relative min-h-screen overflow-x-hidden bg-valeron-obsidian font-sans text-valeron-platinum">
  <ThemeProvider>
    {/* Ambient cinematic backdrop (Charter VIII) */}
    <AnimatedGradient />
    <FloatingOrbs />

    {/* App content */}
    <div className="relative z-10">{children}</div>
  </ThemeProvider>
</body>
</html> ); }
