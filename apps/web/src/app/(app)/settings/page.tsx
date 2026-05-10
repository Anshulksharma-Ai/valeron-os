/**
 * @file        apps/web/src/app/(app)/settings/page.tsx
 * @module      app/(app)/settings
 * @description Workspace settings: profile, team, security, billing, integrations.
 * @owner       Frontend Platform
 * @stability   stable
 */

import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { SettingsNav } from "@/components/settings/SettingsNav";
import { ProfileSection } from "@/components/settings/ProfileSection";
import { WorkspaceSection } from "@/components/settings/WorkspaceSection";
import { SecuritySection } from "@/components/settings/SecuritySection";
import { BillingSection } from "@/components/settings/BillingSection";
import { IntegrationsSection } from "@/components/settings/IntegrationsSection";
import { DangerZoneSection } from "@/components/settings/DangerZoneSection";
import {
  getCurrentUser,
  getWorkspace,
  getBilling,
  getIntegrations,
} from "@/lib/data/settings";

export const metadata: Metadata = {
  title: "Settings · VALERON OS",
  description: "Workspace, security, billing, and integration controls.",
};

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [user, workspace, billing, integrations] = await Promise.all([
    getCurrentUser(),
    getWorkspace(),
    getBilling(),
    getIntegrations(),
  ]);

  return (
    <div className="flex flex-col gap-8 pb-12">
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Manage your workspace, identity, and platform integrations."
      />

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SettingsNav
            sections={[
              { id: "profile", label: "Profile" },
              { id: "workspace", label: "Workspace" },
              { id: "security", label: "Security" },
              { id: "billing", label: "Billing" },
              { id: "integrations", label: "Integrations" },
              { id: "danger", label: "Danger Zone" },
            ]}
          />
        </aside>

        <div className="flex flex-col gap-10 min-w-0">
          <ProfileSection id="profile" user={user} />
          <WorkspaceSection id="workspace" workspace={workspace} />
          <SecuritySection id="security" user={user} />
          <BillingSection id="billing" billing={billing} />
          <IntegrationsSection id="integrations" integrations={integrations} />
          <DangerZoneSection id="danger" workspace={workspace} />
        </div>
      </div>
    </div>
  );
            }
