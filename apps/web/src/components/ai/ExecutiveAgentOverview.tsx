"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Gavel,
  Eye,
  Zap,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCw,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  ChevronRight,
  Sparkles,
  Layers,
  Target,
  Radio,
  Cpu,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  BarChart4,
  GitBranch,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

interface AgentHealthMetric {
  agentId: string;
  agentName: string;
  agentRole: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  status: "optimal" | "degraded" | "critical" | "offline";
  load: number;
  uptime: number;
  tasksCompleted: number;
  tasksFailed: number;
  avgResponseTime: number;
  lastActive: Date;
  constitutionScore: number;
}

interface SystemOverview {
  totalAgents: number;
  activeAgents: number;
  totalTasksPending: number;
  totalTasksCompleted: number;
  overallHealth: "optimal" | "degraded" | "critical";
  meshEfficiency: number;
  constitutionCompliance: number;
  avgResponseTime: number;
  uptimePercentage: number;
}

interface OrchestrationSummary {
  id: string;
  title: string;
  description: string;
  status: "active" | "completed" | "paused" | "failed";
  agentsInvolved: string[];
  startTime: Date;
  duration: string;
  tasksTotal: number;
  tasksDone: number;
  criticalPath: string[];
}

interface GlobalAction {
  id: string;
  action: string;
  agent: string;
  timestamp: Date;
  impact: "positive" | "negative" | "neutral";
  category: "orchestration" | "compliance" | "recovery" | "optimization";
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const mockSystemOverview: SystemOverview = {
  totalAgents: 5,
  activeAgents: 4,
  totalTasksPending: 12,
  totalTasksCompleted: 47,
  overallHealth: "optimal",
  meshEfficiency: 94.7,
  constitutionCompliance: 98.2,
  avgResponseTime: 340,
  uptimePercentage: 99.97,
};

const mockAgentHealth: AgentHealthMetric[] = [
  {
    agentId: "agent-aria",
    agentName: "Aria",
    agentRole: "Strategy Orchestrator",
    icon: Brain,
    color: "text-amber-400",
    status: "optimal",
    load: 72,
    uptime: 99.99,
    tasksCompleted: 18,
    tasksFailed: 0,
    avgResponseTime: 280,
    lastActive: new Date(Date.now() - 15000),
    constitutionScore: 98,
  },
  {
    agentId: "agent-nexus",
    agentName: "Nexus",
    agentRole: "Revenue Intelligence",
    icon: BarChart3,
    color: "text-emerald-400",
    status: "optimal",
    load: 85,
    uptime: 99.95,
    tasksCompleted: 14,
    tasksFailed: 1,
    avgResponseTime: 420,
    lastActive: new Date(Date.now() - 8000),
    constitutionScore: 96,
  },
  {
    agentId: "agent-sentinel",
    agentName: "Sentinel",
    agentRole: "Compliance Guardian",
    icon: ShieldCheck,
    color: "text-sky-400",
    status: "degraded",
    load: 91,
    uptime: 99.82,
    tasksCompleted: 6,
    tasksFailed: 2,
    avgResponseTime: 780,
    lastActive: new Date(Date.now() - 120000),
    constitutionScore: 100,
  },
  {
    agentId: "agent-forge",
    agentName: "Forge",
    agentRole: "Workflow Automation",
    icon: Workflow,
    color: "text-violet-400",
    status: "optimal",
    load: 68,
    uptime: 99.99,
    tasksCompleted: 27,
    tasksFailed: 0,
    avgResponseTime: 310,
    lastActive: new Date(Date.now() - 5000),
    constitutionScore: 94,
  },
  {
    agentId: "agent-vault",
    agentName: "Vault",
    agentRole: "Decision Governance",
    icon: Gavel,
    color: "text-rose-400",
    status: "offline",
    load: 0,
    uptime: 87.45,
    tasksCompleted: 4,
    tasksFailed: 3,
    avgResponseTime: 1200,
    lastActive: new Date(Date.now() - 3600000),
    constitutionScore: 100,
  },
];

const mockOrchestrations: OrchestrationSummary[] = [
  {
    id: "orch-1",
    title: "Q3 Revenue Recovery Pipeline",
    description: "Multi-agent coordinated recovery sequence for at-risk enterprise accounts",
    status: "active",
    agentsInvolved: ["Aria", "Nexus", "Forge", "Sentinel"],
    startTime: new Date(Date.now() - 7200000),
    duration: "2h 14m",
    tasksTotal: 8,
    tasksDone: 5,
    criticalPath: ["Aria → Nexus", "Nexus → Forge", "Forge → Sentinel"],
  },
  {
    id: "orch-2",
    title: "GDPR Annex D Compliance Sweep",
    description: "Automated constitutional compliance validation across all EU contracts",
    status: "active",
    agentsInvolved: ["Sentinel", "Vault", "Aria"],
    startTime: new Date(Date.now() - 5400000),
    duration: "1h 47m",
    tasksTotal: 12,
    tasksDone: 10,
    criticalPath: ["Sentinel → Vault", "Vault → Aria"],
  },
  {
    id: "orch-3",
    title: "Executive Q3 Strategy Brief",
    description: "AI-compiled board intelligence report with predictive analytics",
    status: "paused",
    agentsInvolved: ["Aria", "Nexus"],
    startTime: new Date(Date.now() - 1800000),
    duration: "0h 32m",
    tasksTotal: 4,
    tasksDone: 1,
    criticalPath: ["Nexus → Aria"],
  },
  {
    id: "orch-4",
    title: "Automated Renewal Workflow",
    description: "40 mid-market account renewals with dynamic pricing optimization",
    status: "completed",
    agentsInvolved: ["Forge", "Nexus", "Aria", "Sentinel"],
    startTime: new Date(Date.now() - 28800000),
    duration: "8h 12m",
    tasksTotal: 40,
    tasksDone: 40,
    criticalPath: ["Aria → Forge", "Forge → Nexus", "Nexus → Sentinel"],
  },
];

const mockGlobalActions: GlobalAction[] = [
  {
    id: "action-1",
    action: "Orchestration mesh rebalanced — redistributed 4 tasks from Sentinel to Forge",
    agent: "Aria",
    timestamp: new Date(Date.now() - 60000),
    impact: "positive",
    category: "orchestration",
  },
  {
    id: "action-2",
    action: "Constitutional flag raised: GuardianCorp contract requires GDPR Annex D",
    agent: "Sentinel",
    timestamp: new Date(Date.now() - 180000),
    impact: "neutral",
    category: "compliance",
  },
  {
    id: "action-3",
    action: "Auto-recovery initiated for DataPulse account — engagement score dropped below threshold",
    agent: "Nexus",
    timestamp: new Date(Date.now() - 300000),
    impact: "positive",
    category: "recovery",
  },
  {
    id: "action-4",
    action: "Load optimization: Vault agent paused due to low task queue — resources reallocated",
    agent: "Aria",
    timestamp: new Date(Date.now() - 900000),
    impact: "positive",
    category: "optimization",
  },
  {
    id: "action-5",
    action: "Sentinel response time degraded to 780ms — auto-scaling triggered",
    agent: "Aria",
    timestamp: new Date(Date.now() - 120000),
    impact: "negative",
    category: "orchestration",
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const HealthStatusBadge: React.FC<{ status: AgentHealthMetric["status"] }> = ({ status }) => {
  const config = {
    optimal: { color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5", label: "OPTIMAL", icon: CheckCircle2 },
    degraded: { color: "text-amber-400 border-amber-400/30 bg-amber-400/5", label: "DEGRADED", icon: AlertTriangle },
    critical: { color: "text-rose-400 border-rose-400/30 bg-rose-400/5", label: "CRITICAL", icon: AlertTriangle },
    offline: { color: "text-white/30 border-white/10 bg-white/[0.02]", label: "OFFLINE", icon: Clock },
  };

  const { color, label, icon: Icon } = config[status];

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-semibold tracking-[0.12em] uppercase ${color}`}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
};

const AgentHealthRow: React.FC<{ agent: AgentHealthMetric; index: number }> = ({ agent, index }) => {
  const Icon = agent.icon;
  const loadColor = agent.load > 80 ? "text-rose-400" : agent.load > 60 ? "text-amber-400" : "text-emerald-400";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] transition-all group"
    >
      {/* Agent Icon */}
      <div className={`w-9 h-9 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center flex-shrink-0 ${agent.color}`}>
        <Icon className="w-4 h-4" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-medium text-white/80">{agent.agentName}</span>
          <span className="text-[10px] text-white/35 font-light">{agent.agentRole}</span>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-white/40">
          <span>Load: <span className={`font-mono ${loadColor}`}>{agent.load}%</span></span>
          <span className="text-white/20">·</span>
          <span>Resp: <span className="font-mono text-white/50">{agent.avgResponseTime}ms</span></span>
          <span className="text-white/20">·</span>
          <span>Const: <span className="font-mono text-sky-400/70">{agent.constitutionScore}%</span></span>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="text-right">
          <div className="text-[11px] font-mono text-emerald-400">{agent.tasksCompleted}</div>
          <div className="text-[8px] text-white/30 uppercase tracking-wider">Done</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] font-mono text-rose-400">{agent.tasksFailed}</div>
          <div className="text-[8px] text-white/30 uppercase tracking-wider">Failed</div>
        </div>
        <HealthStatusBadge status={agent.status} />
      </div>
    </motion.div>
  );
};

const OrchestrationCard: React.FC<{ orch: OrchestrationSummary; index: number }> = ({ orch, index }) => {
  const statusConfig = {
    active: { color: "text-emerald-400 bg-emerald-400/5 border-emerald-400/20", icon: Activity, label: "ACTIVE" },
    completed: { color: "text-white/40 bg-white/[0.02] border-white/10", icon: CheckCircle2, label: "COMPLETED" },
    paused: { color: "text-amber-400 bg-amber-400/5 border-amber-400/20", icon: Clock, label: "PAUSED" },
    failed: { color: "text-rose-400 bg-rose-400/5 border-rose-400/20", icon: AlertTriangle, label: "FAILED" },
  };

  const { color, icon: StatusIcon, label } = statusConfig[orch.status];
  const progress = Math.round((orch.tasksDone / orch.tasksTotal) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.3 }}
      className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-xs font-medium text-white/80 truncate">{orch.title}</h3>
          <p className="text-[10px] text-white/40 font-light mt-0.5 line-clamp-1">{orch.description}</p>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-semibold tracking-wider uppercase flex-shrink-0 ml-2 ${color}`}>
          <StatusIcon className="w-2.5 h-2.5" />
          {label}
        </span>
      </div>

      {/* Progress */}
      <div className="mb-2">
        <div className="flex justify-between text-[9px] text-white/40 mb-1">
          <span>{orch.tasksDone}/{orch.tasksTotal} tasks</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-sky-400/60 to-emerald-400/60"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: index * 0.1 }}
          />
        </div>
      </div>

      {/* Critical Path */}
      <div className="flex items-center gap-1.5 text-[9px] text-white/35">
        <GitBranch className="w-3 h-3 flex-shrink-0" />
        <div className="flex items-center gap-1 flex-wrap">
          {orch.criticalPath.map((step, idx) => (
            <span key={step} className="text-white/50">
              {step}
              {idx < orch.criticalPath.length - 1 && <span className="text-white/15 ml-1">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/[0.03]">
        <span className="text-[9px] text-white/30 font-light">{orch.duration}</span>
        <span className="text-[9px] text-white/25 font-light">{orch.agentsInvolved.length} agents</span>
      </div>
    </motion.div>
  );
};

const GlobalActionItem: React.FC<{ action: GlobalAction; index: number }> = ({ action, index }) => {
  const impactConfig = {
    positive: { color: "text-emerald-400", icon: ArrowUpRight },
    negative: { color: "text-rose-400", icon: ArrowDownRight },
    neutral: { color: "text-white/40", icon: ChevronRight },
  };

  const { color, icon: ImpactIcon } = impactConfig[action.impact];

  return (
    <motion.div
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className="flex items-start gap-2.5 py-2 px-2 rounded-lg hover:bg-white/[0.02] transition-colors"
    >
      <ImpactIcon className={`w-3 h-3 flex-shrink-0 mt-0.5 ${color}`} />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-white/70 leading-relaxed">{action.action}</p>
        <div className="flex items-center gap-2 mt-0.5 text-[9px] text-white/30">
          <span className="text-white/45 font-medium">{action.agent}</span>
          <span className="text-white/15">·</span>
          <span>{action.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

  const ExecutiveAgentOverview: React.FC = () => {
  const [systemOverview] = useState<SystemOverview>(mockSystemOverview);
  const [agents] = useState<AgentHealthMetric[]>(mockAgentHealth);
  const [orchestrations] = useState<OrchestrationSummary[]>(mockOrchestrations);
  const [globalActions] = useState<GlobalAction[]>(mockGlobalActions);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeAgents = useMemo(() => agents.filter((a) => a.status !== "offline"), [agents]);
  const degradedAgents = useMemo(() => agents.filter((a) => a.status === "degraded" || a.status === "critical"), [agents]);
  const activeOrchestrations = useMemo(() => orchestrations.filter((o) => o.status === "active"), [orchestrations]);

  const overallHealthColor = {
    optimal: "text-emerald-400",
    degraded: "text-amber-400",
    critical: "text-rose-400",
  };

  return (
    <GlassCard
      className={`flex flex-col overflow-hidden transition-all duration-500 ${
        isFullscreen ? "fixed inset-4 z-50 rounded-2xl" : "h-full"
      }`}
      intensity="low"
    >
      {/* Header */}
      <div className="flex-shrink-0 p-5 pb-3 border-b border-white/[0.05]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Eye className="w-4 h-4 text-amber-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                Executive Agent Overview
              </h2>
              <p className="text-[11px] text-white/40 font-light">
                Global AI orchestration control & system intelligence
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* System Health KPIs */}
        <div className="grid grid-cols-5 gap-3">
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
            <div className="flex items-center gap-1.5 text-[9px] text-white/35 uppercase tracking-wider mb-1">
              <Cpu className="w-3 h-3" /> Health
            </div>
            <div className={`text-lg font-semibold font-mono ${overallHealthColor[systemOverview.overallHealth]}`}>
              {systemOverview.overallHealth.toUpperCase()}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
            <div className="flex items-center gap-1.5 text-[9px] text-white/35 uppercase tracking-wider mb-1">
              <Activity className="w-3 h-3" /> Agents
            </div>
            <div className="text-lg font-semibold font-mono text-white/80">
              {systemOverview.activeAgents}<span className="text-sm text-white/30">/{systemOverview.totalAgents}</span>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
            <div className="flex items-center gap-1.5 text-[9px] text-white/35 uppercase tracking-wider mb-1">
              <Target className="w-3 h-3" /> Efficiency
            </div>
            <div className="text-lg font-semibold font-mono text-emerald-400">
              {systemOverview.meshEfficiency}%
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
            <div className="flex items-center gap-1.5 text-[9px] text-white/35 uppercase tracking-wider mb-1">
              <ShieldCheck className="w-3 h-3" /> Compliance
            </div>
            <div className="text-lg font-semibold font-mono text-sky-400">
              {systemOverview.constitutionCompliance}%
            </div>
          </div>
          <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
            <div className="flex items-center gap-1.5 text-[9px] text-white/35 uppercase tracking-wider mb-1">
              <Clock className="w-3 h-3" /> Uptime
            </div>
            <div className="text-lg font-semibold font-mono text-white/70">
              {systemOverview.uptimePercentage}%
            </div>
          </div>
        </div>

        {/* Alerts */}
        {degradedAgents.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-2.5 rounded-lg bg-amber-400/5 border border-amber-400/15 flex items-center gap-2"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <p className="text-[11px] text-amber-400/80 font-light">
              {degradedAgents.length} agent{degradedAgents.length > 1 ? "s" : ""} require attention:{" "}
              {degradedAgents.map((a) => a.agentName).join(", ")}
            </p>
          </motion.div>
        )}
      </div>

      {/* Content Grid */}
      <div className="flex-1 overflow-hidden grid grid-cols-2 gap-0">
        {/* Left: Agent Health */}
        <div className="border-r border-white/[0.04] overflow-y-auto p-4 custom-scrollbar">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5" /> Agent Health
            </h3>
            <span className="text-[10px] text-white/30 font-mono">{activeAgents.length}/{agents.length} active</span>
          </div>
          <div className="space-y-2">
            <AnimatePresence>
              {agents.map((agent, index) => (
                <AgentHealthRow key={agent.agentId} agent={agent} index={index} />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Orchestrations & Actions */}
        <div className="overflow-y-auto p-4 custom-scrollbar">
          {/* Active Orchestrations */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
                <GitBranch className="w-3.5 h-3.5" /> Orchestrations
              </h3>
              <span className="text-[10px] text-white/30 font-mono">{activeOrchestrations.length} active</span>
            </div>
            <div className="space-y-2.5">
              {orchestrations.slice(0, 3).map((orch, index) => (
                <OrchestrationCard key={orch.id} orch={orch} index={index} />
              ))}
            </div>
          </div>

          {/* Global Actions */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-medium text-white/60 uppercase tracking-wider flex items-center gap-2">
                <Radio className="w-3.5 h-3.5" /> Global Actions
              </h3>
              <span className="text-[10px] text-white/30 font-mono">{globalActions.length} events</span>
            </div>
            <div className="space-y-0">
              {globalActions.map((action, index) => (
                <GlobalActionItem key={action.id} action={action} index={index} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400/50" />
              <span>{systemOverview.totalTasksCompleted} tasks completed</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-emerald-400/50" />
              <span>{systemOverview.avgResponseTime}ms avg response</span>
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            system nominal
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default ExecutiveAgentOverview;            
