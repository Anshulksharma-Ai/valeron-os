"use client";

import React, { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import {
  Plus,
  Play,
  Pause,
  Save,
  Download,
  Upload,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Search,
  ChevronDown,
  ChevronRight,
  X,
  Check,
  Copy,
  Trash2,
  GitBranch,
  ArrowRight,
  Clock,
  Zap,
  Brain,
  BarChart3,
  ShieldCheck,
  Workflow,
  Gavel,
  Target,
  Layers,
  Sparkles,
  Filter,
  RotateCw,
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  GripVertical,
  Settings,
  MousePointer2,
  Unlink,
  Link2,
  Move,
  Eye,
  EyeOff,
  PanelRight,
  PanelLeft,
  LayoutTemplate,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Type Definitions                                                  */
/* ------------------------------------------------------------------ */

type NodeType = "trigger" | "action" | "condition" | "approval" | "notification" | "integration";
type NodeCategory = "revenue" | "compliance" | "operations" | "strategy" | "general";
type WorkflowStatus = "draft" | "active" | "paused" | "testing" | "published";

interface WorkflowNodeTemplate {
  id: string;
  type: NodeType;
  category: NodeCategory;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  defaultConfig: Record<string, unknown>;
}

interface WorkflowNode {
  id: string;
  templateId: string;
  type: NodeType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  x: number;
  y: number;
  config: Record<string, unknown>;
  assignedAgent: string;
  isStart: boolean;
  isEnd: boolean;
}

interface WorkflowConnection {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  condition?: string;
  label?: string;
}

interface WorkflowTemplate {
  id: string;
  title: string;
  description: string;
  category: NodeCategory;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  estimatedDuration: string;
  agentCount: number;
}

interface Workflow {
  id: string;
  title: string;
  description: string;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: Date;
  updatedAt: Date;
  category: NodeCategory;
}

/* ------------------------------------------------------------------ */
/*  Node Palette Templates                                            */
/* ------------------------------------------------------------------ */

const NODE_TEMPLATES: WorkflowNodeTemplate[] = [
  {
    id: "trigger-webhook",
    type: "trigger",
    category: "general",
    label: "Webhook Trigger",
    description: "Start workflow on incoming webhook",
    icon: Zap,
    color: "text-amber-400 border-amber-400/40 bg-amber-400/10",
    defaultConfig: { url: "", method: "POST" },
  },
  {
    id: "trigger-schedule",
    type: "trigger",
    category: "general",
    label: "Schedule Trigger",
    description: "Run on defined schedule",
    icon: Clock,
    color: "text-amber-400 border-amber-400/40 bg-amber-400/10",
    defaultConfig: { cron: "0 9 * * *", timezone: "UTC" },
  },
  {
    id: "trigger-event",
    type: "trigger",
    category: "revenue",
    label: "Revenue Event Trigger",
    description: "Trigger on revenue threshold events",
    icon: Target,
    color: "text-amber-400 border-amber-400/40 bg-amber-400/10",
    defaultConfig: { threshold: 100000, direction: "below" },
  },
  {
    id: "action-analyze",
    type: "action",
    category: "revenue",
    label: "Revenue Analysis",
    description: "Analyze revenue patterns & churn risk",
    icon: BarChart3,
    color: "text-emerald-400 border-emerald-400/40 bg-emerald-400/10",
    defaultConfig: { model: "churn-predict-v3", threshold: 0.7 },
  },
  {
    id: "action-compliance",
    type: "action",
    category: "compliance",
    label: "Compliance Check",
    description: "Validate against constitutional rules",
    icon: ShieldCheck,
    color: "text-sky-400 border-sky-400/40 bg-sky-400/10",
    defaultConfig: { rules: ["GDPR_ANNEX_D"], strictMode: true },
  },
  {
    id: "action-notify",
    type: "notification",
    category: "general",
    label: "Send Notification",
    description: "Dispatch notification to agents/stakeholders",
    icon: Bell,
    color: "text-violet-400 border-violet-400/40 bg-violet-400/10",
    defaultConfig: { channel: "dashboard", priority: "high" },
  },
  {
    id: "action-approval",
    type: "approval",
    category: "operations",
    label: "Approval Gate",
    description: "Require executive/agent approval",
    icon: Gavel,
    color: "text-rose-400 border-rose-400/40 bg-rose-400/10",
    defaultConfig: { approver: "Vault", timeout: "24h" },
  },
  {
    id: "condition-branch",
    type: "condition",
    category: "general",
    label: "Conditional Branch",
    description: "Branch based on data conditions",
    icon: GitBranch,
    color: "text-sky-400 border-sky-400/40 bg-sky-400/10",
    defaultConfig: { field: "", operator: "equals", value: "" },
  },
  {
    id: "action-execute",
    type: "action",
    category: "operations",
    label: "Execute Task",
    description: "Execute automated task via Forge",
    icon: Workflow,
    color: "text-violet-400 border-violet-400/40 bg-violet-400/10",
    defaultConfig: { taskType: "recovery", priority: "high" },
  },
  {
    id: "integration-crm",
    type: "integration",
    category: "revenue",
    label: "CRM Integration",
    description: "Sync data with enterprise CRM",
    icon: Layers,
    color: "text-emerald-400 border-emerald-400/40 bg-emerald-400/10",
    defaultConfig: { system: "salesforce", action: "update" },
  },
];

/* ------------------------------------------------------------------ */
/*  Pre-built Templates                                               */
/* ------------------------------------------------------------------ */

const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    id: "tmpl-recovery",
    title: "Account Recovery Pipeline",
    description: "Multi-agent recovery sequence for at-risk enterprise accounts",
    category: "revenue",
    nodes: [],
    connections: [],
    estimatedDuration: "48h",
    agentCount: 4,
  },
  {
    id: "tmpl-compliance",
    title: "GDPR Compliance Audit",
    description: "Automated constitutional compliance sweep for EU contracts",
    category: "compliance",
    nodes: [],
    connections: [],
    estimatedDuration: "4h",
    agentCount: 2,
  },
  {
    id: "tmpl-renewal",
    title: "Automated Renewal Processing",
    description: "Bulk mid-market renewal with dynamic pricing optimization",
    category: "operations",
    nodes: [],
    connections: [],
    estimatedDuration: "24h",
    agentCount: 3,
  },
  {
    id: "tmpl-strategy",
    title: "Executive Brief Generation",
    description: "AI-compiled board intelligence with predictive analytics",
    category: "strategy",
    nodes: [],
    connections: [],
    estimatedDuration: "2h",
    agentCount: 2,
  },
];

