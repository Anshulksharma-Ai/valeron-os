/**
 * @file        apps/web/src/app/(app)/agents/page.tsx
 * @module      app/(app)/agents
 * @description Agent fleet management, deployment, and health observability.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { AgentStatusGrid } from "@/components/dashboard/AgentStatusGrid";
import { AgentFleetMetrics } from "@/components/agents/AgentFleetMetrics";
import { AgentDeploymentTimeline } from "@/components/agents/AgentDeploymentTimeline";
import { AgentRolesPanel } from "@/components/agents/AgentRolesPanel";
import {
  getAgentFleet,
  getAgentMetrics,
  getAgentDeployments,
  getAgentRoles,
} from "@/lib/data/agents";

export const metadata: Metadata = {
  title: "Agents · VALERON OS",
  description: "Manage and observe the autonomous agent fleet.",
};

export const revalidate = 15;

export default async function AgentsPage() {
  const [fleet, metrics, deployments, roles] = await Promise.all([
    getAgentFleet(),
    getAgentMetrics(),
    getAgentDeployments({ limit: 20 }),
    getAgentRoles(),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        eyebrow="Fleet"
        title="Autonomous Agents"
        description="Deploy, monitor, and orchestrate the cognitive workforce."
        actions={[
          { label: "Templates", variant: "ghost", href: "/agents/templates" },
          { label: "Deploy Agent", variant: "primary", href: "/agents/new" },
        ]}
      />

      <AgentFleetMetrics metrics={metrics} />

      <section className="grid gap-6 grid-cols-1 xl:grid-cols-3">
        <div className="xl:col-span-2 min-w-0">
          <header className="mb-4 flex items-end justify-between">
            <h2 className="text-lg font-semibold text-white">Active Fleet</h2>
            <span className="text-xs text-white/40">
              {fleet.length} agents across {roles.length} roles
            </span>
          </header>
          <AgentStatusGrid agents={fleet} />
        </div>

        <AgentRolesPanel roles={roles} />
      </section>

      <section aria-label="Deployment timeline">
        <header className="mb-4">
          <h2 className="text-lg font-semibold text-white">Deployments</h2>
          <p className="text-sm text-white/50">
            Recent provisioning and lifecycle events.
          </p>
        </header>
        <AgentDeploymentTimeline events={deployments} />
      </section>
    </div>
  );
          }
