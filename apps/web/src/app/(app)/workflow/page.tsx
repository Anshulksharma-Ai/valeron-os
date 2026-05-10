/**
 * @file        apps/web/src/app/(app)/workflow/page.tsx
 * @module      app/(app)/workflow
 * @description Workflow orchestration canvas, runs, and templates.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { WorkflowCanvas } from "@/components/workflow/WorkflowCanvas";
import { WorkflowRunsTable } from "@/components/workflow/WorkflowRunsTable";
import { WorkflowTemplates } from "@/components/workflow/WorkflowTemplates";
import { WorkflowHealth } from "@/components/workflow/WorkflowHealth";
import {
  getWorkflowGraph,
  getWorkflowRuns,
  getWorkflowTemplates,
  getWorkflowHealth,
} from "@/lib/data/workflow";

export const metadata: Metadata = {
  title: "Workflows · VALERON OS",
  description: "Design and operate autonomous multi-agent workflows.",
};

export const revalidate = 30;

export default async function WorkflowPage() {
  const [graph, runs, templates, health] = await Promise.all([
    getWorkflowGraph(),
    getWorkflowRuns({ limit: 20 }),
    getWorkflowTemplates(),
    getWorkflowHealth(),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        eyebrow="Orchestration"
        title="Workflow Studio"
        description="Visual graph of every autonomous process running in production."
        actions={[
          { label: "Import", variant: "ghost", href: "/workflow/import" },
          { label: "New Workflow", variant: "primary", href: "/workflow/new" },
        ]}
      />

      <WorkflowHealth metrics={health} />

      <section
        aria-label="Workflow canvas"
        className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
      >
        <WorkflowCanvas graph={graph} className="h-[560px]" />
      </section>

      <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
        <div className="xl:col-span-2 min-w-0">
          <header className="mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Runs</h2>
            <p className="text-sm text-white/50">
              Execution history with latency and outcome.
            </p>
          </header>
          <WorkflowRunsTable runs={runs} />
        </div>

        <WorkflowTemplates templates={templates} />
      </section>
    </div>
  );
}
