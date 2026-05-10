/**
 * @file        apps/web/src/app/(app)/crm/page.tsx
 * @module      app/(app)/crm
 * @description Autonomous CRM: pipeline, accounts, agent-driven engagement.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { PipelineBoard } from "@/components/crm/PipelineBoard";
import { AccountsTable } from "@/components/crm/AccountsTable";
import { CRMSummaryStats } from "@/components/crm/CRMSummaryStats";
import { LiveActivityFeed } from "@/components/dashboard/LiveActivityFeed";
import {
  getPipeline,
  getAccounts,
  getCRMStats,
  getCRMActivity,
} from "@/lib/data/crm";

export const metadata: Metadata = {
  title: "CRM · VALERON OS",
  description: "Autonomous customer relationship orchestration.",
};

export const revalidate = 60;

export default async function CRMPage() {
  const [stats, pipeline, accounts, activity] = await Promise.all([
    getCRMStats(),
    getPipeline(),
    getAccounts({ limit: 25 }),
    getCRMActivity({ limit: 10 }),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        eyebrow="Revenue"
        title="Customer Operations"
        description="Pipeline, accounts, and agent-driven engagement in one surface."
        actions={[
          { label: "Import", variant: "ghost", href: "/crm/import" },
          { label: "New Deal", variant: "primary", href: "/crm/deals/new" },
        ]}
      />

      <CRMSummaryStats stats={stats} />

      <section aria-label="Pipeline" className="min-w-0">
        <header className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold text-white">Pipeline</h2>
          <span className="text-xs text-white/40">
            {pipeline.totalValue.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
              notation: "compact",
            })}{" "}
            in flight
          </span>
        </header>
        <PipelineBoard stages={pipeline.stages} />
      </section>

      <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
        <div className="xl:col-span-2 min-w-0">
          <AccountsTable accounts={accounts} />
        </div>
        <LiveActivityFeed events={activity} title="Engagement Stream" />
      </section>
    </div>
  );
           }
