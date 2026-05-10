/**
 * @file        apps/web/src/app/(app)/analytics/page.tsx
 * @module      app/(app)/analytics
 * @description Cross-domain analytics: revenue, retention, agent productivity.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { KPIGrid } from "@/components/dashboard/KPIGrid";
import { CohortHeatmap } from "@/components/analytics/CohortHeatmap";
import { FunnelChart } from "@/components/analytics/FunnelChart";
import { TopSegmentsTable } from "@/components/analytics/TopSegmentsTable";
import { AnalyticsRangeProvider } from "@/components/analytics/AnalyticsRangeProvider";
import {
  getAnalyticsKPIs,
  getRevenueSeries,
  getCohortRetention,
  getConversionFunnel,
  getTopSegments,
} from "@/lib/data/analytics";

export const metadata: Metadata = {
  title: "Analytics · VALERON OS",
  description: "Cinematic analytics across the autonomous enterprise.",
};

export const revalidate = 60;

export default async function AnalyticsPage() {
  const [kpis, revenue, cohorts, funnel, segments] = await Promise.all([
    getAnalyticsKPIs(),
    getRevenueSeries(),
    getCohortRetention(),
    getConversionFunnel(),
    getTopSegments({ limit: 8 }),
  ]);

  return (
    <AnalyticsRangeProvider>
      <div className="flex flex-col gap-8 pb-12">
        <PageHeader
          eyebrow="Intelligence"
          title="Analytics"
          description="Unified telemetry across revenue, retention, and agents."
          actions={[
            { label: "Export", variant: "ghost", href: "/analytics/export" },
          ]}
        />

        <KPIGrid items={kpis} />

        <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
          <div className="xl:col-span-2 min-w-0">
            <RevenueChart data={revenue} />
          </div>
          <FunnelChart steps={funnel} />
        </section>

        <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
          <div className="xl:col-span-2 min-w-0">
            <CohortHeatmap cohorts={cohorts} />
          </div>
          <TopSegmentsTable segments={segments} />
        </section>
      </div>
    </AnalyticsRangeProvider>
  );
}
