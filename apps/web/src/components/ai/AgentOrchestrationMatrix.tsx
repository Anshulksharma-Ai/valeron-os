"use client";

import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Gavel,
  GitBranch,
  ArrowRightLeft,
  Zap,
  Radio,
  Network,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Filter,
  MoreHorizontal,
  ChevronRight,
  Sparkles,
  Activity,
  Target,
  Layers,
  Clock,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

interface OrchestrationNode {
  id: string;
  agentId: string;
  agentName: string;
  agentRole: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  x: number;
  y: number;
  status: "active" | "idle" | "processing" | "error";
  load: number;
  activeConnections: number;
  delegatedTasks: number;
  completedTasks: number;
}

interface OrchestrationEdge {
  id: string;
  source: string;
  target: string;
  type: "delegation" | "handoff" | "validation" | "advisory";
  active: boolean;
  bandwidth: number;
  taskCount: number;
  latency: number;
}

interface ActiveRoute {
  id: string;
  path: string[];
  task: string;
  priority: "critical" | "high" | "medium" | "low";
  progress: number;
  status: "routing" | "executing" | "validating" | "complete";
}

interface DelegationEvent {
  id: string;
  from: string;
  to: string;
  task: string;
  timestamp: Date;
  type: "delegation" | "escalation" | "consultation";
}

/* ------------------------------------------------------------------ */
/*  Mock Data                                                         */
/* ------------------------------------------------------------------ */

const mockNodes: OrchestrationNode[] = [
  {
    id: "node-aria",
    agentId: "agent-aria",
    agentName: "Aria",
    agentRole: "Strategy Orchestrator",
    icon: Brain,
    color: "#F59E0B",
    x: 30,
    y: 25,
    status: "active",
    load: 72,
    activeConnections: 4,
    delegatedTasks: 23,
    completedTasks: 18,
  },
  {
    id: "node-nexus",
    agentId: "agent-nexus",
    agentName: "Nexus",
    agentRole: "Revenue Intelligence",
    icon: BarChart3,
    color: "#10B981",
    x: 65,
    y: 15,
    status: "processing",
    load: 85,
    activeConnections: 3,
    delegatedTasks: 19,
    completedTasks: 14,
  },
  {
    id: "node-sentinel",
    agentId: "agent-sentinel",
    agentName: "Sentinel",
    agentRole: "Compliance Guardian",
    icon: ShieldCheck,
    color: "#38BDF8",
    x: 70,
    y: 55,
    status: "active",
    load: 45,
    activeConnections: 2,
    delegatedTasks: 8,
    completedTasks: 6,
  },
  {
    id: "node-forge",
    agentId: "agent-forge",
    agentName: "Forge",
    agentRole: "Workflow Automation",
    icon: Workflow,
    color: "#8B5CF6",
    x: 20,
    y: 60,
    status: "processing",
    load: 90,
    activeConnections: 3,
    delegatedTasks: 31,
    completedTasks: 27,
  },
  {
    id: "node-vault",
    agentId: "agent-vault",
    agentName: "Vault",
    agentRole: "Decision Governance",
    icon: Gavel,
    color: "#F43F5E",
    x: 45,
    y: 75,
    status: "idle",
    load: 20,
    activeConnections: 2,
    delegatedTasks: 5,
    completedTasks: 4,
  },
];