/* ------------------------------------------------------------------ */
/*  Mock Current Workflow                                             */
/* ------------------------------------------------------------------ */

const generateInitialWorkflow = (): Workflow => ({
  id: "wf-current",
  title: "Untitled Workflow",
  description: "New automation workflow",
  status: "draft",
  category: "general",
  nodes: [
    {
      id: "node-start",
      templateId: "trigger-webhook",
      type: "trigger",
      label: "Webhook Trigger",
      description: "Start on incoming webhook",
      icon: Zap,
      color: "text-amber-400 border-amber-400/40 bg-amber-400/10",
      x: 250,
      y: 80,
      config: { url: "/api/hooks/revenue-alert", method: "POST" },
      assignedAgent: "Aria",
      isStart: true,
      isEnd: false,
    },
    {
      id: "node-analysis",
      templateId: "action-analyze",
      type: "action",
      label: "Revenue Analysis",
      description: "Analyze revenue patterns",
      icon: BarChart3,
      color: "text-emerald-400 border-emerald-400/40 bg-emerald-400/10",
      x: 250,
      y: 210,
      config: { model: "churn-predict-v3", threshold: 0.7 },
      assignedAgent: "Nexus",
      isStart: false,
      isEnd: false,
    },
    {
      id: "node-compliance",
      templateId: "action-compliance",
      type: "action",
      label: "Compliance Check",
      description: "Validate constitutional rules",
      icon: ShieldCheck,
      color: "text-sky-400 border-sky-400/40 bg-sky-400/10",
      x: 250,
      y: 340,
      config: { rules: ["GDPR_ANNEX_D"], strictMode: true },
      assignedAgent: "Sentinel",
      isStart: false,
      isEnd: false,
    },
    {
      id: "node-execute",
      templateId: "action-execute",
      type: "action",
      label: "Execute Task",
      description: "Execute automated recovery",
      icon: Workflow,
      color: "text-violet-400 border-violet-400/40 bg-violet-400/10",
      x: 250,
      y: 470,
      config: { taskType: "recovery", priority: "high" },
      assignedAgent: "Forge",
      isStart: false,
      isEnd: true,
    },
  ],
  connections: [
    { id: "conn-1", sourceNodeId: "node-start", targetNodeId: "node-analysis", label: "On trigger" },
    { id: "conn-2", sourceNodeId: "node-analysis", targetNodeId: "node-compliance", label: "Risk > 70%" },
    { id: "conn-3", sourceNodeId: "node-compliance", targetNodeId: "node-execute", label: "Compliant" },
  ],
  createdAt: new Date(Date.now() - 3600000),
  updatedAt: new Date(),
});

