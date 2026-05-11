"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Zap,
  Activity,
  Radio,
  Filter,
  Search,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Gavel,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Sparkles,
  GitBranch,
  Target,
  Layers,
  Play,
  Pause,
  RotateCw,
  X,
  ChevronDown,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type ActivityType = "orchestration" | "task" | "decision" | "compliance" | "delegation" | "system";
type ActivityPriority = "critical" | "high" | "medium" | "low";
type ActivityStatus = "success" | "pending" | "in-progress" | "warning" | "error";

interface AIActivity {
  id: string;
  type: ActivityType;
  priority: ActivityPriority;
  status: ActivityStatus;
  agent: string;
  agentRole: string;
  agentIcon: React.ComponentType<{ className?: string }>;
  agentColor: string;
  title: string;
  description: string;
  timestamp: Date;
  duration?: string;
  relatedTask?: string;
  relatedAgent?: string;
  metadata?: Record<string, string>;
  read: boolean;
}

interface ActivityStats {
  total: number;
  byType: Record<ActivityType, number>;
  byPriority: Record<ActivityPriority, number>;
  activeNow: number;
  lastMinute: number;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const generateMockActivities = (): AIActivity[] => {
  const now = Date.now();
  return [
    {
      id: "act-1",
      type: "orchestration",
      priority: "critical",
      status: "success",
      agent: "Aria",
      agentRole: "Strategy Orchestrator",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Orchestration mesh rebalanced",
      description: "Redistributed 4 tasks from overloaded Sentinel to Forge. Mesh efficiency improved to 94.7%.",
      timestamp: new Date(now - 12000),
      duration: "3.2s",
      relatedTask: "GDPR Compliance Audit",
      read: false,
    },
    {
      id: "act-2",
      type: "task",
      priority: "high",
      status: "in-progress",
      agent: "Nexus",
      agentRole: "Revenue Intelligence",
      agentIcon: BarChart3,
      agentColor: "text-emerald-400",
      title: "Pipeline risk assessment — 68% complete",
      description: "Identified 3 high-risk accounts. GuardianCorp showing strongest disengagement signals.",
      timestamp: new Date(now - 45000),
      duration: "12m 34s",
      relatedTask: "Q3 Pipeline Risk Assessment",
      read: false,
    },
    {
      id: "act-3",
      type: "compliance",
      priority: "critical",
      status: "warning",
      agent: "Sentinel",
      agentRole: "Compliance Guardian",
      agentIcon: ShieldCheck,
      agentColor: "text-sky-400",
      title: "GDPR Annex D flag raised",
      description: "GuardianCorp contract requires GDPR Annex D compliance before any recovery action proceeds.",
      timestamp: new Date(now - 90000),
      relatedTask: "GuardianCorp Recovery",
      metadata: { flag: "GDPR_ANNEX_D", contract: "GuardianCorp-2024-ENT" },
      read: false,
    },
    {
      id: "act-4",
      type: "delegation",
      priority: "high",
      status: "success",
      agent: "Aria",
      agentRole: "Strategy Orchestrator",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Task delegated: Aria → Forge",
      description: "GuardianCorp recovery workflow handed off to Forge for automated execution.",
      timestamp: new Date(now - 120000),
      relatedAgent: "Forge",
      relatedTask: "GuardianCorp Recovery",
      read: true,
    },
    {
      id: "act-5",
      type: "decision",
      priority: "high",
      status: "success",
      agent: "Vault",
      agentRole: "Decision Governance",
      agentIcon: Gavel,
      agentColor: "text-rose-400",
      title: "Governance approval granted",
      description: "Recovery workflow approved with constitutional constraints. Escalation threshold validated at 98.7% CI.",
      timestamp: new Date(now - 180000),
      relatedTask: "GuardianCorp Recovery",
      metadata: { confidence: "98.7%", constraints: "3 active" },
      read: true,
    },
    {
      id: "act-6",
      type: "task",
      priority: "medium",
      status: "success",
      agent: "Forge",
      agentRole: "Workflow Automation",
      agentIcon: Workflow,
      agentColor: "text-violet-400",
      title: "Cross-department workflow sync complete",
      description: "Sales and legal approval workflows synchronized. Deal cycle time reduced by 40%.",
      timestamp: new Date(now - 300000),
      duration: "8m 12s",
      relatedTask: "Cross-Department Workflow Sync",
      read: true,
    },
    {
      id: "act-7",
      type: "system",
      priority: "low",
      status: "success",
      agent: "System",
      agentRole: "Orchestration Engine",
      agentIcon: Layers,
      agentColor: "text-white/40",
      title: "Auto-scaling triggered for Sentinel",
      description: "Sentinel response time exceeded 750ms threshold. Additional compute allocated.",
      timestamp: new Date(now - 420000),
      duration: "1.8s",
      read: true,
    },
    {
      id: "act-8",
      type: "orchestration",
      priority: "medium",
      status: "in-progress",
      agent: "Aria",
      agentRole: "Strategy Orchestrator",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Executive brief generation started",
      description: "Compiling Q3 performance data into board-ready intelligence with AI-driven recommendations.",
      timestamp: new Date(now - 600000),
      relatedTask: "Executive Strategy Brief",
      read: true,
    },
    {
      id: "act-9",
      type: "compliance",
      priority: "high",
      status: "pending",
      agent: "Sentinel",
      agentRole: "Compliance Guardian",
      agentIcon: ShieldCheck,
      agentColor: "text-sky-400",
      title: "EU region contract audit queued",
      description: "42 contracts pending GDPR Annex D validation. Estimated completion: 45 minutes.",
      timestamp: new Date(now - 900000),
      relatedTask: "Regulatory Compliance Audit",
      read: true,
    },
    {
      id: "act-10",
      type: "decision",
      priority: "critical",
      status: "success",
      agent: "Vault",
      agentRole: "Decision Governance",
      agentIcon: Gavel,
      agentColor: "text-rose-400",
      title: "Constitutional override denied",
      description: "Automated discount proposal for DataPulse blocked — exceeds constitutional pricing floor.",
      timestamp: new Date(now - 1200000),
      relatedTask: "DataPulse Renegotiation",
      metadata: { reason: "PRICING_FLOOR_VIOLATION", threshold: "15%" },
      read: true,
    },
  ];
};

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const ActivityIcon: React.FC<{ type: ActivityType; agentColor: string; agentIcon: React.ComponentType<{ className?: string }> }> = ({
  type,
  agentColor,
  agentIcon: AgentIcon,
}) => {
  const typeBg: Record<ActivityType, string> = {
    orchestration: "bg-amber-400/10",
    task: "bg-emerald-400/10",
    decision: "bg-rose-400/10",
    compliance: "bg-sky-400/10",
    delegation: "bg-violet-400/10",
    system: "bg-white/5",
  };

  const typeIcon: Record<ActivityType, React.ComponentType<{ className?: string }>> = {
    orchestration: Radio,
    task: Target,
    decision: Gavel,
    compliance: ShieldCheck,
    delegation: ArrowRightLeft,
    system: Layers,
  };

  const TypeIconComponent = typeIcon[type];

  return (
    <div className={`relative w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${typeBg[type]} border border-white/[0.06]`}>
      <AgentIcon className={`w-4 h-4 ${agentColor}`} />
      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-black border border-white/[0.1] flex items-center justify-center">
        <TypeIconComponent className="w-2.5 h-2.5 text-white/50" />
      </div>
    </div>
  );
};

const StatusIndicator: React.FC<{ status: ActivityStatus }> = ({ status }) => {
  const config: Record<ActivityStatus, { color: string; pulse: boolean }> = {
    success: { color: "bg-emerald-400", pulse: false },
    pending: { color: "bg-amber-400", pulse: false },
    "in-progress": { color: "bg-sky-400", pulse: true },
    warning: { color: "bg-amber-400", pulse: true },
    error: { color: "bg-rose-400", pulse: true },
  };

  const { color, pulse } = config[status];

  return (
    <div className="relative flex items-center justify-center w-2.5 h-2.5">
      <span className={`w-2 h-2 rounded-full ${color}`} />
      {pulse && (
        <motion.span
          className={`absolute w-2 h-2 rounded-full ${color}`}
          animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
        />
      )}
    </div>
  );
};

const ActivityRow: React.FC<{ activity: AIActivity; index: number }> = ({ activity, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const priorityConfig: Record<ActivityPriority, { color: string; label: string }> = {
    critical: { color: "text-rose-400 border-rose-400/30 bg-rose-400/5", label: "CRITICAL" },
    high: { color: "text-amber-400 border-amber-400/30 bg-amber-400/5", label: "HIGH" },
    medium: { color: "text-sky-400 border-sky-400/30 bg-sky-400/5", label: "MEDIUM" },
    low: { color: "text-white/40 border-white/10 bg-white/[0.02]", label: "LOW" },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className={`rounded-xl border transition-all duration-200 group cursor-pointer ${
        activity.read
          ? "bg-white/[0.01] border-white/[0.04] hover:border-white/[0.08]"
          : "bg-white/[0.03] border-white/[0.08] hover:border-white/[0.14]"
      }`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="p-3.5">
        <div className="flex items-start gap-3">
          <ActivityIcon type={activity.type} agentColor={activity.agentColor} agentIcon={activity.agentIcon} />

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="text-[11px] font-medium text-white/80 truncate">{activity.title}</span>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full border text-[8px] font-semibold tracking-wider uppercase ${priorityConfig[activity.priority].color}`}>
                  {activity.priority}
                </span>
                {!activity.read && (
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
              </div>
              <StatusIndicator status={activity.status} />
            </div>

            {/* Description */}
            <p className="text-[11px] text-white/45 font-light leading-relaxed line-clamp-2 mb-1.5">
              {activity.description}
            </p>

            {/* Meta */}
            <div className="flex items-center gap-2 text-[9px] text-white/30 flex-wrap">
              <span className="text-white/45 font-medium">{activity.agent}</span>
              <span className="text-white/15">·</span>
              <span>{activity.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
              {activity.duration && (
                <>
                  <span className="text-white/15">·</span>
                  <span>{activity.duration}</span>
                </>
              )}
              {activity.relatedTask && (
                <>
                  <span className="text-white/15">·</span>
                  <span className="truncate max-w-[120px]">{activity.relatedTask}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-3 mt-3 border-t border-white/[0.05] space-y-2">
                {activity.relatedAgent && (
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-white/35">Related Agent:</span>
                    <span className="text-white/60 font-medium">{activity.relatedAgent}</span>
                  </div>
                )}
                {activity.metadata && (
                  <div className="space-y-1">
                    {Object.entries(activity.metadata).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 text-[10px]">
                        <span className="text-white/35 capitalize">{key}:</span>
                        <span className="text-white/55 font-mono">{value}</span>
                      </div>
                    ))}
                  </div>
                )}
                <button className="text-[10px] text-sky-400/70 hover:text-sky-400 font-medium transition-colors flex items-center gap-1">
                  View full details
                  <ChevronDown className="w-3 h-3 rotate-[-90deg]" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const StatsPill: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/[0.02] border border-white/[0.05]">
    <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
    <span className="text-[10px] text-white/50 font-light">{label}</span>
    <span className="text-[10px] text-white/70 font-mono font-medium">{value}</span>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */


const AIActivityStream: React.FC = () => {
  const [activities, setActivities] = useState<AIActivity[]>(generateMockActivities);
  const [filter, setFilter] = useState<ActivityType | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<ActivityPriority | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  /* Auto-scroll simulation */
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActivities((prev) =>
        prev.map((a) =>
          a.id === prev[0]?.id ? { ...a, timestamp: new Date() } : a
        )
      );
    }, 15000);
    return () => clearInterval(interval);
  }, [isPaused]);

  /* Filtering */
  const filteredActivities = useMemo(() => {
    let result = activities;

    if (filter !== "all") {
      result = result.filter((a) => a.type === filter);
    }
    if (priorityFilter !== "all") {
      result = result.filter((a) => a.priority === priorityFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.agent.toLowerCase().includes(q) ||
          (a.relatedTask && a.relatedTask.toLowerCase().includes(q))
      );
    }

    return result;
  }, [activities, filter, priorityFilter, searchQuery]);

  /* Stats */
  const stats: ActivityStats = useMemo(() => {
    const byType: Record<ActivityType, number> = {
      orchestration: 0,
      task: 0,
      decision: 0,
      compliance: 0,
      delegation: 0,
      system: 0,
    };
    const byPriority: Record<ActivityPriority, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
    };

    activities.forEach((a) => {
      byType[a.type]++;
      byPriority[a.priority]++;
    });

    const now = Date.now();
    const lastMinute = activities.filter((a) => now - a.timestamp.getTime() < 60000).length;

    return {
      total: activities.length,
      byType,
      byPriority,
      activeNow: activities.filter((a) => a.status === "in-progress").length,
      lastMinute,
    };
  }, [activities]);

  const unreadCount = useMemo(() => activities.filter((a) => !a.read).length, [activities]);

  const typeFilters: { id: ActivityType | "all"; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "all", label: "All", icon: Activity },
    { id: "orchestration", label: "Orchestration", icon: Radio },
    { id: "task", label: "Tasks", icon: Target },
    { id: "decision", label: "Decisions", icon: Gavel },
    { id: "compliance", label: "Compliance", icon: ShieldCheck },
    { id: "delegation", label: "Delegation", icon: ArrowRightLeft },
    { id: "system", label: "System", icon: Layers },
  ];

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
              animate={isPaused ? { opacity: [0.4, 0.6, 0.4] } : { opacity: [1, 0.7, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Activity className="w-4 h-4 text-emerald-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                AI Activity Stream
              </h2>
              <p className="text-[11px] text-white/40 font-light flex items-center gap-2">
                <span>{stats.activeNow} active now</span>
                <span className="text-white/20">·</span>
                <span className="text-sky-400/70">{unreadCount} unread</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPaused(!isPaused)}
              className={`p-2 rounded-lg transition-all duration-200 ${
                isPaused
                  ? "bg-amber-400/10 text-amber-400 border border-amber-400/20"
                  : "hover:bg-white/[0.04] text-white/40 hover:text-white/70 border border-transparent"
              }`}
              title={isPaused ? "Resume" : "Pause"}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </motion.button>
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

        {/* Stats Row */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <StatsPill label="Total" value={stats.total} color="bg-white/60" />
          <StatsPill label="Critical" value={stats.byPriority.critical} color="bg-rose-400" />
          <StatsPill label="High" value={stats.byPriority.high} color="bg-amber-400" />
          <StatsPill label="Active" value={stats.activeNow} color="bg-sky-400" />
          <StatsPill label="Last min" value={stats.lastMinute} color="bg-emerald-400" />
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activities..."
              className="w-full pl-9 pr-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/70 placeholder:text-white/25 focus:outline-none focus:border-white/[0.15] focus:bg-white/[0.04] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/[0.06]"
              >
                <X className="w-3 h-3 text-white/30" />
              </button>
            )}
          </div>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as ActivityPriority | "all")}
            className="px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/60 focus:outline-none focus:border-white/[0.15] cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Type Filters */}
        <div className="flex items-center gap-1.5 mt-2 overflow-x-auto custom-scrollbar pb-1">
          {typeFilters.map((tf) => {
            const TfIcon = tf.icon;
            const isActive = filter === tf.id;
            return (
              <motion.button
                key={tf.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setFilter(tf.id)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-medium tracking-wide transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? "bg-white/[0.08] text-white/90 border border-white/[0.12]"
                    : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08] hover:text-white/60"
                }`}
              >
                <TfIcon className="w-3 h-3" />
                {tf.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Activity Feed */}
      <div ref={feedRef} className="flex-1 overflow-y-auto p-5 space-y-2.5 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((activity, index) => (
              <ActivityRow key={activity.id} activity={activity} index={index} />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <Sparkles className="w-8 h-8 text-white/10 mb-3" />
              <p className="text-sm text-white/30 font-light">No activities match your filters</p>
              <button
                onClick={() => {
                  setFilter("all");
                  setPriorityFilter("all");
                  setSearchQuery("");
                }}
                className="mt-2 text-[11px] text-sky-400/60 hover:text-sky-400 transition-colors"
              >
                Clear all filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-amber-400/50" />
              <span>{stats.byType.orchestration} orchestrations</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-sky-400/50" />
              <span>{stats.byType.compliance} compliance checks</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Gavel className="w-3 h-3 text-rose-400/50" />
              <span>{stats.byType.decision} decisions</span>
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            {isPaused ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                paused
              </>
            ) : (
              <>
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                live streaming
              </>
            )}
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default AIActivityStream;                
