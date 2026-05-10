/**
 * apps/web/src/components/ai/AICommandCenter.tsx
 * VALERON OS — AI Operating System
 *
 * Component: AICommandCenter
 * Purpose: Centralized command input and quick action hub for orchestrating the autonomous AI workforce.
 *
 * Note: This component follows the constitutional and ADR guidelines (docs/constitution.md, docs/adr-ledger.md).
 * Uses GlassCard (glass system), Framer Motion, Tailwind CSS and motion tokens from the design system.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "@/components/GlassCard";
import { motionTokens } from "@/lib/motion"; // assumes motion tokens are exported here

type AgentSummary = {
  id: string;
  name: string;
  role: string;
  status: "idle" | "running" | "error" | "paused";
  avatarColor?: string;
};

type QuickAction = {
  id: string;
  label: string;
  description?: string;
  shortcut?: string;
  onTrigger?: () => void;
};

export interface AICommandCenterProps {
  agents?: AgentSummary[];
  quickActions?: QuickAction[];
  onExecute?: (command: string) => Promise<void> | void;
  className?: string;
}

const fallbackTokens = {
  duration: { short: 0.18, medium: 0.36, long: 0.6 },
  ease: [0.2, 0.9, 0.2, 1],
};

export default function AICommandCenter({
  agents = [],
  quickActions = [],
  onExecute,
  className = "",
}: AICommandCenterProps) {
  const tokens = (motionTokens as any) ?? fallbackTokens;
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [executing, setExecuting] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // lightweight suggestion generator (can be replaced by remote suggester)
    if (!command.trim()) {
      setSuggestions([
        "Summarize last 24h agent activity",
        "Create lead outreach for new prospects",
        "Run revenue forecast for Q2",
      ]);
      return;
    }
    const q = command.toLowerCase();
    const auto = [
      "Generate email sequence",
      "Spin up a CRM task pipeline",
      "Audit agent decisions for anomalies",
      "Create marketing brief",
      "Synthesize agent memory for account X",
    ].filter((s) => s.toLowerCase().includes(q));
    setSuggestions(auto.length ? auto : ["Run full system diagnostics", "Optimize agent allocation"]);
  }, [command]);

  const handleExecute = useCallback(
    async (payload?: string) => {
      const cmd = payload ?? command;
      if (!cmd || executing) return;
      setExecuting(true);
      try {
        setHistory((h) => [cmd, ...h].slice(0, 50));
        setCommand("");
        if (onExecute) await onExecute(cmd);
      } catch (err) {
        // error handling can integrate with global error store
        console.error("AICommandCenter.execute", err);
      } finally {
        setExecuting(false);
        if (inputRef.current) inputRef.current.focus();
      }
    },
    [command, executing, onExecute]
  );

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleExecute();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length) setCommand(history[0]);
    }
  };

  const activeAgentCount = useMemo(() => agents.filter((a) => a.status === "running").length, [agents]);

  return (
    <GlassCard className={`w-full md:w-full p-3 md:p-5 flex flex-col gap-4 ${className}`} aria-label="AI Command Center">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600/30 to-violet-600/20 flex items-center justify-center border border-white/6 shadow-sm">
            <svg className="w-5 h-5 text-indigo-300" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M3 12h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 3v18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold text-slate-100 tracking-wide">AI Command Center</span>
            <span className="text-xs text-slate-400">Orchestrate agents, workflows and enterprise actions</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-3 text-sm">
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-400">Active Agents</span>
              <span className="text-sm font-medium text-slate-100">{activeAgentCount}</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-slate-400">Queued Tasks</span>
              <span className="text-sm font-medium text-slate-100">—</span>
            </div>
          </div>

          <button
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-transparent border border-white/6 hover:bg-white/2 transition"
            aria-label="Open command palette"
            onClick={() => inputRef.current?.focus()}
          >
            <svg className="w-4 h-4 text-slate-200" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-sm text-slate-200">Command</span>
          </button>
        </div>
      </div>

      <motion.form
        onSubmit={(e) => {
          e.preventDefault();
          handleExecute();
        }}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0, y: -6 },
          visible: { opacity: 1, y: 0, transition: { duration: tokens.duration.medium, ease: tokens.ease } },
        }}
        className="flex flex-col gap-3"
        role="search"
        aria-label="Command input"
      >
        <div className="flex items-center gap-3 w-full">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Enter an AI command"
              placeholder="Ask Valeron to..."
              className="w-full bg-transparent outline-none px-4 py-3 rounded-lg border border-white/6 placeholder:text-slate-400 text-slate-100"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  // simple voice toggle stub — integrate voice engine later
                  const synth = (window as any).speechSynthesis;
                  if (synth) {
                    setCommand((c) => (c ? "" : "Summarize last activity"));
                    inputRef.current?.focus();
                  }
                }}
                aria-pressed="false"
                aria-label="Voice command (experimental)"
                className="p-1 rounded-md hover:bg-white/3"
              >
                <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M12 1v11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M19 11v1a7 7 0 01-14 0v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={executing || !command.trim()}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium ${
                executing ? "bg-indigo-500/60 cursor-wait" : "bg-indigo-600 hover:bg-indigo-500"
              }`}
              aria-label="Execute command"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{executing ? "Executing…" : "Execute"}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded="false"
                className="inline-flex items-center px-3 py-2 rounded-md border border-white/6 hover:bg-white/3 text-sm"
                onClick={() => {
                  // for future schedule modal
                }}
              >
                Schedule
                <svg className="w-3 h-3 ml-2" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <AnimatePresence initial={false}>
            {suggestions.slice(0, 4).map((s) => (
              <motion.button
                key={s}
                onClick={() => handleExecute(s)}
                className="text-left p-3 rounded-lg bg-white/3 hover:bg-white/5 transition border border-white/6"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0, transition: { duration: tokens.duration.short, ease: tokens.ease } }}
                exit={{ opacity: 0, y: -6, transition: { duration: tokens.duration.short } }}
                aria-label={`Run suggestion: ${s}`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm text-slate-100 font-medium">{s}</div>
                  <div className="text-xs text-slate-400">Quick</div>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </motion.form>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Recent Commands</span>
          <button
            className="text-slate-300 hover:underline"
            onClick={() => setHistory([])}
            aria-label="Clear command history"
          >
            Clear
          </button>
        </div>

        <div className="max-h-36 overflow-y-auto mt-1">
          <ul role="list" className="space-y-2">
            {history.length === 0 ? (
              <li className="text-xs text-slate-500">No recent commands</li>
            ) : (
              history.map((h, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => setCommand(h)}
                    className="w-full text-left p-2 rounded-md hover:bg-white/3 flex items-center gap-3"
                    aria-label={`Re-run command: ${h}`}
                  >
                    <div className="w-8 h-8 rounded-md bg-white/5 flex items-center justify-center text-slate-200">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M3 12h18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-slate-100">{h}</div>
                      <div className="text-xs text-slate-400">Tap to edit or press Ctrl/Cmd+Enter to execute</div>
                    </div>
                    <div className="text-xs text-slate-500">{/* timestamp placeholder */}</div>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </GlassCard>
  );
  }