/* ------------------------------------------------------------------ */
/*  Sub-Components                                                     */
/* ------------------------------------------------------------------ */

const NodeTypeBadge: React.FC<{ type: NodeType }> = ({ type }) => {
  const config: Record<NodeType, { color: string; label: string }> = {
    trigger: { color: "text-amber-400", label: "Trigger" },
    action: { color: "text-emerald-400", label: "Action" },
    condition: { color: "text-sky-400", label: "Condition" },
    approval: { color: "text-rose-400", label: "Approval" },
    notification: { color: "text-violet-400", label: "Notification" },
    integration: { color: "text-white/50", label: "Integration" },
  };

  return (
    <span className={`text-[8px] font-medium uppercase tracking-wider ${config[type].color}`}>
      {config[type].label}
    </span>
  );
};

const CanvasNode: React.FC<{
  node: WorkflowNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDragStart: (e: React.MouseEvent, nodeId: string) => void;
}> = ({ node, isSelected, onSelect, onDragStart }) => {
  const Icon = node.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.03, y: -2 }}
      onClick={(e) => { e.stopPropagation(); onSelect(node.id); }}
      onMouseDown={(e) => onDragStart(e, node.id)}
      className={`absolute cursor-pointer rounded-xl border-2 transition-all duration-200 min-w-[180px] ${
        isSelected
          ? "border-white/30 shadow-xl shadow-black/40 ring-2 ring-white/10"
          : "border-white/10 hover:border-white/20 shadow-lg shadow-black/20"
      }`}
      style={{ left: node.x, top: node.y }}
    >
      <div className={`p-3 rounded-xl ${node.color.replace("border-", "bg-").split(" ")[2] || "bg-white/[0.04]"} backdrop-blur-md`}>
        {/* Header */}
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center flex-shrink-0">
            <Icon className="w-3 h-3 text-white/80" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-medium text-white/85 truncate">{node.label}</span>
              {node.isStart && <span className="text-[7px] text-amber-400 font-mono">START</span>}
              {node.isEnd && <span className="text-[7px] text-emerald-400 font-mono">END</span>}
            </div>
            <NodeTypeBadge type={node.type} />
          </div>
        </div>
        {/* Agent */}
        <div className="flex items-center gap-1.5 text-[9px] text-white/40 mt-1.5 pt-1.5 border-t border-white/[0.06]">
          <Brain className="w-2.5 h-2.5" />
          <span>{node.assignedAgent}</span>
        </div>
      </div>
    </motion.div>
  );
};