const mockEdges: OrchestrationEdge[] = [
  {
    id: "edge-1",
    source: "node-aria",
    target: "node-nexus",
    type: "delegation",
    active: true,
    bandwidth: 85,
    taskCount: 12,
    latency: 45,
  },
  {
    id: "edge-2",
    source: "node-aria",
    target: "node-sentinel",
    type: "validation",
    active: true,
    bandwidth: 60,
    taskCount: 6,
    latency: 30,
  },
  {
    id: "edge-3",
    source: "node-aria",
    target: "node-forge",
    type: "handoff",
    active: true,
    bandwidth: 95,
    taskCount: 18,
    latency: 25,
  },
  {
    id: "edge-4",
    source: "node-aria",
    target: "node-vault",
    type: "advisory",
    active: false,
    bandwidth: 20,
    taskCount: 2,
    latency: 60,
  },
  {
    id: "edge-5",
    source: "node-nexus",
    target: "node-sentinel",
    type: "validation",
    active: true,
    bandwidth: 40,
    taskCount: 3,
    latency: 55,
  },
  {
    id: "edge-6",
    source: "node-nexus",
    target: "node-forge",
    type: "handoff",
    active: true,
    bandwidth: 70,
    taskCount: 9,
    latency: 35,
  },
  {
    id: "edge-7",
    source: "node-forge",
    target: "node-sentinel",
    type: "validation",
    active: true,
    bandwidth: 75,
    taskCount: 11,
    latency: 20,
  },
];

const mockRoutes: ActiveRoute[] = [
  {
    id: "route-1",
    path: ["Aria", "Nexus", "Forge", "Sentinel"],
    task: "GuardianCorp Recovery",
    priority: "critical",
    progress: 68,
    status: "executing",
  },
  {
    id: "route-2",
    path: ["Aria", "Sentinel", "Vault"],
    task: "GDPR Compliance Audit",
    priority: "critical",
    progress: 89,
    status: "validating",
  },
  {
    id: "route-3",
    path: ["Aria", "Nexus", "Forge"],
    task: "Pipeline Risk Assessment",
    priority: "high",
    progress: 42,
    status: "executing",
  },
  {
    id: "route-4",
    path: ["Aria", "Forge", "Sentinel", "Vault"],
    task: "Automated Renewal Deployment",
    priority: "high",
    progress: 0,
    status: "routing",
  },
];

const mockDelegations: DelegationEvent[] = [
  {
    id: "del-1",
    from: "Aria",
    to: "Nexus",
    task: "Revenue analysis delegation for Q3 pipeline",
    timestamp: new Date(Date.now() - 30000),
    type: "delegation",
  },
  {
    id: "del-2",
    from: "Aria",
    to: "Forge",
    task: "Workflow execution handoff for GuardianCorp",
    timestamp: new Date(Date.now() - 60000),
    type: "handoff",
  },
  {
    id: "del-3",
    from: "Nexus",
    to: "Sentinel",
    task: "Compliance validation request for DataPulse",
    timestamp: new Date(Date.now() - 90000),
    type: "consultation",
  },
  {
    id: "del-4",
    from: "Forge",
    to: "Vault",
    task: "Governance check escalation",
    timestamp: new Date(Date.now() - 120000),
    type: "escalation",
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const NodeTooltip: React.FC<{ node: OrchestrationNode }> = ({ node }) => {
  const Icon = node.icon;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 4 }}
      className="absolute z-50 w-56 p-3 rounded-xl bg-black/90 border border-white/[0.1] backdrop-blur-xl shadow-2xl"
      style={{ left: node.x - 7, top: node.y - 14 }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-3.5 h-3.5" style={{ color: node.color }} />
        <span className="text-xs font-medium text-white/90">{node.agentName}</span>
        <span className="text-[10px] text-white/40">· {node.agentRole}</span>
      </div>
      <div className="space-y-1.5 text-[10px] text-white/50">
        <div className="flex justify-between">
          <span>Load</span>
          <span className="text-white/70 font-mono">{node.load}%</span>
        </div>
        <div className="flex justify-between">
          <span>Active Connections</span>
          <span className="text-white/70 font-mono">{node.activeConnections}</span>
        </div>
        <div className="flex justify-between">
          <span>Tasks Delegated</span>
          <span className="text-white/70 font-mono">{node.delegatedTasks}</span>
        </div>
        <div className="flex justify-between">
          <span>Completed</span>
          <span className="text-emerald-400 font-mono">{node.completedTasks}</span>
        </div>
      </div>
    </motion.div>
  );
};

