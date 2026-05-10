/**
 * @file        apps/web/src/app/(app)/dashboard/page.tsx
 * @module      app/(app)/dashboard
 * @description Executive overview: KPIs, revenue, agent fleet, live activity.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import { KPIGrid } from "@/components/dashboard/KPIGrid";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { AgentStatusGrid } from "@/components/dashboard/AgentStatusGrid";
import { LiveActivityFeed } from "@/components/dashboard/LiveActivityFeed";
import { PageHeader } from "@/components/dashboard/PageHeader";
import {
  getDashboardKPIs,
  getRevenueSeries,
  getAgentFleet,
  getRecentActivity,
} from "@/lib/data/dashboard";

export const metadata: Metadata = {
  title: "Dashboard · VALERON OS",
  description: "Real-time operational overview of the autonomous enterprise.",
};

export const revalidate = 30;

export default async function DashboardPage() {
  const [kpis, revenue, agents, activity] = await Promise.all([
    getDashboardKPIs(),
    getRevenueSeries(),
    getAgentFleet(),
    getRecentActivity({ limit: 12 }),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        eyebrow="Overview"
        title="Operational Command"
        description="Live state of agents, revenue, and enterprise workflows."
      />

      <section aria-label="Key performance indicators">
        <KPIGrid items={kpis} />
      </section>

      <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={revenue} />
        </div>
        <Suspense fallback={null}>
          <LiveActivityFeed events={activity} className="h-full" />
        </Suspense>
      </section>

      <section aria-label="Agent fleet">
        <header className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Agent Fleet</h2>
            <p className="text-sm text-white/50">
              {agents.filter((a) => a.status === "active").length} active ·{" "}
              {agents.length} total
            </p>
          </div>
        </header>
        <AgentStatusGrid agents={agents} />
      </section>
    </div>
  );
    }
