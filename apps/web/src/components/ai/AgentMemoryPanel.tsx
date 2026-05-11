"use client";

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Brain,
  Search,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Clock,
  Zap,
  Layers,
  Database,
  CircleDot,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Target,
  FileText,
  ArrowRight,
  RotateCw,
  Filter,
  Download,
  Copy,
  X,
  MemoryStick,
  BarChart4,
  Activity,
  Cpu,
  TrendingUp,
  Calendar,
  Hash,
  Link2,
  GitBranch,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type MemoryType = "episodic" | "semantic" | "procedural" | "contextual" | "vector";
type MemoryStrength = "strong" | "moderate" | "weak" | "fading";

interface MemoryEmbedding {
  id: string;
  vector: number[];
  dimension: number;
  similarity: number;
}

interface MemorySnapshot {
  id: string;
  timestamp: Date;
  agent: string;
  agentColor: string;
  summary: string;
  contextSize: number;
  tokenCount: number;
  keyInsights: string[];
}

interface AIMemory {
  id: string;
  type: MemoryType;
  agent: string;
  agentColor: string;
  title: string;
  content: string;
  strength: MemoryStrength;
  timestamp: Date;
  lastAccessed: Date;
  accessCount: number;
  tokenSize: number;
  embedding: MemoryEmbedding;
  tags: string[];
  relatedMemories: string[];
  confidenceScore: number;
  contextWindow: string;
}

