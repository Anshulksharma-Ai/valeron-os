"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Sparkles,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  MessageSquare,
  ChevronRight,
  Gavel,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

interface AgentMessage {
  id: string;
  agentId: string;
  agentName: string;
  agentRole: string;
  agentIcon: React.ComponentType<{ className?: string }>;
  content: string;
  timestamp: Date;
  type: "observation" | "decision" | "action" | "handoff" | "validation";
  confidence?: number;
  targetAgent?: string;
}

interface ConversationThread {
  id: string;
  title: string;
  objective: string;
  agents: AgentConfig[];
  messages: AgentMessage[];
  status: "active" | "completed" | "pending";
  startTime: Date;
}

interface AgentConfig {
  id: string;
  name: string;
  role: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const mockAgents: AgentConfig[] = [
  {
    id: "agent-1",
    name: "Aria",
    role: "Strategy Orchestrator",
    icon: Brain,
    color: "text-amber-400",
  },
  {
    id: "agent-2",
    name: "Nexus",
    role: "Revenue Intelligence",
    icon: BarChart3,
    color: "text-emerald-400",
  },
  {
    id: "agent-3",
    name: "Sentinel",
    role: "Compliance Guardian",
    icon: ShieldCheck,
    color: "text-sky-400",
  },
  {
    id: "agent-4",
    name: "Forge",
    role: "Workflow Automation",
    icon: Workflow,
    color: "text-violet-400",
  },
  {
    id: "agent-5",
    name: "Vault",
    role: "Decision Governance",
    icon: Gavel,
    color: "text-rose-400",
  },
];

const generateMockMessages = (): AgentMessage[] => [
  {
    id: "msg-1",
    agentId: "agent-1",
    agentName: "Aria",
    agentRole: "Strategy Orchestrator",
    agentIcon: Brain,
    content:
      "Initiating Q3 revenue optimization protocol. Nexus, requesting current pipeline health metrics and churn risk assessment.",
    timestamp: new Date(Date.now() - 120000),
    type: "observation",
    targetAgent: "Nexus",
  },
  {
    id: "msg-2",
    agentId: "agent-2",
    agentName: "Nexus",
    agentRole: "Revenue Intelligence",
    agentIcon: BarChart3,
    content:
      "Pipeline health at 87%. Detected 3 high-value accounts showing disengagement signals. Confidence interval: 94.2%. Projecting $2.8M at-risk revenue.",
    timestamp: new Date(Date.now() - 105000),
    type: "observation",
    confidence: 94.2,
  },
  {
    id: "msg-3",
    agentId: "agent-3",
    agentName: "Sentinel",
    agentRole: "Compliance Guardian",
    agentIcon: ShieldCheck,
    content:
      "Flagging regulatory constraint: GuardianCorp contract requires GDPR Annex D compliance before any account recovery action. Awaiting Forge workflow confirmation.",
    timestamp: new Date(Date.now() - 90000),
    type: "validation",
    targetAgent: "Forge",
  },
  {
    id: "msg-4",
    agentId: "agent-4",
    agentName: "Forge",
    agentRole: "Workflow Automation",
    agentIcon: Workflow,
    content:
      "Compliance-aware recovery workflow staged. Sequence: 1) GDPR consent verification 2) Personalized re-engagement 3) Executive escalation if no response within 48h.",
    timestamp: new Date(Date.now() - 75000),
    type: "action",
    targetAgent: "Aria",
  },
  {
    id: "msg-5",
    agentId: "agent-5",
    agentName: "Vault",
    agentRole: "Decision Governance",
    agentIcon: Gavel,
    content:
      "Governance check complete. Recovery workflow approved with constitutional constraints. Escalation threshold validated. Proceed authorization granted.",
    timestamp: new Date(Date.now() - 60000),
    type: "decision",
    confidence: 98.7,
  },
  {
    id: "msg-6",
    agentId: "agent-1",
    agentName: "Aria",
    agentRole: "Strategy Orchestrator",
    agentIcon: Brain,
    content:
      "Handoff complete. Forge executing recovery workflow for GuardianCorp, TechVista, and DataPulse accounts. Sentinel monitoring compliance in real-time. Nexus tracking revenue impact.",
    timestamp: new Date(Date.now() - 30000),
    type: "handoff",
    targetAgent: "Forge",
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                    */
/* ------------------------------------------------------------------ */

const MessageBubble: React.FC<{ message: AgentMessage; isLast: boolean }> = ({
  message,
  isLast,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const Icon = message.agentIcon;

  const typeStyles: Record<AgentMessage["type"], string> = {
    observation:
      "border-l-amber-400/60 bg-amber-400/[0.03] dark:bg-amber-400/[0.05]",
    decision:
      "border-l-rose-400/60 bg-rose-400/[0.03] dark:bg-rose-400/[0.05]",
    action:
      "border-l-violet-400/60 bg-violet-400/[0.03] dark:bg-violet-400/[0.05]",
    handoff:
      "border-l-emerald-400/60 bg-emerald-400/[0.03] dark:bg-emerald-400/[0.05]",
    validation:
      "border-l-sky-400/60 bg-sky-400/[0.03] dark:bg-sky-400/[0.05]",
  };

  const agentColors: Record<string, string> = {
    Aria: "text-amber-400",
    Nexus: "text-emerald-400",
    Sentinel: "text-sky-400",
    Forge: "text-violet-400",
    Vault: "text-rose-400",
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -12 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
      transition={{
        duration: 0.35,
        ease: [0.25, 0.46, 0.45, 0.94],
        delay: isLast ? 0 : 0.05,
      }}
      className={`flex gap-3 pl-4 border-l-2 ${typeStyles[message.type]} py-3 rounded-r-lg ${
        isLast ? "ring-1 ring-white/[0.04]" : ""
      }`}
    >
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.06] flex items-center justify-center ${agentColors[message.agentName]}`}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center gap-2 text-sm">
          <span
            className={`font-medium ${agentColors[message.agentName]} text-xs uppercase tracking-wider`}
          >
            {message.agentName}
          </span>
          <span className="text-white/[0.2] text-[10px]">·</span>
          <span className="text-white/[0.3] text-[11px] font-light">
            {message.agentRole}
          </span>
          {message.confidence && (
            <>
              <span className="text-white/[0.15] text-[10px]">·</span>
              <span className="text-emerald-400/70 text-[10px] font-mono">
                {message.confidence}% CI
              </span>
            </>
          )}
          {message.targetAgent && (
            <>
              <span className="text-white/[0.15] text-[10px]">·</span>
              <span className="flex items-center gap-1 text-white/[0.3] text-[10px]">
                <ArrowRightLeft className="w-3 h-3" />@{message.targetAgent}
              </span>
            </>
          )}
        </div>
        <p className="text-white/70 text-[13px] leading-relaxed font-light tracking-wide">
          {message.content}
        </p>
        <div className="flex items-center gap-2 text-[10px] text-white/[0.25]">
          <Clock className="w-3 h-3" />
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })}
          <span className="px-1.5 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.05] text-[9px] uppercase tracking-widest">
            {message.type}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

const AgentPulse: React.FC<{ agent: AgentConfig; isActive: boolean }> = ({
  agent,
  isActive,
}) => {
  const Icon = agent.icon;
  return (
    <motion.div
      animate={
        isActive
          ? { scale: [1, 1.05, 1], opacity: [1, 0.85, 1] }
          : { scale: 1, opacity: 0.5 }
      }
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="flex flex-col items-center gap-1.5"
    >
      <div
        className={`relative w-10 h-10 rounded-full bg-white/[0.03] border ${
          isActive ? "border-white/[0.12]" : "border-white/[0.04]"
        } flex items-center justify-center ${agent.color}`}
      >
        <Icon className="w-4 h-4 relative z-10" />
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-full bg-white/[0.04]"
            animate={{ scale: [1, 1.8], opacity: [0.4, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </div>
      <span className="text-[10px] font-light text-white/40 tracking-wide">
        {agent.name}
      </span>
    </motion.div>
  );
};

const StatusIndicator: React.FC<{ status: ConversationThread["status"] }> = ({
  status,
}) => {
  const statusConfig = {
    active: {
      color: "bg-emerald-400",
      text: "LIVE",
      pulse: true,
    },
    completed: {
      color: "bg-white/30",
      text: "COMPLETED",
      pulse: false,
    },
    pending: {
      color: "bg-amber-400",
      text: "STAGED",
      pulse: false,
    },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      <div className="relative flex items-center justify-center">
        <span className={`w-2 h-2 rounded-full ${config.color}`} />
        {config.pulse && (
          <motion.span
            className={`absolute w-2 h-2 rounded-full ${config.color}`}
            animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </div>
      <span className="text-[10px] font-medium tracking-[0.2em] text-white/40">
        {config.text}
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const AgentConversationFeed: React.FC = () => {
  const [thread] = useState<ConversationThread>({
    id: "conv-q3-recovery",
    title: "Q3 Revenue Recovery Orchestration",
    objective:
      "Recover at-risk enterprise accounts while maintaining regulatory compliance",
    agents: mockAgents,
    messages: generateMockMessages(),
    status: "active",
    startTime: new Date(Date.now() - 120000),
  });

  const [visibleMessages, setVisibleMessages] = useState<number>(3);
  const [isAutoScrolling, setIsAutoScrolling] = useState(true);
  const feedEndRef = useRef<HTMLDivElement>(null);
  const feedContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (feedEndRef.current && isAutoScrolling) {
      feedEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [isAutoScrolling]);

  useEffect(() => {
    scrollToBottom();
  }, [visibleMessages, scrollToBottom]);

  const handleShowMore = () => {
    setIsAutoScrolling(false);
    setVisibleMessages((prev) => Math.min(prev + 3, thread.messages.length));
    setTimeout(() => setIsAutoScrolling(true), 500);
  };

  const activeAgents = thread.agents.filter((a) =>
    thread.messages.some((m) => m.agentId === a.id)
  );

  return (
    <GlassCard className="flex flex-col h-full overflow-hidden" intensity="low">
      {/* Header */}
      <div className="flex-shrink-0 p-5 pb-4 border-b border-white/[0.05]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ opacity: [1, 0.6, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <MessageSquare className="w-4 h-4 text-amber-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-medium text-white/90 tracking-wide">
                {thread.title}
              </h2>
              <p className="text-[11px] text-white/40 font-light leading-tight max-w-md">
                {thread.objective}
              </p>
            </div>
          </div>
          <StatusIndicator status={thread.status} />
        </div>

        {/* Agent Avatars */}
        <div className="flex items-center justify-between px-2">
          {activeAgents.map((agent) => (
            <AgentPulse
              key={agent.id}
              agent={agent}
              isActive={thread.status === "active"}
            />
          ))}
        </div>
      </div>

      {/* Feed */}
      <div
        ref={feedContainerRef}
        className="flex-1 overflow-y-auto px-5 py-4 space-y-3 custom-scrollbar"
        style={{ scrollBehavior: "smooth" }}
      >
        <AnimatePresence mode="popLayout">
          {thread.messages.slice(0, visibleMessages).map((msg, index) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isLast={index === thread.messages.length - 1}
            />
          ))}
        </AnimatePresence>

        {/* Show more */}
        {visibleMessages < thread.messages.length && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleShowMore}
            className="w-full py-2 flex items-center justify-center gap-2 text-xs text-white/40 hover:text-white/70 transition-colors font-light tracking-wide"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            Show previous messages
          </motion.button>
        )}

        <div ref={feedEndRef} />
      </div>

      {/* Footer with orchestration summary */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-emerald-400/50" />
              {thread.messages.filter((m) => m.type === "action").length}{" "}
              actions
            </span>
            <span className="flex items-center gap-1.5">
              <Gavel className="w-3 h-3 text-rose-400/50" />
              {thread.messages.filter((m) => m.type === "decision").length}{" "}
              decisions
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400/50" />
              5 agents coordinated
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px]">
            {thread.startTime.toLocaleDateString([], {
              month: "short",
              day: "numeric",
            })}{" "}
            · ORCHESTRATION ACTIVE
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default AgentConversationFeed;
