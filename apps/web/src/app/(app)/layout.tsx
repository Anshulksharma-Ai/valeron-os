// ═══════════════════════════════════════════════════════════════
// FILE: apps/web/src/app/(app)/layout.tsx
// PURPOSE: Protected dashboard shell (Charter I §8)
// COMPOSITION: Sidebar + TopBar + main content area
// NOTE: Auth guard added in Phase 3 (services/api integration)
// ═══════════════════════════════════════════════════════════════

import type { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { TopBar } from "@/components/dashboard/TopBar";

export default function AppLayout({ children }: { children: ReactNode }) {
return (
<div className="relative flex min-h-screen">
<Sidebar />
<div className="flex min-w-0 flex-1 flex-col">
<TopBar />
<main className="flex-1 px-6 py-8 md:px-8">
<div className="mx-auto w-full max-w-7xl">{children}</div>
</main>
</div>
</div>
);
}
