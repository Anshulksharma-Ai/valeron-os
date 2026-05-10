// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/components/layout/ThemeProvider.tsx
// PURPOSE: Theme context (dark-first per Charter II §6)
// NOTE: Light mode is reserved for future work — locked to dark now.
// ═══════════════════════════════════════════════════════════════

"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

type Theme = "dark"; // Charter II §6: dark-first, locked.

interface ThemeContextValue {
theme: Theme;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: "dark" });

export function ThemeProvider({ children }: { children: ReactNode }) {
useEffect(() => {
// Force dark class on <html> until light mode is delivered.
document.documentElement.classList.add("dark");
document.documentElement.style.colorScheme = "dark";
}, []);

return (
<ThemeContext.Provider value={{ theme: "dark" }}>
{children}
</ThemeContext.Provider>
);
}

export function useTheme(): ThemeContextValue {
return useContext(ThemeContext);
}
