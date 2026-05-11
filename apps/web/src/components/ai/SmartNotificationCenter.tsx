"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Bell,
  BellOff,
  Search,
  Filter,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Zap,
  Brain,
  ShieldCheck,
  Gavel,
  Workflow,
  BarChart3,
  Target,
  ArrowRight,
  RotateCw,
  ChevronDown,
  ChevronRight,
  Sparkles,
  X,
  Check,
  Eye,
  EyeOff,
  Settings,
  Layers,
  Volume2,
  VolumeX,
  Timer,
  Pin,
  PinOff,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type NotificationType = "alert" | "recommendation" | "system" | "workflow" | "compliance" | "decision";
type NotificationPriority = "critical" | "high" | "medium" | "low";
type NotificationStatus = "unread" | "read" | "archived" | "snoozed";

interface AIAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  primary: boolean;
}

interface AINotification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  agent: string;
  agentIcon: React.ComponentType<{ className?: string }>;
  agentColor: string;
  title: string;
  message: string;
  timestamp: Date;
  expiresAt?: Date;
  relatedTask?: string;
  actions: AIAction[];
  metadata?: Record<string, string>;
  pinned: boolean;
  requiresAction: boolean;
}

interface NotificationStats {
  total: number;
  unread: number;
  critical: number;
  requiresAction: number;
  todayTotal: number;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const generateMockNotifications = (): AINotification[] => {
  const now = Date.now();
  return [
    {
      id: "notif-1",
      type: "alert",
      priority: "critical",
      status: "unread",
      agent: "Sentinel",
      agentIcon: ShieldCheck,
      agentColor: "text-sky-400",
      title: "GDPR Annex D compliance deadline approaching",
      message: "42 contracts require GDPR Annex D validation within 72 hours. Non-compliance risk: 3 enterprise accounts may face regulatory penalties.",
      timestamp: new Date(now - 120000),
      expiresAt: new Date(now + 259200000),
      relatedTask: "Regulatory Compliance Audit",
      actions: [
        { id: "act-start-audit", label: "Start Audit Now", icon: Play, primary: true },
        { id: "act-delegate", label: "Delegate to Sentinel", icon: ArrowRight, primary: false },
        { id: "act-snooze", label: "Remind in 4h", icon: Clock, primary: false },
      ],
      pinned: true,
      requiresAction: true,
    },
    {
      id: "notif-2",
      type: "recommendation",
      priority: "high",
      status: "unread",
      agent: "Nexus",
      agentIcon: BarChart3,
      agentColor: "text-emerald-400",
      title: "Revenue recovery opportunity detected",
      message: "GuardianCorp account showing re-engagement signals after recovery workflow execution. Recommend executive check-in within 24h to accelerate deal closure. Projected value: $2.8M ARR.",
      timestamp: new Date(now - 300000),
      relatedTask: "GuardianCorp Recovery",
      actions: [
        { id: "act-schedule", label: "Schedule Check-in", icon: Check, primary: true },
        { id: "act-dismiss", label: "Dismiss", icon: X, primary: false },
      ],
      pinned: false,
      requiresAction: true,
    },
    {
      id: "notif-3",
      type: "workflow",
      priority: "high",
      status: "unread",
      agent: "Forge",
      agentIcon: Workflow,
      agentColor: "text-violet-400",
      title: "Automated renewal workflow stalled",
      message: "3 of 40 mid-market renewal workflows blocked due to pricing model conflict. Executive override required to proceed with 6% vs 8% uplift model.",
      timestamp: new Date(now - 600000),
      relatedTask: "Automated Renewal Deployment",
      actions: [
        { id: "act-resolve", label: "Resolve Conflict", icon: Gavel, primary: true },
        { id: "act-skip", label: "Skip Blocked", icon: ArrowRight, primary: false },
      ],
      pinned: true,
      requiresAction: true,
    },
    {
      id: "notif-4",
      type: "compliance",
      priority: "medium",
      status: "read",
      agent: "Vault",
      agentIcon: Gavel,
      agentColor: "text-rose-400",
      title: "Constitutional override requested",
      message: "DataPulse discount exception requested (22% vs 15% cap). Requires executive governance approval with documented justification.",
      timestamp: new Date(now - 1800000),
      relatedTask: "DataPulse Renegotiation",
      actions: [
        { id: "act-review", label: "Review Request", icon: Eye, primary: true },
        { id: "act-deny", label: "Deny", icon: XCircle, primary: false },
      ],
      pinned: false,
      requiresAction: false,
    },
    {
      id: "notif-5",
      type: "system",
      priority: "medium",
      status: "read",
      agent: "System",
      agentIcon: Layers,
      agentColor: "text-white/40",
      title: "Agent Sentinel auto-scaling triggered",
      message: "Sentinel response time exceeded threshold (780ms). Allocated 2 additional compute units. Response time improved to 620ms. Monitoring continues.",
      timestamp: new Date(now - 3600000),
      actions: [
        { id: "act-monitor", label: "Monitor", icon: Eye, primary: true },
        { id: "act-dismiss", label: "Dismiss", icon: X, primary: false },
      ],
      pinned: false,
      requiresAction: false,
    },
    {
      id: "notif-6",
      type: "decision",
      priority: "low",
      status: "unread",
      agent: "Aria",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Executive strategy brief ready for review",
      message: "Q3 board intelligence report compiled with AI-driven recommendations. 5 strategic initiatives identified for Q4 planning.",
      timestamp: new Date(now - 7200000),
      relatedTask: "Executive Strategy Brief",
      actions: [
        { id: "act-view", label: "View Brief", icon: Eye, primary: true },
        { id: "act-archive", label: "Archive", icon: Check, primary: false },
      ],
      pinned: false,
      requiresAction: false,
    },
    {
      id: "notif-7",
      type: "alert",
      priority: "critical",
      status: "unread",
      agent: "Nexus",
      agentIcon: BarChart3,
      agentColor: "text-emerald-400",
      title: "DataPulse churn probability exceeding threshold",
      message: "DataPulse engagement score dropped to 6.2/10 — below 7.0 threshold. Historical pattern indicates 78% churn probability within 45 days without intervention.",
      timestamp: new Date(now - 900000),
      relatedTask: "DataPulse Renegotiation",
      actions: [
        { id: "act-intervene", label: "Initiate Intervention", icon: Zap, primary: true },
        { id: "act-analyze", label: "Deep Analysis", icon: Search, primary: false },
      ],
      pinned: true,
      requiresAction: true,
    },
    {
      id: "notif-8",
      type: "recommendation",
      priority: "low",
      status: "read",
      agent: "Aria",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Orchestration efficiency optimization",
      message: "Analysis suggests redistributing compliance workload 70/30 between Sentinel and Vault to reduce overall mesh latency by estimated 23%.",
      timestamp: new Date(now - 14400000),
      actions: [
        { id: "act-apply", label: "Apply Optimization", icon: Check, primary: true },
        { id: "act-ignore", label: "Ignore", icon: X, primary: false },
      ],
      pinned: false,
      requiresAction: false,
    },
  ];
};

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const PriorityBadge: React.FC<{ priority: NotificationPriority }> = ({ priority }) => {
  const config: Record<NotificationPriority, { color: string; icon: React.ComponentType<{ className?: string }>; label: string }> = {
    critical: { color: "text-rose-400 border-rose-400/30 bg-rose-400/5", icon: AlertTriangle, label: "CRITICAL" },
    high: { color: "text-amber-400 border-amber-400/30 bg-amber-400/5", icon: AlertTriangle, label: "HIGH" },
    medium: { color: "text-sky-400 border-sky-400/30 bg-sky-400/5", icon: Clock, label: "MEDIUM" },
    low: { color: "text-white/40 border-white/10 bg-white/[0.02]", icon: Sparkles, label: "LOW" },
  };

  const { color, icon: Icon, label } = config[priority];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-semibold tracking-[0.1em] uppercase ${color}`}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
};

const TypeIcon: React.FC<{ type: NotificationType }> = ({ type }) => {
  const config: Record<NotificationType, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
    alert: { icon: AlertTriangle, color: "text-rose-400", bg: "bg-rose-400/10" },
    recommendation: { icon: Sparkles, color: "text-amber-400", bg: "bg-amber-400/10" },
    system: { icon: Layers, color: "text-white/40", bg: "bg-white/5" },
    workflow: { icon: Workflow, color: "text-violet-400", bg: "bg-violet-400/10" },
    compliance: { icon: ShieldCheck, color: "text-sky-400", bg: "bg-sky-400/10" },
    decision: { icon: Gavel, color: "text-rose-400", bg: "bg-rose-400/10" },
  };

  const { icon: Icon, color, bg } = config[type];
  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${bg} border border-white/[0.06]`}>
      <Icon className={`w-3.5 h-3.5 ${color}`} />
    </div>
  );
};