const ConnectionLine: React.FC<{
  connection: WorkflowConnection;
  sourceNode: WorkflowNode;
  targetNode: WorkflowNode;
}> = ({ connection, sourceNode, targetNode }) => {
  const sourceX = sourceNode.x + 90;
  const sourceY = sourceNode.y + 55;
  const targetX = targetNode.x + 90;
  const targetY = targetNode.y;

  const midY = (sourceY + targetY) / 2;

  const pathD = `M ${sourceX} ${sourceY} C ${sourceX} ${midY}, ${targetX} ${midY}, ${targetX} ${targetY}`;

  return (
    <g>
      <motion.path
        d={pathD}
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth={2}
        strokeDasharray="6 3"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      />
      {/* Arrow */}
      <motion.polygon
        points={`${targetX - 5},${targetY - 8} ${targetX + 5},${targetY - 8} ${targetX},${targetY - 2}`}
        fill="rgba(255,255,255,0.3)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      />
      {connection.label && (
        <text
          x={(sourceX + targetX) / 2}
          y={midY - 6}
          textAnchor="middle"
          fill="rgba(255,255,255,0.35)"
          fontSize="8"
          fontFamily="system-ui"
        >
          {connection.label}
        </text>
      )}
    </g>
  );
};

const TemplateCard: React.FC<{
  template: WorkflowTemplate;
  onSelect: () => void;
}> = ({ template, onSelect }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onSelect}
    className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:border-white/[0.12] hover:bg-white/[0.04] transition-all text-left group w-full"
  >
    <div className="flex items-start justify-between gap-2 mb-1.5">
      <h4 className="text-[11px] font-medium text-white/80">{template.title}</h4>
      <LayoutTemplate className="w-3.5 h-3.5 text-white/25 group-hover:text-white/50 transition-colors flex-shrink-0" />
    </div>
    <p className="text-[10px] text-white/40 font-light mb-2">{template.description}</p>
    <div className="flex items-center gap-2 text-[9px] text-white/30">
      <span>{template.agentCount} agents</span>
      <span className="text-white/15">·</span>
      <span>{template.estimatedDuration}</span>
    </div>
  </motion.button>
);

