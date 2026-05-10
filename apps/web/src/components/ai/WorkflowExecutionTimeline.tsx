/**

FILE: apps/web/src/components/ai/WorkflowExecutionTimeline.tsx

PROJECT: VALERON OS

PURPOSE: Cinematic enterprise workflow execution visualization

STATUS: Production-ready */


"use client";

import React, { useEffect, useMemo, useState } from "react"; import { motion, AnimatePresence } from "framer-motion"; import { AlertCircle, CheckCircle2, CircleDashed, Clock3, Cpu, Crown, Database, FileText, Globe, Mail, PlayCircle, Zap, } from "lucide-react";

import { GlassCard } from "@/components/ui/GlassCard"; import { motionTokens } from "@/lib/motion";

// ───────────────────────────────────────────────────────────── // Types // ─────────────────────────────────────────────────────────────

export type WorkflowStatus = "active" | "completed" | "error";

export type TaskStatus = | "pending" | "running" | "completed" | "failed" | "paused";

export type TaskIconType = | "cpu" | "database" | "network" | "email" | "document" | "action" | "executive";

export interface WorkflowTask { id: string; title: string; description: string; status: TaskStatus; agent: string; iconType: TaskIconType; duration?: string; startTime?: string; endTime?: string; logs?: string[]; isExecutive?: boolean; }

export interface WorkflowExecutionTimelineProps { workflowId: string; workflowName: string; status: WorkflowStatus; tasks: WorkflowTask[]; className?: string; isExecutiveLevel?: boolean; }

// ───────────────────────────────────────────────────────────── // Helpers // ─────────────────────────────────────────────────────────────

function getIcon(type: TaskIconType) { const cls = "w-4 h-4";

switch (type) { case "cpu": return <Cpu className={cls} />; case "database": return <Database className={cls} />; case "network": return <Globe className={cls} />; case "email": return <Mail className={cls} />; case "document": return <FileText className={cls} />; case "executive": return <Crown className={cls} />; default: return <Zap className={cls} />; } }

function getStatusText(status: TaskStatus) { switch (status) { case "completed": return "Completed"; case "running": return "Running"; case "failed": return "Failed"; case "paused": return "Paused"; default: return "Pending"; } }

function getStatusStyles(status: TaskStatus, executive?: boolean) { if (executive && status === "running") { return { border: "border-amber-400/40", glow: "shadow-[0_0_25px_rgba(251,191,36,0.18)]", text: "text-amber-200", bg: "bg-amber-400/10", }; }

switch (status) { case "completed": return { border: "border-emerald-400/30", glow: "shadow-[0_0_20px_rgba(16,185,129,0.14)]", text: "text-emerald-300", bg: "bg-emerald-400/10", };

case "running":
  return {
    border: "border-cyan-400/30",
    glow: "shadow-[0_0_22px_rgba(34,211,238,0.14)]",
    text: "text-cyan-200",
    bg: "bg-cyan-400/10",
  };

case "failed":
  return {
    border: "border-rose-400/30",
    glow: "shadow-[0_0_22px_rgba(244,63,94,0.14)]",
    text: "text-rose-200",
    bg: "bg-rose-400/10",
  };

case "paused":
  return {
    border: "border-slate-500/20",
    glow: "",
    text: "text-slate-300",
    bg: "bg-slate-400/10",
  };

default:
  return {
    border: "border-white/10",
    glow: "",
    text: "text-slate-300",
    bg: "bg-white/[0.03]",
  };

} }

function getStatusIcon(status: TaskStatus, executive?: boolean) { const cls = executive ? "text-amber-300" : "text-slate-200";

switch (status) { case "completed": return <CheckCircle2 className={w-5 h-5 text-emerald-300} />;

case "running":
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
    >
      <CircleDashed className={`w-5 h-5 ${cls}`} />
    </motion.div>
  );

case "failed":
  return <AlertCircle className="w-5 h-5 text-rose-300" />;

case "paused":
  return <Clock3 className="w-5 h-5 text-slate-300" />;

default:
  return <CircleDashed className="w-5 h-5 text-slate-500" />;

} }

// ───────────────────────────────────────────────────────────── // Timeline Node // ─────────────────────────────────────────────────────────────

interface TimelineNodeProps { task: WorkflowTask; active: boolean; last: boolean; onClick: () => void; }

