"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Gavel,
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Zap,
  GitBranch,
  FileText,
  ArrowRight,
  RotateCw,
  Download,
  Eye,
  Target,
  Layers,
  Sparkles,
  X,
  Copy,
  ExternalLink,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type DecisionType = "approval" | "denial" | "escalation" | "delegation" | "modification" | "validation";
type DecisionOutcome = "executed" | "rejected" | "pending" | "overridden" | "expired";
type DecisionPriority = "critical" | "high" | "medium" | "low";

interface ReasoningStep {
  id: string;
  step: number;
  description: string;
  confidence: number;
  constitutionalRule?: string;
  evidenceSource?: string;
  timestamp: Date;
}

interface ExecutionTrace {
  id: string;
  action: string;
  agent: string;
  status: "success" | "failed" | "skipped";
  timestamp: Date;
  duration: string;
  details: string;
}

interface AIDecision {
  id: string;
  decisionType: DecisionType;
  outcome: DecisionOutcome;
  priority: DecisionPriority;
  agent: string;
  agentRole: string;
  agentIcon: React.ComponentType<{ className?: string }>;
  agentColor: string;
  title: string;
  summary: string;
  reasoningChain: ReasoningStep[];
  executionTrace: ExecutionTrace[];
  timestamp: Date;
  confidenceScore: number;
  constitutionalCompliance: boolean;
  constitutionalFlags: string[];
  relatedTask: string;
  duration: string;
  overrideAuthorized: boolean;
}

