/**
 * @file        apps/web/src/config/navigation.ts
 * @description Canonical dashboard navigation registry. Single source of truth.
 */

import {
  LayoutDashboard,
  Users2,
  Bot,
  BarChart3,
  Workflow,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
  shortcut?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const dashboardNavigation: NavGroup[] = [
  {
    id: "operate",
    label: "Operate",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        description: "Operational command",
        shortcut: "G D",
      },
      {
        id: "agents",
        label: "Agents",
        href: "/agents",
        icon: Bot,
        description: "Autonomous fleet",
        shortcut: "G A",
      },
      {
        id: "workflow",
        label: "Workflows",
        href: "/workflow",
        icon: Workflow,
        description: "Orchestration studio",
        shortcut: "G W",
      },
    ],
  },
  {
    id: "grow",
    label: "Grow",
    items: [
      {
        id: "crm",
        label: "CRM",
        href: "/crm",
        icon: Users2,
        description: "Customer operations",
        shortcut: "G C",
      },
      {
        id: "analytics",
        label: "Analytics",
        href: "/analytics",
        icon: BarChart3,
        description: "Intelligence layer",
        shortcut: "G N",
      },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      {
        id: "settings",
        label: "Settings",
        href: "/settings",
        icon: Settings,
        description: "Workspace config",
        shortcut: "G S",
      },
    ],
  },
];

export const flatNavigation: NavItem[] = dashboardNavigation.flatMap(
  (g) => g.items
);
