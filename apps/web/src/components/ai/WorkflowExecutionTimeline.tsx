/**
 * apps/web/src/components/ai/WorkflowExecutionTimeline.tsx
 * VALERON OS — AI Operating System
 *
 * Component: WorkflowExecutionTimeline
 * Purpose: Visualize workflow execution as an animated, step-by-step timeline with decision nodes and logs.
 *
 * Note: Integrates with motion tokens and GlassCard. Accessible and responsive.
 */

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/GlassCard";
import { motionTokens } from "@/lib/motion";

export type ExecutionStatus = "pending" | "running" | "success" | "failed" | "skipped";

export type ExecutionStep = {
  id: string;
  title: string;
  agent?: string;
  status: ExecutionStatus;
  startedAt?: string; // ISO
  finishedAt?: string; // ISO
  durationMs?: number;
  type?: "action" | "decision" | "parallel";
  summary?: string;
  logs?: string[];
  children?: ExecutionStep[];
};

export interface WorkflowExecutionTimelineProps {
  steps?: ExecutionStep[];
  className?: string;
}

const fallbackTokens = {
  duration: { short: 0.18, medium: 0.38, long: 0.6 },
  ease: [0.2, 0.9, 0.2, 1],
};

function statusColor(s: ExecutionStatus) {
  switch (s) {
    case "running":
      return "bg-amber-400";
    case "success":
      return "bg-emerald-400";
    case "failed":
      return "bg-rose-400";
    case "skipped":
      return "bg-slate-500";
    default:
      return "bg-slate-600";
  }
}

export default function WorkflowExecutionTimeline({
  steps = [],
  className = "",
}: WorkflowExecutionTimelineProps) {
  const tokens = (motionTokens as any) ?? fallbackTokens;
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const sample = useMemo<ExecutionStep[]>(
    () =>
      steps.length
        ? steps
        : [
            {
              id: "start",
              title: "Initialize Pipeline",
              agent: "Orchestrator",
              status: "success",
              startedAt: new Date(Date.now() - 120000).toISOString(),
              finishedAt: new Date(Date.now() - 110000).toISOString(),
              durationMs: 10000,
              summary: "Validated connectors and credentials.",
            },
            {
              id: "fetch",
              title: "Fetch CRM Leads",
              agent: "DataAgent",
              status: "running",
              startedAt: new Date(Date.now() - 100000).toISOString(),
              durationMs: 80000,
              summary: "Streaming 1,200 leads for evaluation.",
              logs: ["Connected to CRM", "Query executed: leads > 100"],
            },
            {
              id: "decision-eligibility",
              title: "Eligibility Decision",
              agent: "DecisionAgent",
              status: "pending",
              type: "decision",
              summary: "Assign lead eligibility and tier.",
              children: [
                { id: "dec-low", title: "Low-tier branch", status: "pending", type: "action" },
                { id: "dec-high", title: "High-tier branch", status: "pending", type: "action" },
              ],
            },
            {
              id: "notify",
              title: "Notify Sales",
              agent: "CommAgent",
              status: "pending",
              type: "action",
            },
          ],
    [steps]
  );

  function toggleExpand(id: string) {
    setExpanded((s) => ({ ...s, [id]: !s[id] }));
  }

  return (
    <GlassCard className={`w-full p-4 md:p-6 overflow-hidden ${className}`} aria-label="Workflow execution timeline">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-slate-100 font-semibold text-sm">Workflow Execution</h3>
          <p className="text-xs text-slate-400">Live timeline of steps, decisions and logs</p>
        </div>
        <div className="text-xs text-slate-400">Updated just now</div>
      </div>

      <ol className="relative border-l border-white/6 pl-4 md:pl-6 space-y-6">
        <AnimatePresence initial={false}>
          {sample.map((step, idx) => {
            const isExpanded = !!expanded[step.id];
            return (
              <motion.li
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { duration: tokens.duration.short, ease: tokens.ease } }}
                exit={{ opacity: 0, y: -6, transition: { duration: tokens.duration.short } }}
                className="relative"
              >
                <div className="absolute -left-6 top-0 w-3 h-3 rounded-full flex items-center justify-center">
                  <span className={`block w-3 h-3 rounded-full ${statusColor(step.status)} ring-1 ring-white/6`} />
                </div>

                <div className="pl-2 md:pl-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <h4 className="text-slate-100 text-sm font-medium truncate">{step.title}</h4>
                        {step.type === "decision" && (
                          <span className="text-xs text-amber-300 px-2 py-0.5 rounded-md bg-amber-900/10">Decision</span>
                        )}
                        {step.type === "parallel" && (
                          <span className="text-xs text-sky-300 px-2 py-0.5 rounded-md bg-sky-900/10">Parallel</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate max-w-[60ch] mt-1">{step.summary}</p>

                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                        <span>{step.agent ?? "—"}</span>
                        <span>•</span>
                        <span>{step.durationMs ? `${Math.round(step.durationMs / 1000)}s` : "—"}</span>
                        <span>•</span>
                        <span className="capitalize">{step.status}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleExpand(step.id)}
                        aria-expanded={isExpanded}
                        aria-controls={`step-${step.id}-details`}
                        className="p-2 rounded-md hover:bg-white/3"
                      >
                        <svg className="w-4 h-4 text-slate-200" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>

                      <div className="hidden sm:flex gap-2">
                        <button
                          onClick={() => {
                            // replay small action
                          }}
                          className="px-3 py-1 rounded-md text-xs bg-white/3 hover:bg-white/4"
                        >
                          Replay
                        </button>

                        <button
                          onClick={() => {
                            // open logs
                          }}
                          className="px-3 py-1 rounded-md text-xs border border-white/6 hover:bg-white/3"
                        >
                          View Logs
                        </button>
                      </div>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`step-${step.id}-details`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto", transition: { duration: tokens.duration.medium } }}
                        exit={{ opacity: 0, height: 0, transition: { duration: tokens.duration.short } }}
                        className="mt-3 text-xs text-slate-300 bg-white/2 rounded-md p-3 border border-white/6"
                      >
                        <div className="flex flex-col gap-2">
                          <div>
                            <strong className="mr-2">Logs:</strong>
                            <div className="mt-2 text-slate-300">
                              {step.logs && step.logs.length > 0 ? (
                                <ul className="space-y-1">
                                  {step.logs.map((l, i) => (
                                    <li key={i} className="text-xs text-slate-400">
                                      {l}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <div className="text-xs text-slate-500 italic">No logs recorded</div>
                              )}
                            </div>
                          </div>

                          {step.children && step.children.length > 0 && (
                            <div>
                              <strong className="mr-2">Child Steps</strong>
                              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {step.children.map((c) => (
                                  <div key={c.id} className="p-2 rounded-md bg-white/3 border border-white/6">
                                    <div className="text-sm text-slate-100">{c.title}</div>
                                    <div className="text-xs text-slate-400 mt-1">{c.status}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 mt-2">
                            <button className="text-xs px-3 py-1 bg-indigo-
