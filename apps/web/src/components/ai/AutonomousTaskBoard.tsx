"use client";

import React, { useState, useCallback, useMemo, useRef, DragEvent } from "react";
import { motion, AnimatePresence, LayoutGroup, Reorder } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Bot,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowUpRight,
  Zap,
  Shield,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  GripVertical,
  MoreHorizontal,
  Sparkles,
  Target,
  Layers,
  Filter,
  Search,
  Maximize2,
  Minimize2,
  BarChart3,
  GitBranch,
  RotateCw,
  Play,
  Pause,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type TaskStatus = "executing" | "validating" | "staged" | "completed" | "blocked";
type TaskPriority = "critical" | "high" | "medium" | "low";
type TaskCategory = "revenue" | "compliance" | "operations" | "strategy";

interface AutonomousTask {
  id: string;
  title: string;
  description: string;
  agentOwner: string;
  agentTeam: string[];
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  progress: number;
  estimatedCompletion: Date;
  constitutionalFlags: string[];
  dependencies: string[];
  createdAt: Date;
}

interface TaskColumn {
  id: string;
  title: string;
  status: TaskStatus;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
}

interface DragState {
  taskId: string | null;
  sourceColumn: TaskStatus | null;
  targetColumn: TaskStatus | null;
}

/* ------------------------------------------------------------------ */
/*  Configuration Constants                                           */
/* ------------------------------------------------------------------ */

const COLUMNS: TaskColumn[] = [
  {
    id: "col-executing",
    title: "Executing",
    status: "executing",
    icon: Loader2,
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/5",
  },
  {
    id: "col-validating",
    title: "Validating",
    status: "validating",
    icon: Shield,
    color: "text-sky-400",
    bgColor: "bg-sky-400/5",
  },
  {
    id: "col-staged",
    title: "Staged",
    status: "staged",
    icon: Clock,
    color: "text-amber-400",
    bgColor: "bg-amber-400/5",
  },
  {
    id: "col-completed",
    title: "Completed",
    status: "completed",
    icon: CheckCircle2,
    color: "text-white/40",
    bgColor: "bg-white/[0.02]",
  },
  {
    id: "col-blocked",
    title: "Blocked",
    status: "blocked",
    icon: AlertCircle,
    color: "text-rose-400",
    bgColor: "bg-rose-400/5",
  },
];

const CATEGORY_FILTERS: { id: TaskCategory | "all"; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "all", label: "All Tasks", icon: Layers },
  { id: "revenue", label: "Revenue", icon: Target },
  { id: "compliance", label: "Compliance", icon: Shield },
  { id: "operations", label: "Operations", icon: Layers },
  { id: "strategy", label: "Strategy", icon: BrainCircuit },
];

const PRIORITY_CONFIG: Record<TaskPriority, { color: string; border: string; bg: string; label: string }> = {
  critical: { color: "text-rose-400", border: "border-rose-400/30", bg: "bg-rose-400/5", label: "CRITICAL" },
  high: { color: "text-amber-400", border: "border-amber-400/30", bg: "bg-amber-400/5", label: "HIGH" },
  medium: { color: "text-sky-400", border: "border-sky-400/30", bg: "bg-sky-400/5", label: "MEDIUM" },
  low: { color: "text-white/40", border: "border-white/10", bg: "bg-white/[0.02]", label: "LOW" },
};

const CATEGORY_CONFIG: Record<TaskCategory, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  revenue: { icon: Target, label: "Revenue", color: "text-emerald-400" },
  compliance: { icon: Shield, label: "Compliance", color: "text-sky-400" },
  operations: { icon: Layers, label: "Operations", color: "text-violet-400" },
  strategy: { icon: BrainCircuit, label: "Strategy", color: "text-amber-400" },
};

/* ------------------------------------------------------------------ */
/*  Mock Data Generation                                              */
/* ------------------------------------------------------------------ */