function TimelineNode({ task, active, last, onClick, }: TimelineNodeProps) { const executive = task.isExecutive; const styles = getStatusStyles(task.status, executive);

return ( <div className="relative flex items-start"> {!last && ( <div className="absolute left-[290px] top-[30px] w-24 h-px bg-gradient-to-r from-white/20 to-transparent overflow-hidden"> {task.status === "completed" && ( <motion.div className="absolute inset-0 bg-emerald-300/70" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 0.8 }} /> )}

{task.status === "running" && (
        <motion.div
          className="absolute top-0 h-full w-12 bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent"
          animate={{ x: [-60, 120] }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      )}
    </div>
  )}

  <button
    onClick={onClick}
    className="group text-left"
    aria-pressed={active}
  >
    <div className="flex flex-col gap-4 min-w-[280px] max-w-[280px]">
      <div className="flex items-center gap-4">
        <div
          className={`relative w-14 h-14 rounded-2xl border backdrop-blur-xl flex items-center justify-center transition-all duration-300 ${styles.border} ${styles.bg} ${styles.glow} ${active ? "ring-2 ring-white/10" : ""}`}
        >
          {getStatusIcon(task.status, executive)}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-semibold text-white tracking-tight">
              {task.title}
            </h4>

            {executive && (
              <span className="px-2 py-0.5 rounded-full text-[10px] uppercase tracking-[0.18em] border border-amber-400/20 bg-amber-400/10 text-amber-200">
                Executive
              </span>
            )}
          </div>

          <span className="text-xs text-slate-400 mt-1">
            {getStatusText(task.status)}
          </span>
        </div>
      </div>

      <GlassCard
        className={`relative overflow-hidden border ${styles.border} ${styles.glow} p-5 transition-all duration-300 hover:border-white/20 bg-white/[0.03] backdrop-blur-2xl`}
      >
        {active && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-cyan-400/[0.04] pointer-events-none"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
        )}

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-lg border border-white/10 bg-black/20 flex items-center justify-center ${styles.text}`}
              >
                {getIcon(task.iconType)}
              </div>

              <span className="text-xs uppercase tracking-[0.18em] text-slate-400">
                {task.agent}
              </span>
            </div>

            {task.duration && (
              <div className="text-xs text-slate-400">
                {task.duration}
              </div>
            )}
          </div>

          <p className="text-sm leading-relaxed text-slate-300">
            {task.description}
          </p>
        </div>
      </GlassCard>
    </div>
  </button>
</div>

); }

// ───────────────────────────────────────────────────────────── // Main Component // ─────────────────────────────────────────────────────────────

export function WorkflowExecutionTimeline({ workflowId, workflowName, status, tasks, className = "", isExecutiveLevel = false, }: WorkflowExecutionTimelineProps) { const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

useEffect(() => { const activeTask = tasks.find((t) => t.status === "running") || tasks[0];

if (activeTask) {
  setActiveTaskId(activeTask.id);
}

}, [tasks]);

const activeTask = useMemo( () => tasks.find((t) => t.id === activeTaskId), [tasks, activeTaskId] );

const completedTasks = tasks.filter( (t) => t.status === "completed" ).length;

const progress = Math.round((completedTasks / tasks.length) * 100);

return ( <GlassCard className={relative overflow-hidden border border-white/10 bg-white/[0.02] backdrop-blur-2xl ${className}} > {/* Ambient background */} <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.06),transparent_40%)] pointer-events-none" /> <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.08),transparent_40%)] pointer-events-none" />

{/* Header */}
  <div className="relative z-10 border-b border-white/10 px-6 py-5">
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
      <div className="flex items-center gap-4">
        <div
          className={`relative w-14 h-14 rounded-2xl border flex items-center justify-center backdrop-blur-xl ${isExecutiveLevel ? "border-amber-400/30 bg-amber-400/10" : "border-white/10 bg-white/[0.03]"}`}
        >
          {isExecutiveLevel ? (
            <Crown className="w-6 h-6 text-amber-200" />
          ) : (
            <PlayCircle className="w-6 h-6 text-white" />
          )}

          {status === "active" && (
            <motion.span
              className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-300"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          )}
        </div>

        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-white">
            {workflowName}
          </h3>

          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
              Workflow ID
            </span>

            <span className="text-xs font-mono text-slate-300">
              {workflowId}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-56">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Execution Progress</span>
            <span>{progress}%</span>
          </div>

          <div className="relative h-2 rounded-full bg-white/[0.04] overflow-hidden border border-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className={`absolute inset-y-0 left-0 rounded-full ${isExecutiveLevel ? "bg-gradient-to-r from-amber-500 to-amber-300" : "bg-gradient-to-r from-cyan-500 to-violet-500"}`}
            />
          </div>
        </div>

        <div
          className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.18em] border backdrop-blur-xl ${
            status === "completed"
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              : status === "error"
                ? "border-rose-400/30 bg-rose-400/10 text-rose-200"
                : "border-cyan-400/30 bg-cyan-400/10 text-cyan-100"
          }`}
        >
          {status}
        </div>
      </div>
    </div>
  </div>

  {/* Timeline */}
  <div className="relative z-10 overflow-x-auto px-6 py-8">
    <div className="flex gap-24 min-w-max pb-4">
      {tasks.map((task, index) => (
        <motion.div
          key={task.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: index * 0.08,
            ...(motionTokens?.transition?.smooth || {}),
          }}
        >
          <TimelineNode
            task={task}
            active={activeTaskId === task.id}
            last={index === tasks.length - 1}
            onClick={() => setActiveTaskId(task.id)}
          />
        </motion.div>
      ))}
    </div>
  </div>

  {/* Logs */}
  <AnimatePresence>
    {activeTask?.logs && activeTask.logs.length > 0 && (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.25 }}
        className="relative z-10 border-t border-white/10 bg-black/20 backdrop-blur-xl"
      >
        <div className="px-6 py-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-white">
                Live Execution Logs
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Real-time workflow orchestration output
              </p>
            </div>

            <div className="text-xs text-slate-500 uppercase tracking-[0.18em]">
              {activeTask.agent}
            </div>
          </div>

          <div className="space-y-2 max-h-52 overflow-y-auto pr-2">
            {activeTask.logs.map((log, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex items-start gap-3 rounded-lg border border-white/[0.04] bg-white/[0.02] px-4 py-3"
              >
                <span className="mt-0.5 text-cyan-300">›</span>

                <span
                  className={`text-sm leading-relaxed ${
                    log.toLowerCase().includes("error")
                      ? "text-rose-300"
                      : "text-slate-300"
                  }`}
                >
                  {log}
                </span>
              </motion.div>
            ))}

            {activeTask.status === "running" && (
              <motion.div
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="flex items-center gap-3 px-4 py-2 text-cyan-200"
              >
                <span>›</span>
                <span className="text-sm">
                  Streaming live orchestration output...
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>

  {/* Footer glow */}
  <div
    className={`h-px w-full ${
      isExecutiveLevel
        ? "bg-gradient-to-r from-transparent via-amber-300/60 to-transparent"
        : "bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
    }`}
  />
</GlassCard>

); }

export default WorkflowExecutionTimeline;