const NodePaletteItem: React.FC<{
  template: WorkflowNodeTemplate;
  onAdd: (template: WorkflowNodeTemplate) => void;
}> = ({ template, onAdd }) => {
  const Icon = template.icon;

  return (
    <motion.div
      whileHover={{ scale: 1.02, x: 2 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onAdd(template)}
      className={`flex items-center gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all ${template.color} hover:brightness-110`}
    >
      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-medium text-white/80 block truncate">{template.label}</span>
        <span className="text-[8px] text-white/40 font-light">{template.description}</span>
      </div>
      <Plus className="w-3 h-3 text-white/40 flex-shrink-0" />
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Component                                                    */
/* ------------------------------------------------------------------ */

const WorkflowAutomationBuilder: React.FC = () => {
  const [workflow, setWorkflow] = useState<Workflow>(generateInitialWorkflow);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPalette, setShowPalette] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ nodeId: string; startX: number; startY: number; origX: number; origY: number } | null>(null);

  const selectedNode = useMemo(
    () => workflow.nodes.find((n) => n.id === selectedNodeId),
    [workflow.nodes, selectedNodeId]
  );

  /* Canvas click to deselect */
  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null);
    setConnectingFrom(null);
  }, []);

  /* Node drag handlers */
  const handleNodeDragStart = useCallback((e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = workflow.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    dragRef.current = {
      nodeId,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    };
    setIsDragging(true);
  }, [workflow.nodes]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragRef.current || !isDragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === dragRef.current!.nodeId
          ? { ...n, x: Math.max(0, dragRef.current!.origX + dx), y: Math.max(0, dragRef.current!.origY + dy) }
          : n
      ),
    }));
  }, [isDragging]);

  const handleCanvasMouseUp = useCallback(() => {
    dragRef.current = null;
    setIsDragging(false);
  }, []);

  /* Add node */
  const handleAddNode = useCallback(
    (template: WorkflowNodeTemplate) => {
      const newNode: WorkflowNode = {
        id: `node-${Date.now()}`,
        templateId: template.id,
        type: template.type,
        label: template.label,
        description: template.description,
        icon: template.icon,
        color: template.color,
        x: 300 + Math.random() * 100,
        y: 200 + workflow.nodes.length * 80,
        config: { ...template.defaultConfig },
        assignedAgent: "Aria",
        isStart: false,
        isEnd: false,
      };

      setWorkflow((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode],
        updatedAt: new Date(),
      }));
    },
    [workflow.nodes.length]
  );

  /* Connect nodes */
  const handleStartConnection = useCallback((nodeId: string) => {
    setConnectingFrom(nodeId);
    setSelectedNodeId(nodeId);
  }, []);

  const handleNodeClickForConnection = useCallback(
    (nodeId: string) => {
      if (connectingFrom && connectingFrom !== nodeId) {
        const newConn: WorkflowConnection = {
          id: `conn-${Date.now()}`,
          sourceNodeId: connectingFrom,
          targetNodeId: nodeId,
          label: "",
        };
        setWorkflow((prev) => ({
          ...prev,
          connections: [...prev.connections, newConn],
          updatedAt: new Date(),
        }));
        setConnectingFrom(null);
      }
    },
    [connectingFrom]
  );

  /* Delete node */
  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setWorkflow((prev) => ({
        ...prev,
        nodes: prev.nodes.filter((n) => n.id !== nodeId),
        connections: prev.connections.filter(
          (c) => c.sourceNodeId !== nodeId && c.targetNodeId !== nodeId
        ),
        updatedAt: new Date(),
      }));
      setSelectedNodeId(null);
    },
    []
  );

  /* Save workflow */
  const handleSave = useCallback(() => {
    setWorkflow((prev) => ({
      ...prev,
      status: "draft",
      updatedAt: new Date(),
    }));
  }, []);

  /* Status toggle */
  const toggleStatus = useCallback(() => {
    setWorkflow((prev) => ({
      ...prev,
      status: prev.status === "active" ? "paused" : "active",
    }));
  }, []);

  const statusConfig: Record<WorkflowStatus, { color: string; label: string; icon: React.ComponentType<{ className?: string }> }> = {
    draft: { color: "text-white/40", label: "DRAFT", icon: Edit },
    active: { color: "text-emerald-400", label: "ACTIVE", icon: Play },
    paused: { color: "text-amber-400", label: "PAUSED", icon: Pause },
    testing: { color: "text-sky-400", label: "TESTING", icon: RotateCw },
    published: { color: "text-violet-400", label: "PUBLISHED", icon: CheckCircle2 },
  };

  const currentStatus = statusConfig[workflow.status];
  const StatusIcon = currentStatus.icon;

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
              animate={{ rotate: workflow.status === "active" ? 360 : 0 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center"
            >
              <Workflow className="w-4 h-4 text-violet-400/80" />
            </motion.div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-white/90 tracking-wide">
                  Workflow Automation Builder
                </h2>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[8px] font-semibold tracking-wider uppercase ${currentStatus.color} border-current/20 bg-current/5`}>
                  <StatusIcon className="w-2.5 h-2.5" />
                  {currentStatus.label}
                </span>
              </div>
              <p className="text-[11px] text-white/40 font-light">
                {workflow.nodes.length} nodes · {workflow.connections.length} connections
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={toggleStatus}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1.5 ${
                workflow.status === "active"
                  ? "bg-amber-400/10 text-amber-400 border border-amber-400/20"
                  : "bg-emerald-400/10 text-emerald-400 border border-emerald-400/20"
              }`}
            >
              {workflow.status === "active" ? (
                <><Pause className="w-3 h-3" /> Pause</>
              ) : (
                <><Play className="w-3 h-3" /> Activate</>
              )}
            </motion.button>
            <button
              onClick={handleSave}
              className="p-2 rounded-lg hover:bg-white/[0.04] text-white/40 hover:text-white/70 transition-colors border border-transparent"
              title="Save"
            >
              <Save className="w-4 h-4" />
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

        {/* Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowTemplates(!showTemplates)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1.5 ${
              showTemplates
                ? "bg-white/[0.08] text-white/90 border border-white/[0.12]"
                : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08]"
            }`}
          >
            <LayoutTemplate className="w-3 h-3" /> Templates
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowPalette(!showPalette)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all flex items-center gap-1.5 ${
              showPalette
                ? "bg-white/[0.08] text-white/90 border border-white/[0.12]"
                : "bg-transparent text-white/40 border border-white/[0.04] hover:border-white/[0.08]"
            }`}
          >
            {showPalette ? <PanelLeft className="w-3 h-3" /> : <PanelRight className="w-3 h-3" />}
            {showPalette ? "Hide Palette" : "Show Palette"}
          </motion.button>
          <span className="text-[9px] text-white/25 ml-auto">
            Updated: {workflow.updatedAt.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Node Palette (Left Sidebar) */}
        <AnimatePresence>
          {showPalette && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 220, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-r border-white/[0.05] overflow-hidden flex-shrink-0"
            >
              <div className="w-[220px] h-full overflow-y-auto p-3 custom-scrollbar">
                <h3 className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Plus className="w-3 h-3" /> Node Palette
                </h3>
                <div className="space-y-2">
                  {NODE_TEMPLATES.map((template) => (
                    <NodePaletteItem
                      key={template.id}
                      template={template}
                      onAdd={handleAddNode}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Canvas */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Templates Panel */}
          <AnimatePresence>
            {showTemplates && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden border-b border-white/[0.05]"
              >
                <div className="p-4">
                  <h3 className="text-[10px] font-medium text-white/50 uppercase tracking-wider mb-3">
                    Pre-built Templates
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {WORKFLOW_TEMPLATES.map((tmpl) => (
                      <TemplateCard
                        key={tmpl.id}
                        template={tmpl}
                        onSelect={() => setShowTemplates(false)}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Canvas Area */}
          <div
            ref={canvasRef}
            className="flex-1 relative overflow-auto bg-[radial-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]"
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            style={{ cursor: isDragging ? "grabbing" : connectingFrom ? "crosshair" : "default" }}
          >
            {/* SVG for connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 2000, minHeight: 1500 }}>
              {workflow.connections.map((conn) => {
                const source = workflow.nodes.find((n) => n.id === conn.sourceNodeId);
                const target = workflow.nodes.find((n) => n.id === conn.targetNodeId);
                if (!source || !target) return null;
                return (
                  <ConnectionLine
                    key={conn.id}
                    connection={conn}
                    sourceNode={source}
                    targetNode={target}
                  />
                );
              })}
            </svg>

            {/* Nodes */}
            <div className="relative" style={{ width: 2000, height: 1200 }}>
              <AnimatePresence>
                {workflow.nodes.map((node) => (
                  <CanvasNode
                    key={node.id}
                    node={node}
                    isSelected={selectedNodeId === node.id}
                    onSelect={(id) => {
                      if (connectingFrom) {
                        handleNodeClickForConnection(id);
                      } else {
                        setSelectedNodeId(id);
                      }
                    }}
                    onDragStart={handleNodeDragStart}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Empty state */}
            {workflow.nodes.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <Workflow className="w-12 h-12 text-white/10 mx-auto mb-4" />
                  <p className="text-sm text-white/30 font-light">Drag nodes from the palette to start building</p>
                  <p className="text-[11px] text-white/20 mt-1">or use a pre-built template</p>
                </div>
              </div>
            )}

            {/* Connecting indicator */}
            {connectingFrom && (
              <div className="absolute top-4 left-4 px-3 py-2 rounded-lg bg-sky-400/10 border border-sky-400/30 text-[10px] text-sky-400 font-medium">
                Click target node to connect...
                <button
                  onClick={(e) => { e.stopPropagation(); setConnectingFrom(null); }}
                  className="ml-2 text-white/50 hover:text-white"
                >
                  <X className="w-3 h-3 inline" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Node Detail Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-shrink-0 border-t border-white/[0.05] overflow-hidden"
          >
            <div className="p-4 bg-white/[0.02]">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-medium text-white/85">{selectedNode.label}</h3>
                    <NodeTypeBadge type={selectedNode.type} />
                  </div>
                  <p className="text-[10px] text-white/40 font-light">{selectedNode.description}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleStartConnection(selectedNode.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      connectingFrom === selectedNode.id
                        ? "bg-sky-400/20 text-sky-400"
                        : "hover:bg-white/[0.06] text-white/40"
                    }`}
                    title="Connect"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteNode(selectedNode.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-400/10 text-white/40 hover:text-rose-400 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSelectedNodeId(null)}
                    className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/40 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Config */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[8px] text-white/35 uppercase tracking-wider block mb-1">Agent</label>
                  <select
                    value={selectedNode.assignedAgent}
                    onChange={(e) => {
                      setWorkflow((prev) => ({
                        ...prev,
                        nodes: prev.nodes.map((n) =>
                          n.id === selectedNode.id ? { ...n, assignedAgent: e.target.value } : n
                        ),
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 bg-white/[0.04] border border-white/[0.08] rounded-lg text-[10px] text-white/70 focus:outline-none focus:border-white/[0.2]"
                  >
                    <option value="Aria">Aria</option>
                    <option value="Nexus">Nexus</option>
                    <option value="Sentinel">Sentinel</option>
                    <option value="Forge">Forge</option>
                    <option value="Vault">Vault</option>
                  </select>
                </div>
                <div>
                  <label className="text-[8px] text-white/35 uppercase tracking-wider block mb-1">Type</label>
                  <div className="px-2.5 py-1.5 bg-white/[0.02] border border-white/[0.06] rounded-lg text-[10px] text-white/50 capitalize">
                    {selectedNode.type}
                  </div>
                </div>
                <div className="flex items-end">
                  <button className="w-full px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[10px] text-white/50 hover:text-white/70 transition-colors">
                    <Settings className="w-3 h-3 inline mr-1" /> Config
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
 <div className="flex-shrink-0 px-5 py-3 border-t border-white/[0.04] bg-white/[0.01]">
        <div className="flex items-center justify-between text-[10px] text-white/30 font-light">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <CircleDot className="w-3 h-3 text-violet-400/50" />
              {workflow.nodes.length} nodes
            </span>
            <span className="flex items-center gap-1.5">
              <Link2 className="w-3 h-3 text-sky-400/50" />
              {workflow.connections.length} connections
            </span>
            <span className="flex items-center gap-1.5">
              <Brain className="w-3 h-3 text-amber-400/50" />
              {[...new Set(workflow.nodes.map((n) => n.assignedAgent))].length} agents
            </span>
          </div>
          <span className="uppercase tracking-widest text-[9px] flex items-center gap-1.5">
            {workflow.status === "active" ? (
              <motion.span
                className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
            )}
            {workflow.status.toUpperCase()}
          </span>
        </div>
      </div>
    </GlassCard>
  );
};

// Missing icon workaround
const Bell = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const Edit = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

export default WorkflowAutomationBuilder;     