interface MemoryStats {
  totalMemories: number;
  totalTokens: number;
  avgConfidence: number;
  strongestType: MemoryType;
  recentAccesses: number;
  contextUtilization: number;
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const generateMockMemories = (): AIMemory[] => {
  const now = Date.now();
  return [
    {
      id: "mem-1",
      type: "episodic",
      agent: "Aria",
      agentColor: "text-amber-400",
      title: "GuardianCorp Q3 recovery orchestration",
      content: "Initiated multi-agent recovery pipeline for GuardianCorp. Delegated revenue analysis to Nexus, compliance validation to Sentinel, and workflow execution to Forge. Recovery probability assessed at 94.2%.",
      strength: "strong",
      timestamp: new Date(now - 7200000),
      lastAccessed: new Date(now - 60000),
      accessCount: 14,
      tokenSize: 2048,
      embedding: { id: "emb-1", vector: [], dimension: 1536, similarity: 0.94 },
      tags: ["recovery", "revenue", "GuardianCorp", "orchestration"],
      relatedMemories: ["mem-3", "mem-5"],
      confidenceScore: 94.2,
      contextWindow: "Q3-2026-Enterprises",
    },
    {
      id: "mem-2",
      type: "semantic",
      agent: "Nexus",
      agentColor: "text-emerald-400",
      title: "Enterprise churn pattern: declining engagement signals",
      content: "Identified correlation between support ticket frequency reduction and churn probability. Accounts with >40% drop in ticket volume show 3.2x higher churn risk within 90 days.",
      strength: "strong",
      timestamp: new Date(now - 14400000),
      lastAccessed: new Date(now - 300000),
      accessCount: 28,
      tokenSize: 1536,
      embedding: { id: "emb-2", vector: [], dimension: 1536, similarity: 0.89 },
      tags: ["churn", "analytics", "patterns", "revenue-intel"],
      relatedMemories: ["mem-1"],
      confidenceScore: 96.8,
      contextWindow: "Revenue-Intelligence-Model-v3",
    },
    {
      id: "mem-3",
      type: "procedural",
      agent: "Forge",
      agentColor: "text-violet-400",
      title: "GDPR-compliant recovery workflow sequence",
      content: "Standardized 4-step recovery workflow with constitutional constraints: 1) Consent verification, 2) Personalized re-engagement, 3) Value demonstration, 4) Escalation if no response within 48h.",
      strength: "strong",
      timestamp: new Date(now - 28800000),
      lastAccessed: new Date(now - 120000),
      accessCount: 42,
      tokenSize: 3072,
      embedding: { id: "emb-3", vector: [], dimension: 1536, similarity: 0.97 },
      tags: ["workflow", "GDPR", "recovery", "compliance"],
      relatedMemories: ["mem-1", "mem-4"],
      confidenceScore: 98.5,
      contextWindow: "Workflow-Library-v2",
    },
    {
      id: "mem-4",
      type: "contextual",
      agent: "Sentinel",
      agentColor: "text-sky-400",
      title: "GDPR Annex D compliance requirements",
      content: "Active constitutional rules: Data retention limits (24 months), Right-to-erasure processing (<30 days), Cross-border transfer restrictions (EU-only), Consent re-verification (annual).",
      strength: "moderate",
      timestamp: new Date(now - 86400000),
      lastAccessed: new Date(now - 900000),
      accessCount: 56,
      tokenSize: 4096,
      embedding: { id: "emb-4", vector: [], dimension: 1536, similarity: 0.91 },
      tags: ["GDPR", "compliance", "constitution", "EU"],
      relatedMemories: ["mem-3"],
      confidenceScore: 100,
      contextWindow: "Constitutional-Rules-v15",
    },
    {
      id: "mem-5",
      type: "episodic",
      agent: "Vault",
      agentColor: "text-rose-400",
      title: "DataPulse discount denial decision",
      content: "Denied automated 22% discount for DataPulse renewal. Constitutional pricing floor violation detected. Executive override required. Account engagement score: 6.2/10 — moderate retention risk.",
      strength: "moderate",
      timestamp: new Date(now - 36000000),
      lastAccessed: new Date(now - 1800000),
      accessCount: 19,
      tokenSize: 2560,
      embedding: { id: "emb-5", vector: [], dimension: 1536, similarity: 0.86 },
      tags: ["denial", "pricing", "DataPulse", "governance"],
      relatedMemories: [],
      confidenceScore: 96.5,
      contextWindow: "Governance-Decisions-Q3",
    },
    {
      id: "mem-6",
      type: "vector",
      agent: "Nexus",
      agentColor: "text-emerald-400",
      title: "Account similarity cluster: at-risk enterprises",
      content: "Vector embedding cluster identified 7 accounts with behavioral similarity to previously churned enterprises. Cosine similarity >0.85 to historical churn vectors.",
      strength: "fading",
      timestamp: new Date(now - 172800000),
      lastAccessed: new Date(now - 7200000),
      accessCount: 8,
      tokenSize: 1280,
      embedding: { id: "emb-6", vector: [], dimension: 1536, similarity: 0.85 },
      tags: ["clustering", "vectors", "similarity", "risk"],
      relatedMemories: ["mem-2"],
      confidenceScore: 82.1,
      contextWindow: "Vector-DB-Enterprise",
    },
    {
      id: "mem-7",
      type: "contextual",
      agent: "Aria",
      agentColor: "text-amber-400",
      title: "Q3 board meeting strategic priorities",
      content: "Executive priorities: Revenue recovery ($4.2M pipeline at risk), Compliance modernization (GDPR Annex D deadline Q4), AI workforce expansion (2 new agents planned).",
      strength: "moderate",
      timestamp: new Date(now - 43200000),
      lastAccessed: new Date(now - 3600000),
      accessCount: 12,
      tokenSize: 2048,
      embedding: { id: "emb-7", vector: [], dimension: 1536, similarity: 0.79 },
      tags: ["strategy", "executive", "Q3", "priorities"],
      relatedMemories: ["mem-1", "mem-4"],
      confidenceScore: 91.0,
      contextWindow: "Executive-Brief-Q3",
    },
    {
      id: "mem-8",
      type: "semantic",
      agent: "Sentinel",
      agentColor: "text-sky-400",
      title: "Constitutional rule precedence hierarchy",
      content: "Rule precedence: 1) Data privacy (GDPR Annex D), 2) Pricing governance (FLOOR_V15), 3) AI decision authority limits, 4) Escalation thresholds. Higher precedence rules cannot be overridden.",
      strength: "strong",
      timestamp: new Date(now - 604800000),
      lastAccessed: new Date(now - 4500000),
      accessCount: 64,
      tokenSize: 5120,
      embedding: { id: "emb-8", vector: [], dimension: 1536, similarity: 0.99 },
      tags: ["constitution", "rules", "governance", "precedence"],
      relatedMemories: ["mem-4"],
      confidenceScore: 100,
      contextWindow: "Constitutional-Core",
    },
  ];
};

const generateMockSnapshots = (): MemorySnapshot[] => [
  {
    id: "snap-1",
    timestamp: new Date(Date.now() - 3600000),
    agent: "Aria",
    agentColor: "text-amber-400",
    summary: "Orchestration state: 3 active pipelines, 12 tasks in queue, mesh efficiency 94.7%",
    contextSize: 24576,
    tokenCount: 18432,
    keyInsights: ["GuardianCorp recovery at 68%", "Sentinel load elevated", "2 decisions pending"],
  },
  {
    id: "snap-2",
    timestamp: new Date(Date.now() - 7200000),
    agent: "Nexus",
    agentColor: "text-emerald-400",
    summary: "Revenue intelligence: 7 at-risk accounts identified, $4.2M pipeline exposure",
    contextSize: 16384,
    tokenCount: 12288,
    keyInsights: ["3 high-value accounts disengaging", "Churn probability model updated", "Market competitive pressure increasing"],
  },
  {
    id: "snap-3",
    timestamp: new Date(Date.now() - 14400000),
    agent: "Sentinel",
    agentColor: "text-sky-400",
    summary: "Compliance state: 42 contracts pending GDPR audit, 3 constitutional flags active",
    contextSize: 32768,
    tokenCount: 24576,
    keyInsights: ["GDPR Annex D deadline approaching", "2 constitutional overrides requested", "EU region fully compliant"],
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const MemoryTypeBadge: React.FC<{ type: MemoryType }> = ({ type }) => {
  const config: Record<MemoryType, { color: string; icon: React.ComponentType<{ className?: string }>; label: string }> = {
    episodic: { color: "text-amber-400 border-amber-400/30 bg-amber-400/5", icon: Clock, label: "EPISODIC" },
    semantic: { color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5", icon: Brain, label: "SEMANTIC" },
    procedural: { color: "text-violet-400 border-violet-400/30 bg-violet-400/5", icon: GitBranch, label: "PROCEDURAL" },
    contextual: { color: "text-sky-400 border-sky-400/30 bg-sky-400/5", icon: Layers, label: "CONTEXTUAL" },
    vector: { color: "text-rose-400 border-rose-400/30 bg-rose-400/5", icon: Hash, label: "VECTOR" },
  };

  const { color, icon: Icon, label } = config[type];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-semibold tracking-[0.1em] uppercase ${color}`}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
};

const StrengthIndicator: React.FC<{ strength: MemoryStrength }> = ({ strength }) => {
  const config: Record<MemoryStrength, { color: string; bars: number; label: string }> = {
    strong: { color: "bg-emerald-400", bars: 4, label: "Strong" },
    moderate: { color: "bg-sky-400", bars: 3, label: "Moderate" },
    weak: { color: "bg-amber-400", bars: 2, label: "Weak" },
    fading: { color: "bg-rose-400/50", bars: 1, label: "Fading" },
  };

  const { color, bars, label } = config[strength];

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={`w-1 h-3 rounded-full transition-all ${bar <= bars ? color : "bg-white/[0.06]"}`}
          />
        ))}
      </div>
      <span className="text-[9px] text-white/35 font-light">{label}</span>
    </div>
  );
};

const MemoryCard: React.FC<{ memory: AIMemory; index: number; isSelected: boolean; onSelect: (id: string) => void }> = ({
  memory,
  index,
  isSelected,
  onSelect,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      whileHover={{ scale: 1.01 }}
      onClick={() => onSelect(memory.id)}
      className={`p-3.5 rounded-xl border cursor-pointer transition-all duration-200 group ${
        isSelected
          ? "bg-white/[0.05] border-white/[0.15] shadow-lg shadow-black/20 ring-1 ring-white/[0.06]"
          : "bg-white/[0.02] border-white/[0.05] hover:border-white/[0.1] hover:bg-white/[0.03]"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-[10px] font-medium ${memory.agentColor}`}>{memory.agent}</span>
          <MemoryTypeBadge type={memory.type} />
        </div>
        <span className="text-[9px] text-white/30 font-mono flex-shrink-0">{memory.tokenSize.toLocaleString()} tokens</span>
      </div>

      <h3 className="text-xs font-medium text-white/80 mb-1 line-clamp-1">{memory.title}</h3>
      <p className="text-[10px] text-white/45 font-light leading-relaxed line-clamp-2 mb-2.5">
        {memory.content}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-[9px] text-white/30">
        <StrengthIndicator strength={memory.strength} />
        <div className="flex items-center gap-2">
          <span className="text-sky-400/60 font-mono">{(memory.embedding.similarity * 100).toFixed(0)}% sim</span>
          <span className="text-white/15">·</span>
          <span>{memory.accessCount}x accessed</span>
        </div>
      </div>

      {/* Tags */}
      <div className="flex items-center gap-1 mt-2 pt-2 border-t border-white/[0.03] flex-wrap">
        {memory.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="px-1.5 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.04] text-[8px] text-white/40">
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

const MemoryDetail: React.FC<{ memory: AIMemory; onClose: () => void }> = ({ memory, onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 12 }}
    className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.1] space-y-4"
  >
    {/* Header */}
    <div className="flex items-start justify-between">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs font-medium ${memory.agentColor}`}>{memory.agent}</span>
          <MemoryTypeBadge type={memory.type} />
          <span className="text-[9px] text-white/30 font-mono">{memory.tokenSize.toLocaleString()} tokens</span>
        </div>
        <h3 className="text-sm font-medium text-white/85">{memory.title}</h3>
      </div>
      <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors">
        <X className="w-4 h-4 text-white/40" />
      </button>
    </div>

    {/* Content */}
    <p className="text-[12px] text-white/60 font-light leading-relaxed">{memory.content}</p>

    {/* Metrics */}
    <div className="grid grid-cols-3 gap-3">
      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
        <div className="text-[8px] text-white/35 uppercase tracking-wider mb-1">Similarity</div>
        <div className="text-sm font-mono text-sky-400">{(memory.embedding.similarity * 100).toFixed(1)}%</div>
      </div>
      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
        <div className="text-[8px] text-white/35 uppercase tracking-wider mb-1">Confidence</div>
        <div className="text-sm font-mono text-emerald-400">{memory.confidenceScore}%</div>
      </div>
      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.05]">
        <div className="text-[8px] text-white/35 uppercase tracking-wider mb-1">Accessed</div>
        <div className="text-sm font-mono text-white/60">{memory.accessCount}x</div>
      </div>
    </div>

    {/* Context Window */}
    <div className="p-2.5 rounded-lg bg-sky-400/[0.04] border border-sky-400/10 flex items-center gap-2">
      <Layers className="w-3.5 h-3.5 text-sky-400/60" />
      <span className="text-[10px] text-sky-400/70 font-mono">{memory.contextWindow}</span>
    </div>

    {/* Related Memories */}
    {memory.relatedMemories.length > 0 && (
      <div>
        <span className="text-[9px] text-white/40 uppercase tracking-wider">Related Memories</span>
        <div className="flex items-center gap-1.5 mt-1.5">
          {memory.relatedMemories.map((rel) => (
            <span key={rel} className="px-2 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-[10px] text-white/50 font-mono">
              {rel}
            </span>
          ))}
        </div>
      </div>
    )}

    {/* Timestamps */}
    <div className="flex items-center gap-4 text-[9px] text-white/30 pt-2 border-t border-white/[0.04]">
      <span>Created: {memory.timestamp.toLocaleString()}</span>
      <span className="text-white/15">·</span>
      <span>Last accessed: {memory.lastAccessed.toLocaleString()}</span>
    </div>
  </motion.div>
);

const SnapshotTimeline: React.FC<{ snapshots: MemorySnapshot[] }> = ({ snapshots }) => (
  <div className="space-y-1 relative">
    <div className="absolute left-[11px] top-2 bottom-2 w-px bg-white/[0.06]" />
    {snapshots.map((snap, idx) => (
      <motion.div
        key={snap.id}
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: idx * 0.08, duration: 0.25 }}
        className="flex gap-3 pl-0"
      >
        <div className="relative flex-shrink-0 mt-1.5">
          <div className={`w-3 h-3 rounded-full border-2 ${snap.agentColor.replace("text-", "border-")} bg-black relative z-10`} />
        </div>
        <div className="flex-1 pb-3">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-medium ${snap.agentColor}`}>{snap.agent}</span>
            <span className="text-[9px] text-white/30">{snap.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          </div>
          <p className="text-[10px] text-white/50 font-light leading-relaxed mb-1">{snap.summary}</p>
          <div className="flex items-center gap-1.5 flex-wrap">
            {snap.keyInsights.map((insight, i) => (
              <span key={i} className="px-1.5 py-0.5 rounded-full bg-white/[0.02] border border-white/[0.04] text-[8px] text-white/40">
                {insight}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-1 text-[8px] text-white/25">
            <span>{(snap.contextSize / 1024).toFixed(0)}K context</span>
            <span className="text-white/10">·</span>
            <span>{snap.tokenCount.toLocaleString()} tokens</span>
          </div>
        </div>
      </motion.div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const AgentMemoryPanel: React.FC = () => {
  const [memories] = useState<AIMemory[]>(generateMockMemories);
  const [snapshots] = useState<MemorySnapshot[]>(generateMockSnapshots);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<MemoryType | "all">("all");
  const [strengthFilter, setStrengthFilter] = useState<MemoryStrength | "all">("all");
  const [selectedMemory, setSelectedMemory] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"memories" | "snapshots">("memories");
  const [isFullscreen, setIsFullscreen] = useState(false);

  /* Filtering */
  const filteredMemories = useMemo(() => {
    let result = memories;

    if (typeFilter !== "all") result = result.filter((m) => m.type === typeFilter);
    if (strengthFilter !== "all") result = result.filter((m) => m.strength === strengthFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.content.toLowerCase().includes(q) ||
          m.agent.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    return result;
  }, [memories, typeFilter, strengthFilter, searchQuery]);

  /* Stats */
  const stats: MemoryStats = useMemo(() => {
    const total = memories.length;
    const totalTokens = memories.reduce((sum, m) => sum + m.tokenSize, 0);
    const avgConfidence = memories.reduce((sum, m) => sum + m.confidenceScore, 0) / total;
    const recentAccesses = memories.filter((m) => Date.now() - m.lastAccessed.getTime() < 3600000).length;
    const typeCount: Record<MemoryType, number> = { episodic: 0, semantic: 0, procedural: 0, contextual: 0, vector: 0 };
    memories.forEach((m) => typeCount[m.type]++);

    let strongestType: MemoryType = "episodic";
    let maxCount = 0;
    (Object.keys(typeCount) as MemoryType[]).forEach((t) => {
      if (typeCount[t] > maxCount) { maxCount = typeCount[t]; strongestType = t; }
    });

    return {
      totalMemories: total,
      totalTokens,
      avgConfidence: Math.round(avgConfidence * 10) / 10,
      strongestType,
      recentAccesses,
      contextUtilization: Math.round((totalTokens / 102400) * 100),
    };
  }, [memories]);

  const selectedMemoryData = useMemo(
    () => memories.find((m) => m.id === selectedMemory),
    [memories, selectedMemory]
  );

  const typeFilters: { id: MemoryType | "all"; label: string }[] = [
    { id: "all", label: "All" },
    { id: "episodic", label: "Episodic" },
    { id: "semantic", label: "Semantic" },
    { id: "procedural", label: "Procedural" },
    { id: "contextual", label: "Contextual" },
    { id: "vector", label: "Vector" },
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
              animate={{ opacity: [1, 0.8, 1], scale: [1, 1.03, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Brain className="w-4 h-4 text-violet-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                Agent Memory Panel
              </h2>
              <p className="text-[11px] text-white/40 font-light">
                {stats.totalMemories} memories · {(stats.totalTokens / 1024).toFixed(0)}K tokens · {stats.contextUtilization}% utilized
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
            <Database className="w-3 h-3 text-emerald-400" /> {stats.totalMemories} Total
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Activity className="w-3 h-3 text-sky-400" /> {stats.recentAccesses} Recent
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Target className="w-3 h-3 text-amber-400" /> {stats.avgConfidence}% Avg CI
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.02] border border-white/[0.05] text-[10px] text-white/50">
            <Cpu className="w-3 h-3 text-violet-400" /> {stats.contextUtilization}% Utilized
          </span>
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-1 mb-3">
          {[
            { id: "memories" as const, label: "Memory Store", icon: Database },
            { id: "snapshots" as const, label: "Snapshots", icon: Calendar },
          ].map((tab) => {
            const TabIcon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => { setActiveView(tab.id); setSelectedMemory(null); }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-medium tracking-wide transition-all duration-200 ${
                  activeView === tab.id
                    ? "bg-white/[0.08] text-white/90 border border-white/[0.1]"
                    : "text-white/40 hover:text-white/60 border border-transparent"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories..."
              className="w-full pl-9 pr-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/70 placeholder:text-white/25 focus:outline-none focus:border-white/[0.15] transition-all"
            />
          </div>
          <select
            value={strengthFilter}
            onChange={(e) => setStrengthFilter(e.target.value as MemoryStrength | "all")}
            className="px-3 py-2 bg-white/[0.02] border border-white/[0.06] rounded-lg text-xs text-white/60 focus:outline-none focus:border-white/[0.15] cursor-pointer"
          >
            <option value="all">All Strengths</option>
            <option value="strong">Strong</option>
            <option value="moderate">Moderate</option>
            <option value="weak">Weak</option>
            <option value="fading">Fading</option>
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

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 custom-scrollbar">
        <AnimatePresence mode="wait">
          {activeView === "memories" ? (
            <motion.div key="memories" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              {/* Selected Memory Detail */}
              <AnimatePresence>
                {selectedMemoryData && (
                  <MemoryDetail
                    memory={selectedMemoryData}
                    onClose={() => setSelectedMemory(null)}
                  />
                )}
              </AnimatePresence>

              {/* Memory Grid */}
              <div className="grid grid-cols-1 gap-3">
                <AnimatePresence mode="popLayout">
                  {filteredMemories.length > 0 ? (
                    filteredMemories.map((memory, index) => (
                      <MemoryCard
                        key={memory.id}
                        memory={memory}
                        index={index}
                        isSelected={selectedMemory === memory.id}
                        onSelect={(id) => setSelectedMemory(id === selectedMemory ? null : id)}
                      />
                    ))
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex flex-col items-center justify-center py-16"
                    >
                      <Database className="w-8 h-8 text-white/10 mb-3" />
                      <p className="text-sm text-white/30 font-light">No memories match your filters</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div key="snapshots" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SnapshotTimeline snapshots={snapshots} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Hash className="w-3 h-3 text-violet-400/50" />
              <span>{stats.totalTokens.toLocaleString()} tokens stored</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Link2 className="w-3 h-3 text-sky-400/50" />
              <span>{stats.totalMemories} memories indexed</span>
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-violet-400"
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            vector store active
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default AgentMemoryPanel;