interface DecisionStats {
  total: number;
  executed: number;
  rejected: number;
  pending: number;
  overridden: number;
  avgConfidence: number;
  complianceRate: number;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const generateMockDecisions = (): AIDecision[] => {
  const now = Date.now();
  return [
    {
      id: "dec-1",
      decisionType: "approval",
      outcome: "executed",
      priority: "critical",
      agent: "Vault",
      agentRole: "Decision Governance",
      agentIcon: Gavel,
      agentColor: "text-rose-400",
      title: "Approve GuardianCorp Recovery Workflow",
      summary: "Multi-touch re-engagement sequence approved with GDPR Annex D constraints active. Executive escalation path authorized.",
      reasoningChain: [
        {
          id: "rs-1-1",
          step: 1,
          description: "Account value verified: $2.8M ARR exceeds recovery threshold of $500K",
          confidence: 98.5,
          timestamp: new Date(now - 300000),
        },
        {
          id: "rs-1-2",
          step: 2,
          description: "Constitutional compliance check: GDPR Annex D requirements validated by Sentinel",
          confidence: 100,
          constitutionalRule: "GDPR_ANNEX_D",
          evidenceSource: "contract-guardiancorp-2024.json",
          timestamp: new Date(now - 295000),
        },
        {
          id: "rs-1-3",
          step: 3,
          description: "Risk assessment: 94.2% probability of recovery success with proposed sequence",
          confidence: 94.2,
          evidenceSource: "nexus-risk-model-v3",
          timestamp: new Date(now - 290000),
        },
        {
          id: "rs-1-4",
          step: 4,
          description: "Escalation threshold set at 48h no-response. Executive notification queued.",
          confidence: 97.0,
          timestamp: new Date(now - 285000),
        },
      ],
      executionTrace: [
        {
          id: "et-1-1",
          action: "Workflow approval transmitted to Forge",
          agent: "Vault",
          status: "success",
          timestamp: new Date(now - 180000),
          duration: "0.8s",
          details: "Transmitted via orchestration mesh channel #4",
        },
        {
          id: "et-1-2",
          action: "GDPR Annex D constraints embedded in workflow",
          agent: "Sentinel",
          status: "success",
          timestamp: new Date(now - 178000),
          duration: "1.2s",
          details: "3 constitutional constraints active",
        },
        {
          id: "et-1-3",
          action: "Executive notification queued (escalation path)",
          agent: "Aria",
          status: "success",
          timestamp: new Date(now - 175000),
          duration: "0.3s",
          details: "48h threshold monitoring started",
        },
      ],
      timestamp: new Date(now - 300000),
      confidenceScore: 97.4,
      constitutionalCompliance: true,
      constitutionalFlags: ["GDPR_ANNEX_D"],
      relatedTask: "GuardianCorp Recovery",
      duration: "15.3s",
      overrideAuthorized: false,
    },
    {
      id: "dec-2",
      decisionType: "denial",
      outcome: "rejected",
      priority: "critical",
      agent: "Vault",
      agentRole: "Decision Governance",
      agentIcon: Gavel,
      agentColor: "text-rose-400",
      title: "Deny DataPulse Automated Discount Proposal",
      summary: "Proposed 22% discount exceeds constitutional pricing floor of 15%. Requires executive override for approval.",
      reasoningChain: [
        {
          id: "rs-2-1",
          step: 1,
          description: "Discount proposal analyzed: 22% requested for DataPulse contract renewal",
          confidence: 99.0,
          timestamp: new Date(now - 1200000),
        },
        {
          id: "rs-2-2",
          step: 2,
          description: "Constitutional pricing floor violation detected: maximum allowed discount is 15%",
          confidence: 100,
          constitutionalRule: "PRICING_FLOOR_V15_SECTION_3",
          evidenceSource: "constitution.md",
          timestamp: new Date(now - 1195000),
        },
        {
          id: "rs-2-3",
          step: 3,
          description: "Account health assessment: DataPulse at 6.2/10 engagement score — retention risk is moderate",
          confidence: 82.3,
          evidenceSource: "nexus-engagement-model",
          timestamp: new Date(now - 1190000),
        },
        {
          id: "rs-2-4",
          step: 4,
          description: "Decision: Deny automated discount. Route to executive for manual override consideration.",
          confidence: 96.5,
          timestamp: new Date(now - 1185000),
        },
      ],
      executionTrace: [
        {
          id: "et-2-1",
          action: "Discount proposal evaluated against constitutional rules",
          agent: "Vault",
          status: "success",
          timestamp: new Date(now - 1180000),
          duration: "2.1s",
          details: "PRICING_FLOOR_V15_SECTION_3 violation confirmed",
        },
        {
          id: "et-2-2",
          action: "Executive override notification sent",
          agent: "Vault",
          status: "success",
          timestamp: new Date(now - 1178000),
          duration: "0.5s",
          details: "Notification routed to executive channel",
        },
      ],
      timestamp: new Date(now - 1200000),
      confidenceScore: 96.5,
      constitutionalCompliance: true,
      constitutionalFlags: ["PRICING_FLOOR_V15_SECTION_3"],
      relatedTask: "DataPulse Renegotiation",
      duration: "22.1s",
      overrideAuthorized: false,
    },
    {
      id: "dec-3",
      decisionType: "validation",
      outcome: "executed",
      priority: "high",
      agent: "Sentinel",
      agentRole: "Compliance Guardian",
      agentIcon: ShieldCheck,
      agentColor: "text-sky-400",
      title: "Validate TechVista Contract GDPR Compliance",
      summary: "TechVista enterprise contract passed all GDPR Annex D checks. Cleared for automated processing.",
      reasoningChain: [
        {
          id: "rs-3-1",
          step: 1,
          description: "Contract scanned: TechVista-2024-ENT contains GDPR-governed data clauses",
          confidence: 99.8,
          timestamp: new Date(now - 2400000),
        },
        {
          id: "rs-3-2",
          step: 2,
          description: "Annex D requirements verified: data retention, right-to-erasure, cross-border transfer clauses present",
          confidence: 100,
          constitutionalRule: "GDPR_ANNEX_D",
          evidenceSource: "contract-techvista-2024.json",
          timestamp: new Date(now - 2395000),
        },
        {
          id: "rs-3-3",
          step: 3,
          description: "Validation passed. Contract marked as constitutionally compliant.",
          confidence: 100,
          timestamp: new Date(now - 2390000),
        },
      ],
      executionTrace: [
        {
          id: "et-3-1",
          action: "Contract GDPR scan completed",
          agent: "Sentinel",
          status: "success",
          timestamp: new Date(now - 2380000),
          duration: "3.4s",
          details: "All 12 Annex D checkpoints passed",
        },
        {
          id: "et-3-2",
          action: "Compliance certificate generated",
          agent: "Sentinel",
          status: "success",
          timestamp: new Date(now - 2375000),
          duration: "0.9s",
          details: "Certificate ID: CERT-2026-0042",
        },
      ],
      timestamp: new Date(now - 2400000),
      confidenceScore: 99.9,
      constitutionalCompliance: true,
      constitutionalFlags: ["GDPR_ANNEX_D"],
      relatedTask: "TechVista Account Recovery",
      duration: "8.7s",
      overrideAuthorized: false,
    },
    {
      id: "dec-4",
      decisionType: "escalation",
      outcome: "pending",
      priority: "high",
      agent: "Aria",
      agentRole: "Strategy Orchestrator",
      agentIcon: Brain,
      agentColor: "text-amber-400",
      title: "Escalate Sentinel Load Degradation",
      summary: "Sentinel response time exceeded 750ms threshold for 5+ minutes. Auto-scaling insufficient. Escalating for manual intervention.",
      reasoningChain: [
        {
          id: "rs-4-1",
          step: 1,
          description: "Anomaly detected: Sentinel avg response time 780ms (threshold: 500ms)",
          confidence: 95.0,
          timestamp: new Date(now - 3600000),
        },
        {
          id: "rs-4-2",
          step: 2,
          description: "Auto-scaling attempted: +2 compute units allocated. Response time improved to 620ms — still above threshold.",
          confidence: 88.0,
          timestamp: new Date(now - 3500000),
        },
        {
          id: "rs-4-3",
          step: 3,
          description: "Root cause: GDPR audit queue backlog causing thread contention. Manual redistribution recommended.",
          confidence: 91.5,
          timestamp: new Date(now - 3400000),
        },
        {
          id: "rs-4-4",
          step: 4,
          description: "Escalation to executive: Recommend temporarily redistributing compliance workload to Vault.",
          confidence: 87.0,
          timestamp: new Date(now - 3300000),
        },
      ],
      executionTrace: [
        {
          id: "et-4-1",
          action: "Auto-scaling triggered",
          agent: "System",
          status: "success",
          timestamp: new Date(now - 3500000),
          duration: "4.2s",
          details: "2 compute units allocated to Sentinel",
        },
        {
          id: "et-4-2",
          action: "Executive escalation notification sent",
          agent: "Aria",
          status: "success",
          timestamp: new Date(now - 3300000),
          duration: "0.6s",
          details: "Pending executive review",
        },
      ],
      timestamp: new Date(now - 3600000),
      confidenceScore: 91.5,
      constitutionalCompliance: true,
      constitutionalFlags: [],
      relatedTask: "Sentinel Load Management",
      duration: "5m 42s",
      overrideAuthorized: false,
    },
    {
      id: "dec-5",
      decisionType: "modification",
      outcome: "overridden",
      priority: "medium",
      agent: "Forge",
      agentRole: "Workflow Automation",
      agentIcon: Workflow,
      agentColor: "text-violet-400",
      title: "Modify Renewal Workflow Pricing Model",
      summary: "Dynamic pricing model adjusted for mid-market accounts. Original 8% uplift modified to 6% based on market conditions.",
      reasoningChain: [
        {
          id: "rs-5-1",
          step: 1,
          description: "Market analysis: Competitive pressure detected in mid-market segment",
          confidence: 85.0,
          evidenceSource: "nexus-market-intel",
          timestamp: new Date(now - 7200000),
        },
        {
          id: "rs-5-2",
          step: 2,
          description: "Original pricing model: 8% uplift across all mid-market renewals",
          confidence: 90.0,
          timestamp: new Date(now - 7190000),
        },
        {
          id: "rs-5-3",
          step: 3,
          description: "Adjusted recommendation: 6% uplift to maintain competitiveness while preserving margin",
          confidence: 88.5,
          timestamp: new Date(now - 7180000),
        },
      ],
      executionTrace: [
        {
          id: "et-5-1",
          action: "Pricing model recalculated",
          agent: "Forge",
          status: "success",
          timestamp: new Date(now - 7170000),
          duration: "1.8s",
          details: "6% uplift applied to 40 mid-market accounts",
        },
        {
          id: "et-5-2",
          action: "Executive override applied — reverted to 8%",
          agent: "Executive",
          status: "skipped",
          timestamp: new Date(now - 7100000),
          duration: "0s",
          details: "Override by executive decision",
        },
      ],
      timestamp: new Date(now - 7200000),
      confidenceScore: 88.5,
      constitutionalCompliance: true,
      constitutionalFlags: [],
      relatedTask: "Automated Renewal Deployment",
      duration: "1m 42s",
      overrideAuthorized: true,
    },
  ];
};

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */
const DecisionTypeBadge: React.FC<{ type: DecisionType }> = ({ type }) => {
  const config: Record<DecisionType, { color: string; label: string }> = {
    approval: { color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5", label: "APPROVAL" },
    denial: { color: "text-rose-400 border-rose-400/30 bg-rose-400/5", label: "DENIAL" },
    escalation: { color: "text-amber-400 border-amber-400/30 bg-amber-400/5", label: "ESCALATION" },
    delegation: { color: "text-violet-400 border-violet-400/30 bg-violet-400/5", label: "DELEGATION" },
    modification: { color: "text-sky-400 border-sky-400/30 bg-sky-400/5", label: "MODIFICATION" },
    validation: { color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5", label: "VALIDATION" },
  };

  const { color, label } = config[type];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[8px] font-semibold tracking-[0.12em] uppercase ${color}`}>
      {label}
    </span>
  );
};

const OutcomeBadge: React.FC<{ outcome: DecisionOutcome }> = ({ outcome }) => {
  const config: Record<DecisionOutcome, { color: string; icon: React.ComponentType<{ className?: string }>; label: string }> = {
    executed: { color: "text-emerald-400", icon: CheckCircle2, label: "EXECUTED" },
    rejected: { color: "text-rose-400", icon: XCircle, label: "REJECTED" },
    pending: { color: "text-amber-400", icon: Clock, label: "PENDING" },
    overridden: { color: "text-violet-400", icon: RotateCw, label: "OVERRIDDEN" },
    expired: { color: "text-white/40", icon: Clock, label: "EXPIRED" },
  };

  const { color, icon: Icon, label } = config[outcome];
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-medium ${color}`}>
      <Icon className="w-3 h-3" />
      {label}
    </span>
  );
};

const ConfidenceGauge: React.FC<{ score: number }> = ({ score }) => {
  const color = score >= 95 ? "text-emerald-400" : score >= 85 ? "text-sky-400" : score >= 70 ? "text-amber-400" : "text-rose-400";
  const bgColor = score >= 95 ? "bg-emerald-400" : score >= 85 ? "bg-sky-400" : score >= 70 ? "bg-amber-400" : "bg-rose-400";

  return (
    <div className="flex items-center gap-1.5">
      <div className="w-12 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${bgColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <span className={`text-[10px] font-mono font-medium ${color}`}>{score}%</span>
    </div>
  );
};

const ReasoningChainView: React.FC<{ steps: ReasoningStep[] }> = ({ steps }) => (
  <div className="space-y-2 pl-2 border-l-2 border-white/[0.06] ml-2">
    {steps.map((step, idx) => (
      <motion.div
        key={step.id}
        initial={{ opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: idx * 0.08, duration: 0.25 }}
        className="relative pl-4"
      >
        <div className="absolute left-[-5px] top-2 w-2.5 h-2.5 rounded-full bg-white/[0.08] border border-white/[0.12]" />
        <p className="text-[11px] text-white/60 font-light leading-relaxed">{step.description}</p>
        <div className="flex items-center gap-2 mt-0.5 text-[9px] text-white/35">
          <span className="font-mono text-sky-400/60">CI: {step.confidence}%</span>
          {step.constitutionalRule && (
            <span className="px-1 py-0.5 rounded bg-sky-400/[0.08] border border-sky-400/15 text-sky-400/60 font-mono">
              {step.constitutionalRule}
            </span>
          )}
        </div>
      </motion.div>
    ))}
  </div>
);

const ExecutionTraceView: React.FC<{ traces: ExecutionTrace[] }> = ({ traces }) => (
  <div className="space-y-1.5">
    {traces.map((trace, idx) => {
      const statusConfig = {
        success: { color: "text-emerald-400", bg: "bg-emerald-400" },
        failed: { color: "text-rose-400", bg: "bg-rose-400" },
        skipped: { color: "text-white/30", bg: "bg-white/30" },
      };
      const { color, bg } = statusConfig[trace.status];

      return (
        <motion.div
          key={trace.id}
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.06, duration: 0.2 }}
          className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-white/[0.02] transition-colors"
        >
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${bg}`} />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-white/60 leading-tight">{trace.action}</p>
            <p className="text-[9px] text-white/30 font-light">{trace.details}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 text-[9px] text-white/35">
            <span>{trace.agent}</span>
            <span className="text-white/15">·</span>
            <span>{trace.duration}</span>
          </div>
        </motion.div>
      );
    })}
  </div>
);

const DecisionCard: React.FC<{ decision: AIDecision; index: number }> = ({ decision, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = decision.agentIcon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`rounded-xl border transition-all duration-200 ${
        isExpanded
          ? "bg-white/[0.04] border-white/[0.12] shadow-lg shadow-black/20"
          : "bg-white/[0.02] border-white/[0.05] hover:border-white/[0.1]"
      }`}
    >
      {/* Card Header */}
      <div
        className="p-4 cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center flex-shrink-0 ${decision.agentColor}`}>
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-xs font-medium text-white/85 truncate">{decision.title}</h3>
                <DecisionTypeBadge type={decision.decisionType} />
              </div>
              <p className="text-[10px] text-white/40 font-light mt-0.5 line-clamp-2">{decision.summary}</p>
            </div>
          </div>
          <OutcomeBadge outcome={decision.outcome} />
        </div>

        {/* Meta Row */}
        <div className="flex items-center gap-3 text-[9px] text-white/35 flex-wrap">
          <span className="text-white/50 font-medium">{decision.agent}</span>
          <span className="text-white/15">·</span>
          <span>{decision.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <span className="text-white/15">·</span>
          <span>{decision.duration}</span>
          <span className="text-white/15">·</span>
          <ConfidenceGauge score={decision.confidenceScore} />
          {decision.constitutionalCompliance && (
            <span className="inline-flex items-center gap-1 text-emerald-400/70">
              <ShieldCheck className="w-2.5 h-2.5" />
              Compliant
            </span>
          )}
          {decision.overrideAuthorized && (
            <span className="inline-flex items-center gap-1 text-violet-400/70">
              <RotateCw className="w-2.5 h-2.5" />
              Override
            </span>
          )}
        </div>
      </div>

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
            <div className="px-4 pb-4 space-y-4 border-t border-white/[0.05] pt-4">
              {/* Reasoning Chain */}
              <div>
                <h4 className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Brain className="w-3 h-3 text-amber-400/70" />
                  Reasoning Chain
                </h4>
                <ReasoningChainView steps={decision.reasoningChain} />
              </div>

              {/* Execution Trace */}
              <div>
                <h4 className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <GitBranch className="w-3 h-3 text-emerald-400/70" />
                  Execution Trace
                </h4>
                <ExecutionTraceView traces={decision.executionTrace} />
              </div>

              {/* Footer Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-white/[0.04]">
                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[10px] text-white/50 hover:text-white/70 hover:bg-white/[0.06] transition-all">
                  <FileText className="w-3 h-3" /> Full Audit Log
                </button>
                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[10px] text-white/50 hover:text-white/70 hover:bg-white/[0.06] transition-all">
                  <Download className="w-3 h-3" /> Export JSON
                </button>
                <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-[10px] text-white/50 hover:text-white/70 hover:bg-white/[0.06] transition-all">
                  <ExternalLink className="w-3 h-3" /> Related Task
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expand indicator */}
      <div className="px-4 pb-2 flex justify-center">
        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
        </motion.div>
      </div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const DecisionLogViewer: React.FC = () => {
  const [decisions] = useState<AIDecision[]>(generateMockDecisions);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<DecisionType | "all">("all");
  const [outcomeFilter, setOutcomeFilter] = useState<DecisionOutcome | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<DecisionPriority | "all">("all");
  const [isFullscreen, setIsFullscreen] = useState(false);

  /* Filtering */
  const filteredDecisions = useMemo(() => {
    let result = decisions;

    if (typeFilter !== "all") result = result.filter((d) => d.decisionType === typeFilter);
    if (outcomeFilter !== "all") result = result.filter((d) => d.outcome === outcomeFilter);
    if (priorityFilter !== "all") result = result.filter((d) => d.priority === priorityFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.summary.toLowerCase().includes(q) ||
          d.agent.toLowerCase().includes(q) ||
          d.relatedTask.toLowerCase().includes(q)
      );
    }

    return result;
  }, [decisions, typeFilter, outcomeFilter, priorityFilter, searchQuery]);

  /* Stats */
  const stats: DecisionStats = useMemo(() => {
    const executed = decisions.filter((d) => d.outcome === "executed").length;
    const rejected = decisions.filter((d) => d.outcome === "rejected").length;
    const pending = decisions.filter((d) => d.outcome === "pending").length;
    const overridden = decisions.filter((d) => d.outcome === "overridden").length;
    const total = decisions.length;
    const avgConfidence = decisions.reduce((sum, d) => sum + d.confidenceScore, 0) / total;
    const compliant = decisions.filter((d) => d.constitutionalCompliance).length;

    return {
      total,
      executed,
      rejected,
      pending,
      overridden,
      avgConfidence: Math.round(avgConfidence * 10) / 10,
      complianceRate: Math.round((compliant / total) * 1000) / 10,
    };
  }, [decisions]);

  const typeFilters: { id: DecisionType | "all"; label: string }[] = [
    { id: "all", label: "All Types" },
    { id: "approval", label: "Approvals" },
    { id: "denial", label: "Denials" },
    { id: "escalation", label: "Escalations" },
    { id: "validation", label: "Validations" },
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
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Gavel className="w-4 h-4 text-rose-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                AI Decision Log
              </h2>
              <p className="text-[11px] text-white/40 font-light">
                {stats.total} decisions · {stats.complianceRate}% constitutional compliance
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
              <Download className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats Pills */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {stats.executed} Executed
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <XCircle className="w-3 h-3 text-rose-400" /> {stats.rejected} Rejected
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Clock className="w-3 h-3 text-amber-400" /> {stats.pending} Pending
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Target className="w-3 h-3 text-sky-400" /> Avg CI: {stats.avgConfidence}%
          </span>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search decisions, agents, tasks..."
              className="w-full pl-9 pr-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/70 placeholder:text-white/25 focus:outline-none focus:border-white/[0.15] transition-all"
            />
          </div>
          <select
            value={outcomeFilter}
            onChange={(e) => setOutcomeFilter(e.target.value as DecisionOutcome | "all")}
            className="px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/60 focus:outline-none focus:border-white/[0.15] cursor-pointer"
          >
            <option value="all">All Outcomes</option>
            <option value="executed">Executed</option>
            <option value="rejected">Rejected</option>
            <option value="pending">Pending</option>
            <option value="overridden">Overridden</option>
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

      {/* Decision List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filteredDecisions.length > 0 ? (
            filteredDecisions.map((decision, index) => (
              <DecisionCard key={decision.id} decision={decision} index={index} />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <FileText className="w-8 h-8 text-white/10 mb-3" />
              <p className="text-sm text-white/30 font-light">No decisions match your filters</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <span className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-emerald-400/50" />
              {stats.complianceRate}% compliant
            </span>
            <span className="flex items-center gap-1.5">
              <Target className="w-3 h-3 text-sky-400/50" />
              {stats.avgConfidence}% avg confidence
            </span>
          </span>
          <span className="uppercase tracking-widest text-[9px]">Decision Audit Log</span>
        </div>
      </div>
    </GlassCard>
  );
};

export default DecisionLogViewer;
  