const OrchestrationMesh: React.FC<{
  nodes: OrchestrationNode[];
  edges: OrchestrationEdge[];
  scale: number;
  hoveredNode: string | null;
  onNodeHover: (id: string | null) => void;
}> = ({ nodes, edges, scale, hoveredNode, onNodeHover }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerWidth = 700;
  const containerHeight = 380;
  const paddingX = 60;
  const paddingY = 50;

  const scaleX = (x: number) => paddingX + (x / 100) * (containerWidth - 2 * paddingX);
  const scaleY = (y: number) => paddingY + (y / 100) * (containerHeight - 2 * paddingY);

  const edgeTypeConfig: Record<OrchestrationEdge["type"], { dash: string; opacity: number }> = {
    delegation: { dash: "6 3", opacity: 0.8 },
    handoff: { dash: "none", opacity: 0.6 },
    validation: { dash: "3 4", opacity: 0.5 },
    advisory: { dash: "2 6", opacity: 0.3 },
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${containerWidth} ${containerHeight}`}
      className="w-full h-full"
      style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}
    >
      <defs>
        {edges.map((edge) => (
          <linearGradient key={`grad-${edge.id}`} id={`grad-${edge.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={nodes.find((n) => n.id === edge.source)?.color || "#fff"} stopOpacity={0.6} />
            <stop offset="100%" stopColor={nodes.find((n) => n.id === edge.target)?.color || "#fff"} stopOpacity={0.6} />
          </linearGradient>
        ))}
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Edges */}
      {edges.map((edge) => {
        const sourceNode = nodes.find((n) => n.id === edge.source);
        const targetNode = nodes.find((n) => n.id === edge.target);
        if (!sourceNode || !targetNode) return null;

        const config = edgeTypeConfig[edge.type];
        const isHovered = hoveredNode && (hoveredNode === edge.source || hoveredNode === edge.target);

        return (
          <g key={edge.id}>
            <motion.line
              x1={scaleX(sourceNode.x)}
              y1={scaleY(sourceNode.y)}
              x2={scaleX(targetNode.x)}
              y2={scaleY(targetNode.y)}
              stroke={`url(#grad-${edge.id})`}
              strokeWidth={isHovered ? 2.5 : 1.5}
              strokeDasharray={config.dash}
              opacity={isHovered ? 1 : edge.active ? config.opacity : 0.15}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
            {edge.active && edge.bandwidth > 50 && (
              <motion.circle
                r={3}
                fill={sourceNode.color}
                opacity={0.8}
                initial={{ cx: scaleX(sourceNode.x), cy: scaleY(sourceNode.y) }}
                animate={{
                  cx: [scaleX(sourceNode.x), scaleX(targetNode.x), scaleX(sourceNode.x)],
                  cy: [scaleY(sourceNode.y), scaleY(targetNode.y), scaleY(sourceNode.y)],
                }}
                transition={{
                  duration: 2 + edge.taskCount * 0.3,
                  repeat: Infinity,
                  ease: "linear",
                }}
                filter="url(#glow)"
              />
            )}
          </g>
        );
      })}

      {/* Nodes */}
      {nodes.map((node) => {
        const Icon = node.icon;
        const isHovered = hoveredNode === node.id;
        const r = isHovered ? 22 : 18;

        return (
          <g
            key={node.id}
            onMouseEnter={() => onNodeHover(node.id)}
            onMouseLeave={() => onNodeHover(null)}
            style={{ cursor: "pointer" }}
          >
            {/* Pulse ring */}
            {node.status === "processing" && (
              <motion.circle
                cx={scaleX(node.x)}
                cy={scaleY(node.y)}
                r={r + 6}
                fill="none"
                stroke={node.color}
                strokeWidth={1}
                opacity={0}
                animate={{ r: [r + 6, r + 18], opacity: [0.4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            {/* Outer circle */}
            <motion.circle
              cx={scaleX(node.x)}
              cy={scaleY(node.y)}
              r={r}
              fill="rgba(0,0,0,0.8)"
              stroke={node.color}
              strokeWidth={isHovered ? 2.5 : 1.5}
              animate={{
                scale: node.status === "active" ? [1, 1.03, 1] : 1,
              }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              filter="url(#glow)"
            />
            {/* Inner circle */}
            <circle cx={scaleX(node.x)} cy={scaleY(node.y)} r={r - 4} fill={`${node.color}10`} />
            {/* Icon */}
            <foreignObject x={scaleX(node.x) - 7} y={scaleY(node.y) - 7} width={14} height={14}>
              <Icon className="w-3.5 h-3.5" style={{ color: node.color }} />
            </foreignObject>
            {/* Label */}
            <text
              x={scaleX(node.x)}
              y={scaleY(node.y) + r + 14}
              textAnchor="middle"
              fill="rgba(255,255,255,0.7)"
              fontSize="9"
              fontWeight="500"
              fontFamily="system-ui"
            >
              {node.agentName}
            </text>
            {/* Load indicator */}
            {node.status === "processing" && (
              <text
                x={scaleX(node.x)}
                y={scaleY(node.y) + r + 26}
                textAnchor="middle"
                fill="rgba(255,255,255,0.4)"
                fontSize="8"
                fontFamily="monospace"
              >
                {node.load}%
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

const RoutePath: React.FC<{ route: ActiveRoute; index: number }> = ({ route, index }) => {
  const priorityConfig = {
    critical: "bg-rose-400/10 border-rose-400/30 text-rose-400",
    high: "bg-amber-400/10 border-amber-400/30 text-amber-400",
    medium: "bg-sky-400/10 border-sky-400/30 text-sky-400",
    low: "bg-white/5 border-white/10 text-white/40",
  };

  const statusConfig = {
    routing: { color: "text-amber-400", icon: Clock },
    executing: { color: "text-emerald-400", icon: Activity },
    validating: { color: "text-sky-400", icon: ShieldCheck },
    complete: { color: "text-white/50", icon: Sparkles },
  };

  const StatusIcon = statusConfig[route.status].icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
      className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.1] transition-colors group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] font-medium text-white/80 truncate">{route.task}</span>
          <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full border text-[8px] font-medium uppercase tracking-wider ${priorityConfig[route.priority]}`}>
            {route.priority}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[9px] text-white/40">
          {route.path.map((agent, aIdx) => (
            <React.Fragment key={agent}>
              <span className="text-white/60">{agent}</span>
              {aIdx < route.path.length - 1 && <ArrowRightLeft className="w-2.5 h-2.5 text-white/20" />}
            </React.Fragment>
          ))}
        </div>
        {route.status === "executing" && (
          <div className="mt-2 w-full h-1 rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400/60 to-sky-400/60"
              initial={{ width: 0 }}
              animate={{ width: `${route.progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        )}
      </div>
      <StatusIcon className={`w-3.5 h-3.5 flex-shrink-0 ${statusConfig[route.status].color}`} />
    </motion.div>
  );
};

const DelegationFeed: React.FC<{ delegations: DelegationEvent[] }> = ({ delegations }) => {
  const typeConfig: Record<DelegationEvent["type"], { color: string; label: string }> = {
    delegation: { color: "text-amber-400", label: "DELEGATED" },
    escalation: { color: "text-rose-400", label: "ESCALATED" },
    consultation: { color: "text-sky-400", label: "CONSULTED" },
  };

  return (
    <div className="space-y-2">
      {delegations.map((del, index) => (
        <motion.div
          key={del.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.06, duration: 0.25 }}
          className="flex items-center gap-2.5 py-2 px-2 rounded-lg hover:bg-white/[0.02] transition-colors"
        >
          <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${typeConfig[del.type].color}`} />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-white/70 leading-tight truncate">{del.task}</p>
            <div className="flex items-center gap-1.5 mt-0.5 text-[9px] text-white/35">
              <span className="text-white/50">{del.from}</span>
              <ArrowRightLeft className="w-2.5 h-2.5" />
              <span className="text-white/50">{del.to}</span>
              <span className="text-white/20">·</span>
              <span>{del.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
          </div>
          <span className={`text-[8px] font-medium tracking-wider uppercase flex-shrink-0 ${typeConfig[del.type].color}`}>
            {typeConfig[del.type].label}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const AgentOrchestrationMatrix: React.FC = () => {
  const [nodes] = useState<OrchestrationNode[]>(mockNodes);
  const [edges] = useState<OrchestrationEdge[]>(mockEdges);
  const [routes] = useState<ActiveRoute[]>(mockRoutes);
  const [delegations] = useState<DelegationEvent[]>(mockDelegations);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState<"mesh" | "routes" | "delegations">("mesh");

  const activeNodes = useMemo(() => nodes.filter((n) => n.status !== "idle"), [nodes]);
  const activeEdges = useMemo(() => edges.filter((e) => e.active), [edges]);
  const totalBandwidth = useMemo(() => edges.reduce((sum, e) => sum + e.bandwidth, 0) / edges.length, [edges]);

  const zoomIn = () => setScale((prev) => Math.min(prev + 0.15, 1.8));
  const zoomOut = () => setScale((prev) => Math.max(prev - 0.15, 0.4));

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
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Network className="w-4 h-4 text-amber-400/80" />
            </motion.div>
            <div>
              <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                Agent Orchestration Matrix
              </h2>
              <p className="text-[11px] text-white/40 font-light flex items-center gap-2">
                <span>{activeNodes.length} agents active</span>
                <span className="text-white/20">·</span>
                <span>{activeEdges.length} active channels</span>
                <span className="text-white/20">·</span>
                <span>{(totalBandwidth).toFixed(0)}% avg bandwidth</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={zoomOut}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[10px] text-white/40 font-mono w-10 text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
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

        {/* Tabs */}
        <div className="flex items-center gap-1">
          {[
            { id: "mesh" as const, label: "Orchestration Mesh", icon: Network },
            { id: "routes" as const, label: "Active Routes", icon: GitBranch },
            { id: "delegations" as const, label: "Delegation Feed", icon: ArrowRightLeft },
          ].map((tab) => {
            const TabIcon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[11px] font-medium tracking-wide transition-all duration-200 ${
                  activeTab === tab.id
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
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === "mesh" && (
            <motion.div
              key="mesh"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full relative"
            >
              <OrchestrationMesh
                nodes={nodes}
                edges={edges}
                scale={scale}
                hoveredNode={hoveredNode}
                onNodeHover={setHoveredNode}
              />
              {hoveredNode && (
                <NodeTooltip node={nodes.find((n) => n.id === hoveredNode)!} />
              )}
              {/* Legend */}
              <div className="absolute bottom-4 left-4 flex items-center gap-4 text-[9px] text-white/35 bg-black/60 backdrop-blur-md rounded-lg px-3 py-2 border border-white/[0.06]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-0.5 bg-amber-400/60 rounded-full" /> Delegation
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-0.5 bg-sky-400/60 rounded-full" /> Validation
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-0.5 bg-violet-400/60 rounded-full" /> Handoff
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-0.5 bg-white/20 rounded-full" /> Advisory
                </span>
              </div>
            </motion.div>
          )}

          {activeTab === "routes" && (
            <motion.div
              key="routes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full overflow-y-auto p-5 space-y-3 custom-scrollbar"
            >
              <AnimatePresence>
                {routes.map((route, index) => (
                  <RoutePath key={route.id} route={route} index={index} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === "delegations" && (
            <motion.div
              key="delegations"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full overflow-y-auto p-5 custom-scrollbar"
            >
              <DelegationFeed delegations={delegations} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-emerald-400/50" />
              <span>{activeEdges.length} active channels</span>
            </span>
            <span className="flex items-center gap-1.5">
              <GitBranch className="w-3 h-3 text-sky-400/50" />
              <span>{routes.length} routes active</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Target className="w-3 h-3 text-amber-400/50" />
              <span>{(totalBandwidth).toFixed(0)}% mesh efficiency</span>
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            orchestration live
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

export default AgentOrchestrationMatrix;