const generateMockTasks = (): AutonomousTask[] => [
  {
    id: "task-1",
    title: "Recover GuardianCorp Enterprise Account",
    description: "Execute multi-touch re-engagement sequence with compliance-aware personalization and executive escalation path.",
    agentOwner: "Forge",
    agentTeam: ["Aria", "Sentinel", "Nexus"],
    priority: "critical",
    status: "executing",
    category: "revenue",
    progress: 68,
    estimatedCompletion: new Date(Date.now() + 3600000),
    constitutionalFlags: ["GDPR_ANNEX_D"],
    dependencies: [],
    createdAt: new Date(Date.now() - 7200000),
  },
  {
    id: "task-2",
    title: "Q3 Pipeline Risk Assessment",
    description: "Cross-reference engagement signals with historical churn patterns for all enterprise accounts above $500K ARR.",
    agentOwner: "Nexus",
    agentTeam: ["Aria", "Vault"],
    priority: "high",
    status: "executing",
    category: "revenue",
    progress: 42,
    estimatedCompletion: new Date(Date.now() + 7200000),
    constitutionalFlags: [],
    dependencies: ["task-1"],
    createdAt: new Date(Date.now() - 5400000),
  },
  {
    id: "task-3",
    title: "Regulatory Compliance Audit — EU Region",
    description: "Validate all active contracts against updated GDPR Annex D and Article 17 requirements with full audit trail.",
    agentOwner: "Sentinel",
    agentTeam: ["Vault", "Aria"],
    priority: "critical",
    status: "validating",
    category: "compliance",
    progress: 89,
    estimatedCompletion: new Date(Date.now() + 1800000),
    constitutionalFlags: ["GDPR_ANNEX_D", "ARTICLE_17"],
    dependencies: [],
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: "task-4",
    title: "Automated Renewal Workflow Deployment",
    description: "Deploy AI-driven renewal workflow for 40 mid-market accounts with dynamic pricing optimization and approval routing.",
    agentOwner: "Forge",
    agentTeam: ["Nexus", "Aria", "Sentinel"],
    priority: "high",
    status: "staged",
    category: "operations",
    progress: 0,
    estimatedCompletion: new Date(Date.now() + 14400000),
    constitutionalFlags: [],
    dependencies: ["task-3"],
    createdAt: new Date(Date.now() - 1800000),
  },
  {
    id: "task-5",
    title: "Executive Strategy Brief Generation",
    description: "Compile Q3 performance data into board-ready intelligence brief with AI-driven recommendations and risk analysis.",
    agentOwner: "Aria",
    agentTeam: ["Nexus", "Vault"],
    priority: "medium",
    status: "staged",
    category: "strategy",
    progress: 0,
    estimatedCompletion: new Date(Date.now() + 21600000),
    constitutionalFlags: [],
    dependencies: ["task-2", "task-3"],
    createdAt: new Date(Date.now() - 900000),
  },
  {
    id: "task-6",
    title: "DataPulse Contract Renegotiation Prep",
    description: "Analyze usage patterns and prepare optimized pricing model for upcoming renewal negotiation with DataPulse Inc.",
    agentOwner: "Nexus",
    agentTeam: ["Aria"],
    priority: "high",
    status: "blocked",
    category: "revenue",
    progress: 25,
    estimatedCompletion: new Date(Date.now() + 28800000),
    constitutionalFlags: [],
    dependencies: ["task-1"],
    createdAt: new Date(Date.now() - 10800000),
  },
  {
    id: "task-7",
    title: "Cross-Department Workflow Synchronization",
    description: "Synchronize sales and legal approval workflows to eliminate process bottlenecks and reduce deal cycle time.",
    agentOwner: "Forge",
    agentTeam: ["Sentinel"],
    priority: "low",
    status: "completed",
    category: "operations",
    progress: 100,
    estimatedCompletion: new Date(Date.now() - 7200000),
    constitutionalFlags: [],
    dependencies: [],
    createdAt: new Date(Date.now() - 14400000),
  },
  {
    id: "task-8",
    title: "Sentiment Analysis — Disengaged Accounts",
    description: "Run deep sentiment analysis on all communication threads for accounts with declining engagement scores below threshold.",
    agentOwner: "Nexus",
    agentTeam: ["Aria", "Sentinel"],
    priority: "high",
    status: "executing",
    category: "revenue",
    progress: 53,
    estimatedCompletion: new Date(Date.now() + 5400000),
    constitutionalFlags: [],
    dependencies: ["task-2"],
    createdAt: new Date(Date.now() - 2700000),
  },
  {
    id: "task-9",
    title: "Automated Compliance Scoring Model",
    description: "Develop and deploy ML-based compliance scoring model for real-time constitutional validation of all agent actions.",
    agentOwner: "Sentinel",
    agentTeam: ["Vault", "Forge"],
    priority: "medium",
    status: "staged",
    category: "compliance",
    progress: 0,
    estimatedCompletion: new Date(Date.now() + 43200000),
    constitutionalFlags: ["AI_GOVERNANCE_V2"],
    dependencies: ["task-3"],
    createdAt: new Date(Date.now() - 600000),
  },
  {
    id: "task-10",
    title: "TechVista Account Recovery Sequence",
    description: "Initiate personalized recovery sequence for TechVista with custom pricing incentives and dedicated support escalation.",
    agentOwner: "Forge",
    agentTeam: ["Aria", "Nexus"],
    priority: "critical",
    status: "validating",
    category: "revenue",
    progress: 95,
    estimatedCompletion: new Date(Date.now() + 900000),
    constitutionalFlags: ["GDPR_ANNEX_D"],
    dependencies: ["task-3"],
    createdAt: new Date(Date.now() - 4500000),
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const PriorityBadge: React.FC<{ priority: TaskPriority }> = ({ priority }) => {
  const config = PRIORITY_CONFIG[priority];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-semibold tracking-[0.12em] uppercase ${config.color} ${config.border} ${config.bg}`}>
      <span className="w-1 h-1 rounded-full bg-current" />
      {config.label}
    </span>
  );
};

const ProgressRing: React.FC<{ progress: number; size?: number; strokeWidth?: number }> = ({
  progress,
  size = 34,
  strokeWidth = 2.5,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(progress, 100) / 100) * circumference;

  const getStrokeColor = () => {
    if (progress >= 100) return "stroke-emerald-400";
    if (progress >= 60) return "stroke-sky-400";
    if (progress >= 30) return "stroke-amber-400";
    return "stroke-white/25";
  };

  return (
    <div className="relative flex items-center justify-center flex-shrink-0" style={{ width: size, height: size }}>
      <svg className="absolute inset-0 -rotate-90" width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className={getStrokeColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </svg>
      <span className="text-[9px] font-mono font-medium text-white/65 tabular-nums relative z-10">
        {progress}
      </span>
    </div>
  );
};

const TaskCard: React.FC<{
  task: AutonomousTask;
  isDragging: boolean;
  onDragStart: (e: DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: (e: DragEvent<HTMLDivElement>) => void;
}> = ({ task, isDragging, onDragStart, onDragEnd }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const CategoryIcon = CATEGORY_CONFIG[task.category].icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: isDragging ? 0.5 : 1,
        y: 0,
        scale: isDragging ? 0.98 : 1,
      }}
      exit={{ opacity: 0, y: -10, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ scale: 1.015, transition: { duration: 0.2 } }}
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onClick={(e) => {
        if (!isDragging) setIsExpanded(!isExpanded);
      }}
      className={`bg-white/[0.02] border rounded-xl p-3.5 cursor-pointer transition-all duration-200 group ${
        isExpanded
          ? "border-white/[0.12] bg-white/[0.04] shadow-lg shadow-black/20"
          : "border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.03]"
      }`}
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex-shrink-0 w-6 h-6 rounded-md bg-white/[0.04] border border-white/[0.06] flex items-center justify-center cursor-grab active:cursor-grabbing">
            <GripVertical className="w-3 h-3 text-white/20 group-hover:text-white/40 transition-colors" />
          </div>
          <span className="text-[10px] font-medium text-white/50 tracking-wider uppercase truncate">
            {task.agentOwner}
          </span>
        </div>
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Title */}
      <h3 className="text-[13px] font-medium text-white/85 leading-snug mb-2 tracking-wide">
        {task.title}
      </h3>

      {/* Progress Section */}
      {task.status === "executing" && (
        <div className="flex items-center gap-3 mb-2">
          <ProgressRing progress={task.progress} />
          <div className="flex-1 min-w-0">
            <div className="w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400/70 to-sky-400/70"
                initial={{ width: 0 }}
                animate={{ width: `${task.progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <span className="text-[9px] text-white/30 font-light mt-1 block">
              {task.estimatedCompletion.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
      )}

      {task.status === "validating" && (
        <div className="flex items-center gap-2 mb-2">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          >
            <RotateCw className="w-3.5 h-3.5 text-sky-400/70" />
          </motion.div>
          <span className="text-[10px] text-sky-400/60 font-light">Validation in progress...</span>
        </div>
      )}

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="pt-3 mt-2 border-t border-white/[0.06] space-y-3">
              <p className="text-[11px] text-white/50 font-light leading-relaxed">
                {task.description}
              </p>

              {/* Agent Team */}
              <div className="flex items-center gap-2">
                <Bot className="w-3 h-3 text-white/30 flex-shrink-0" />
                <div className="flex items-center gap-1 flex-wrap">
                  {task.agentTeam.map((agent, idx) => (
                    <span key={agent} className="text-[9px] text-white/45 font-light tracking-wide">
                      {agent}
                      {idx < task.agentTeam.length - 1 && <span className="text-white/15 ml-1">·</span>}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metadata */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.05] text-[9px] ${CATEGORY_CONFIG[task.category].color}`}>
                  <CategoryIcon className="w-2.5 h-2.5" />
                  {CATEGORY_CONFIG[task.category].label}
                </span>
                {task.constitutionalFlags.map((flag) => (
                  <span key={flag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-400/[0.06] border border-sky-400/15 text-[9px] text-sky-400/70 font-mono">
                    <Shield className="w-2.5 h-2.5" />
                    {flag}
                  </span>
                ))}
              </div>

              {/* Dependencies */}
              {task.dependencies.length > 0 && (
                <div className="flex items-center gap-2 text-[10px] text-white/30">
                  <GitBranch className="w-3 h-3 flex-shrink-0" />
                  <span className="font-light">Depends on: {task.dependencies.join(", ")}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-white/[0.03]">
        <span className="text-[9px] text-white/30 font-light uppercase tracking-widest">
          {task.status}
        </span>
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50 transition-colors" />
        </motion.div>
      </div>
    </motion.div>
  );
};

const ColumnHeader: React.FC<{ column: TaskColumn; count: number; isCollapsed: boolean; onToggle: () => void }> = ({
  column,
  count,
  isCollapsed,
  onToggle,
}) => {
  const Icon = column.icon;

  return (
    <button
      onClick={onToggle}
      className="flex items-center justify-between w-full px-1 py-2 group cursor-pointer hover:bg-white/[0.02] rounded-lg transition-colors"
    >
      <div className="flex items-center gap-2">
        <motion.div
          animate={column.status === "executing" ? { rotate: 360 } : { rotate: 0 }}
          transition={
            column.status === "executing"
              ? { duration: 3, repeat: Infinity, ease: "linear" }
              : { duration: 0.3 }
          }
        >
          <Icon className={`w-4 h-4 ${column.color}`} />
        </motion.div>
        <h3 className="text-[11px] font-medium text-white/60 tracking-wider uppercase">
          {column.title}
        </h3>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-mono text-white/30 bg-white/[0.03] px-2 py-0.5 rounded-full border border-white/[0.05]">
          {count}
        </span>
        <motion.div animate={{ rotate: isCollapsed ? -90 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50 transition-colors" />
        </motion.div>
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const AutonomousTaskBoard: React.FC = () => {
  const [tasks, setTasks] = useState<AutonomousTask[]>(generateMockTasks);
  const [activeFilter, setActiveFilter] = useState<TaskCategory | "all">("all");
  const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(new Set());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dragState, setDragState] = useState<DragState>({
    taskId: null,
    sourceColumn: null,
    targetColumn: null,
  });
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  /* Column toggle */
  const toggleColumn = useCallback((columnId: string) => {
    setCollapsedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) next.delete(columnId);
      else next.add(columnId);
      return next;
    });
  }, []);

  /* Task filtering */
  const filteredTasks = useMemo(() => {
    let result = tasks;

    if (activeFilter !== "all") {
      result = result.filter((t) => t.category === activeFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.agentOwner.toLowerCase().includes(q) ||
          t.agentTeam.some((a) => a.toLowerCase().includes(q))
      );
    }

    return result;
  }, [tasks, activeFilter, searchQuery]);

  const getTasksByStatus = useCallback(
    (status: TaskStatus) => filteredTasks.filter((t) => t.status === status),
    [filteredTasks]
  );

  /* Drag and Drop */
  const handleDragStart = useCallback(
    (e: DragEvent<HTMLDivElement>, taskId: string) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", taskId);
      setDragState({ taskId, sourceColumn: task.status, targetColumn: null });
    },
    [tasks]
  );

  const handleDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>, columnStatus: TaskStatus) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDragState((prev) => ({ ...prev, targetColumn: columnStatus }));
    },
    []
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>, targetStatus: TaskStatus) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData("text/plain");
      if (!taskId) return;

      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: targetStatus, progress: targetStatus === "completed" ? 100 : task.progress } : task
        )
      );

      setDragState({ taskId: null, sourceColumn: null, targetColumn: null });
    },
    []
  );

  const handleDragEnd = useCallback((e: DragEvent<HTMLDivElement>) => {
    setDragState({ taskId: null, sourceColumn: null, targetColumn: null });
  }, []);

  /* Stats */
  const executingCount = useMemo(
    () => filteredTasks.filter((t) => t.status === "executing").length,
    [filteredTasks]
  );
  const totalCount = filteredTasks.length;
  const completedCount = useMemo(
    () => filteredTasks.filter((t) => t.status === "completed").length,
    [filteredTasks]
  );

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
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Zap className="w-4 h-4 text-amber-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                Autonomous Task Board
              </h2>
              <p className="text-[11px] text-white/40 font-light flex items-center gap-2">
                <span>{executingCount} executing</span>
                <span className="text-white/20">·</span>
                <span>{completedCount} completed</span>
                <span className="text-white/20">·</span>
                <span>{totalCount} total</span>
              </p>
            </div>
          </div>

          {/* Actions */}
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
              title={isPaused ? "Resume Orchestration" : "Pause Orchestration"}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </motion.button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, agents..."
              className="w-full pl-9 pr-4 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/70 placeholder:text-white/25 focus:outline-none focus:border-white/[0.15] focus:bg-white/[0.04] transition-all"
            />
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar flex-1">
            {CATEGORY_FILTERS.map((filter) => {
              const FilterIcon = filter.icon;
              const isActive = activeFilter === filter.id;
              return (
                <motion.button
                  key={filter.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium tracking-wide transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? "bg-white/[0.08] text-white/90 border border-white/[0.12] shadow-lg shadow-white/[0.02]"
                      : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08] hover:text-white/60"
                  }`}
                >
                  <FilterIcon className="w-3 h-3" />
                  {filter.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Board Columns */}
      <div ref={containerRef} className="flex-1 overflow-x-auto overflow-y-hidden">
        <div className="flex h-full gap-3 min-w-max px-5 pb-5 pt-2">
          <LayoutGroup>
            {COLUMNS.map((column) => {
              const columnTasks = getTasksByStatus(column.status);
              const isCollapsed = collapsedColumns.has(column.id);
              const isDragTarget = dragState.targetColumn === column.status;

              return (
                <motion.div
                  key={column.id}
                  layout
                  className={`flex flex-col w-72 flex-shrink-0 rounded-xl transition-colors duration-200 ${
                    isDragTarget ? "bg-white/[0.04] ring-1 ring-amber-400/20" : ""
                  }`}
                  onDragOver={(e) => handleDragOver(e, column.status)}
                  onDrop={(e) => handleDrop(e, column.status)}
                >
                  {/* Column Header */}
                  <div className="flex-shrink-0 px-2">
                    <ColumnHeader
                      column={column}
                      count={columnTasks.length}
                      isCollapsed={isCollapsed}
                      onToggle={() => toggleColumn(column.id)}
                    />
                  </div>

                  {/* Task List */}
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="overflow-y-auto flex-1 px-2 space-y-3 custom-scrollbar pt-1"
                      >
                        <AnimatePresence mode="popLayout">
                          {columnTasks.length > 0 ? (
                            columnTasks.map((task) => (
                              <TaskCard
                                key={task.id}
                                task={task}
                                isDragging={dragState.taskId === task.id}
                                onDragStart={handleDragStart}
                                onDragEnd={handleDragEnd}
                              />
                            ))
                          ) : (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="flex flex-col items-center justify-center py-12 text-center"
                            >
                              <Sparkles className="w-6 h-6 text-white/10 mb-2" />
                              <p className="text-[11px] text-white/25 font-light">Drop tasks here</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </LayoutGroup>
        </div>
      </div>

      {/* Orchestration Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <BrainCircuit className="w-3 h-3 text-violet-400/50" />
              <span>5 agents</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-3 h-3 text-sky-400/50" />
              <span>3 constitutional flags</span>
            </span>
            <span className="flex items-center gap-1.5">
              <BarChart3 className="w-3 h-3 text-emerald-400/50" />
              <span>
                {completedCount}/{totalCount} completed
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            {isPaused && (
              <span className="text-amber-400/60 uppercase tracking-widest text-[9px] flex items-center