const NotificationCard: React.FC<{
  notification: AINotification;
  index: number;
  onAction: (notifId: string, actionId: string) => void;
  onTogglePin: (notifId: string) => void;
  onMarkRead: (notifId: string) => void;
}> = ({ notification, index, onAction, onTogglePin, onMarkRead }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = notification.agentIcon;

  const isUnread = notification.status === "unread";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`rounded-xl border transition-all duration-200 ${
        isExpanded
          ? "bg-white/[0.04] border-white/[0.14] shadow-lg shadow-black/20"
          : isUnread
          ? "bg-white/[0.03] border-white/[0.09] hover:border-white/[0.14] ring-1 ring-sky-400/10"
          : "bg-white/[0.02] border-white/[0.05] hover:border-white/[0.1]"
      }`}
    >
      {/* Main Row */}
      <div
        className="p-4 cursor-pointer group"
        onClick={() => {
          setIsExpanded(!isExpanded);
          if (isUnread) onMarkRead(notification.id);
        }}
      >
        <div className="flex gap-3">
          <TypeIcon type={notification.type} />

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                {isUnread && (
                  <motion.span
                    className="w-2 h-2 rounded-full bg-sky-400 flex-shrink-0"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                <h3 className={`text-xs font-medium truncate ${isUnread ? "text-white/90" : "text-white/70"}`}>
                  {notification.title}
                </h3>
                <PriorityBadge priority={notification.priority} />
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {notification.pinned && <Pin className="w-3 h-3 text-amber-400/60" />}
                <span className="text-[9px] text-white/30">
                  {notification.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>

            {/* Message */}
            <p className={`text-[10px] leading-relaxed line-clamp-2 mb-2 ${isUnread ? "text-white/55 font-light" : "text-white/40 font-light"}`}>
              {notification.message}
            </p>

            {/* Meta */}
            <div className="flex items-center gap-2 text-[9px] text-white/35 flex-wrap">
              <span className={`font-medium ${notification.agentColor}`}>{notification.agent}</span>
              {notification.relatedTask && (
                <>
                  <span className="text-white/15">·</span>
                  <span className="truncate max-w-[120px]">{notification.relatedTask}</span>
                </>
              )}
              {notification.requiresAction && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-[8px] font-medium">
                  ACTION REQUIRED
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Actions */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-white/[0.05] pt-3">
              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {notification.actions.map((action) => {
                  const ActionIcon = action.icon;
                  return (
                    <motion.button
                      key={action.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={(e) => { e.stopPropagation(); onAction(notification.id, action.id); }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 ${
                        action.primary
                          ? "bg-sky-400/15 text-sky-400 border border-sky-400/30 hover:bg-sky-400/25"
                          : "bg-white/[0.03] text-white/50 border border-white/[0.06] hover:bg-white/[0.06] hover:text-white/70"
                      }`}
                    >
                      <ActionIcon className="w-3 h-3" />
                      {action.label}
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04]">
                <button
                  onClick={(e) => { e.stopPropagation(); onTogglePin(notification.id); }}
                  className="p-1.5 rounded-lg hover:bg-white/[0.04] text-white/30 hover:text-white/60 transition-colors"
                  title={notification.pinned ? "Unpin" : "Pin"}
                >
                  {notification.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                </button>
                <button className="p-1.5 rounded-lg hover:bg-white/[0.04] text-white/30 hover:text-white/60 transition-colors">
                  <EyeOff className="w-3.5 h-3.5" />
                </button>
                {notification.expiresAt && (
                  <span className="text-[9px] text-white/25 ml-auto">
                    Expires: {notification.expiresAt.toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const SmartNotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<AINotification[]>(generateMockNotifications);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<NotificationType | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<NotificationPriority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | "all">("unread");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  /* Filtering */
  const filteredNotifications = useMemo(() => {
    let result = notifications;

    if (typeFilter !== "all") result = result.filter((n) => n.type === typeFilter);
    if (priorityFilter !== "all") result = result.filter((n) => n.priority === priorityFilter);
    if (statusFilter !== "all") result = result.filter((n) => n.status === statusFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.message.toLowerCase().includes(q) ||
          n.agent.toLowerCase().includes(q) ||
          (n.relatedTask && n.relatedTask.toLowerCase().includes(q))
      );
    }

    // Sort: pinned first, then by timestamp
    result = [...result].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.timestamp.getTime() - a.timestamp.getTime();
    });

    return result;
  }, [notifications, typeFilter, priorityFilter, statusFilter, searchQuery]);

  /* Stats */
  const stats: NotificationStats = useMemo(() => {
    const unread = notifications.filter((n) => n.status === "unread").length;
    const critical = notifications.filter((n) => n.priority === "critical").length;
    const requiresAction = notifications.filter((n) => n.requiresAction).length;
    const today = notifications.filter((n) => Date.now() - n.timestamp.getTime() < 86400000).length;

    return { total: notifications.length, unread, critical, requiresAction, todayTotal: today };
  }, [notifications]);

  /* Actions */
  const handleAction = useCallback((notifId: string, actionId: string) => {
    if (actionId === "act-dismiss" || actionId === "act-ignore" || actionId === "act-archive") {
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, status: "archived" as NotificationStatus } : n)));
    } else {
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, status: "read" as NotificationStatus } : n)));
    }
  }, []);

  const handleTogglePin = useCallback((notifId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, pinned: !n.pinned } : n)));
  }, []);

  const handleMarkRead = useCallback((notifId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, status: "read" as NotificationStatus } : n)));
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, status: "read" as NotificationStatus })));
  };

  const typeFilters: { id: NotificationType | "all"; label: string }[] = [
    { id: "all", label: "All" },
    { id: "alert", label: "Alerts" },
    { id: "recommendation", label: "Recommendations" },
    { id: "workflow", label: "Workflow" },
    { id: "compliance", label: "Compliance" },
    { id: "decision", label: "Decisions" },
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
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", repeatDelay: 5 }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center relative"
            >
              <Bell className="w-4 h-4 text-amber-400/80" />
              {stats.unread > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-400 flex items-center justify-center text-[8px] font-bold text-white"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {stats.unread}
                </motion.span>
              )}
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                Smart Notification Center
              </h2>
              <p className="text-[11px] text-white/40 font-light">
                {stats.unread} unread · {stats.critical} critical · {stats.requiresAction} need action
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {stats.unread > 0 && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={markAllRead}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[10px] text-white/50 hover:text-white/70 transition-all"
              >
                Mark all read
              </motion.button>
            )}
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
              title={soundEnabled ? "Mute" : "Unmute"}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Bell className="w-3 h-3 text-sky-400" /> {stats.unread} Unread
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-400/5 border border-rose-400/20 text-[10px] text-rose-400/80">
            <AlertTriangle className="w-3 h-3" /> {stats.critical} Critical
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/5 border border-amber-400/20 text-[10px] text-amber-400/80">
            <Zap className="w-3 h-3" /> {stats.requiresAction} Action Needed
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Timer className="w-3 h-3 text-white/40" /> {stats.todayTotal} Today
          </span>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 mb-2">
          {[
            { id: "unread" as const, label: "Unread" },
            { id: "all" as const, label: "All" },
            { id: "read" as const, label: "Read" },
            { id: "archived" as const, label: "Archived" },
          ].map((sf) => (
            <motion.button
              key={sf.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setStatusFilter(sf.id)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-medium tracking-wide transition-all duration-200 ${
                statusFilter === sf.id
                  ? "bg-white/[0.08] text-white/90 border border-white/[0.12]"
                  : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08]"
              }`}
            >
              {sf.label}
            </motion.button>
          ))}
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notifications..."
              className="w-full pl-9 pr-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/70 placeholder:text-white/25 focus:outline-none focus:border-white/[0.15] transition-all"
            />
          </div>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as NotificationPriority | "all")}
            className="px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/60 focus:outline-none focus:border-white/[0.15] cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {/* Type Tabs */}
        <div className="flex items-center gap-1.5 mt-2 overflow-x-auto custom-scrollbar pb-1">
          {typeFilters.map((tf) => (
            <motion.button
              key={tf.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setTypeFilter(tf.id)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[10px] font-medium tracking-wide transition-all duration-200 ${
                typeFilter === tf.id
                  ? "bg-white/[0.08] text-white/90 border border-white/[0.12]"
                  : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08] hover:text-white/60"
              }`}
            >
              {tf.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Notification List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif, index) => (
              <NotificationCard
                key={notif.id}
                notification={notif}
                index={index}
                onAction={handleAction}
                onTogglePin={handleTogglePin}
                onMarkRead={handleMarkRead}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <BellOff className="w-8 h-8 text-white/10 mb-3" />
              <p className="text-sm text-white/30 font-light">No notifications match your filters</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Bell className="w-3 h-3 text-amber-400/50" />
              <span>{stats.todayTotal} today</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Target className="w-3 h-3 text-rose-400/50" />
              <span>{stats.requiresAction} need action</span>
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            {stats.unread > 0 ? (
              <>
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-amber-400"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
                {stats.unread} pending
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3 h-3 text-emerald-400/50" />
                all caught up
              </>
            )}
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default SmartNotificationCenter;
