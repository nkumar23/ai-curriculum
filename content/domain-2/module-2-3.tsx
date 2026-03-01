"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, ThemeParkSign } from "@/components/artist/saunders";
import QuizCheck from "@/components/course/QuizCheck";

// ─── Prompt Version Data ────────────────────────────────────────────────────

interface PromptVersion {
  version: string;
  date: string;
  change: string;
  accuracy: number;
  tokens: number;
  promptText: string;
}

const PROMPT_VERSIONS: PromptVersion[] = [
  {
    version: "v1",
    date: "2024-01-15",
    change: "Initial draft",
    accuracy: 78,
    tokens: 450,
    promptText: `You are a customer support classifier. Classify incoming messages into one of these categories: billing, technical, account, general.\n\nRespond with just the category name.`,
  },
  {
    version: "v2",
    date: "2024-01-22",
    change: "Added few-shot examples",
    accuracy: 82,
    tokens: 680,
    promptText: `You are a customer support classifier. Classify incoming messages into one of these categories: billing, technical, account, general.\n\nExamples:\n- "I was charged twice" → billing\n- "The app crashes on login" → technical\n- "How do I reset my password?" → account\n- "What are your hours?" → general\n\nRespond with just the category name.`,
  },
  {
    version: "v3",
    date: "2024-02-08",
    change: "Fixed edge case for refund requests",
    accuracy: 89,
    tokens: 620,
    promptText: `You are a customer support classifier. Classify incoming messages into one of these categories: billing, technical, account, general.\n\nImportant: Refund requests and payment disputes are ALWAYS "billing", even if they mention product issues.\n\nExamples:\n- "I was charged twice" → billing\n- "The app crashes on login" → technical\n- "I want a refund because the feature doesn't work" → billing\n- "How do I reset my password?" → account\n\nRespond with just the category name.`,
  },
  {
    version: "v4",
    date: "2024-02-20",
    change: "Optimized token count",
    accuracy: 89,
    tokens: 510,
    promptText: `Customer support classifier. Categories: billing, technical, account, general.\n\nRules:\n- Refund/payment/charge issues → billing (even if product-related)\n- App bugs/errors/crashes → technical\n- Login/password/profile → account\n- Everything else → general\n\nExamples: "charged twice" → billing | "app crashes" → technical | "refund for broken feature" → billing\n\nOutput: category name only.`,
  },
  {
    version: "v5",
    date: "2024-03-05",
    change: "Added output schema",
    accuracy: 93,
    tokens: 530,
    promptText: `Customer support classifier. Categories: billing, technical, account, general.\n\nRules:\n- Refund/payment/charge issues → billing (even if product-related)\n- App bugs/errors/crashes → technical\n- Login/password/profile → account\n- Everything else → general\n\nExamples: "charged twice" → billing | "app crashes" → technical | "refund for broken feature" → billing\n\nOutput JSON: {"category": "<category>", "confidence": "high|medium|low"}`,
  },
];

// ─── Prompt Version History Viewer ──────────────────────────────────────────

function PromptVersionViewer() {
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          Prompt Version History
        </h4>
        <span className="text-xs font-mono text-muted">
          Customer Support Classifier
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Connecting line */}
        <div className="absolute left-[19px] top-6 bottom-6 w-px bg-border" />

        <div className="space-y-3">
          {PROMPT_VERSIONS.map((v, i) => {
            const isSelected = selectedVersion === i;
            const accuracyColor =
              v.accuracy >= 90
                ? "text-accent-green"
                : v.accuracy >= 85
                ? "text-accent-amber"
                : "text-muted";

            return (
              <button
                key={v.version}
                onClick={() =>
                  setSelectedVersion(isSelected ? null : i)
                }
                className={`relative w-full text-left pl-12 pr-4 py-3 rounded-lg border transition-all cursor-pointer ${
                  isSelected
                    ? "border-accent-green/40 bg-accent-green/5"
                    : "border-border hover:border-accent-green/20 bg-surface-raised"
                }`}
              >
                {/* Version dot */}
                <div
                  className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[8px] font-bold ${
                    isSelected
                      ? "border-accent-green bg-accent-green text-background"
                      : "border-border bg-surface text-muted"
                  }`}
                >
                  {i + 1}
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-mono font-bold text-accent-green">
                        {v.version}
                      </span>
                      <span className="text-xs text-muted">{v.date}</span>
                    </div>
                    <p className="text-sm text-foreground/80 truncate">
                      {v.change}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Accuracy
                      </p>
                      <p className={`text-sm font-mono font-bold ${accuracyColor}`}>
                        {v.accuracy}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Tokens
                      </p>
                      <p className="text-sm font-mono text-foreground/70">
                        {v.tokens}
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Expanded prompt text */}
      <AnimatePresence>
        {selectedVersion !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-lg border border-accent-green/20 bg-background p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-accent-green">
                  {PROMPT_VERSIONS[selectedVersion].version} — Full Prompt
                </span>
                <span className="text-xs font-mono text-muted">
                  {PROMPT_VERSIONS[selectedVersion].tokens} tokens
                </span>
              </div>
              <pre className="text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap font-mono">
                {PROMPT_VERSIONS[selectedVersion].promptText}
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Prompt Test Runner ─────────────────────────────────────────────────────

interface TestCase {
  input: string;
  expected: string;
  actual: string;
  pass: boolean;
}

const TEST_CASES: TestCase[] = [
  {
    input: "I was charged $50 twice on my credit card",
    expected: "billing",
    actual: "billing",
    pass: true,
  },
  {
    input: "The dashboard keeps showing a 500 error",
    expected: "technical",
    actual: "technical",
    pass: true,
  },
  {
    input: "How do I change my email address?",
    expected: "account",
    actual: "account",
    pass: true,
  },
  {
    input: "What time do you close on weekends?",
    expected: "general",
    actual: "general",
    pass: true,
  },
  {
    input: "I want a refund because the export feature is broken",
    expected: "billing",
    actual: "billing",
    pass: true,
  },
  {
    input: "My account was hacked and someone changed my password and made purchases",
    expected: "account",
    actual: "billing",
    pass: false,
  },
  {
    input: "El app no funciona y I need help con mi billing ASAP por favor",
    expected: "billing",
    actual: "technical",
    pass: false,
  },
  {
    input: "Can I upgrade my plan?",
    expected: "billing",
    actual: "billing",
    pass: true,
  },
];

function PromptTestRunner() {
  const [running, setRunning] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [hasRun, setHasRun] = useState(false);

  const runTests = useCallback(() => {
    if (running) return;
    setRunning(true);
    setVisibleCount(0);
    setHasRun(true);

    let count = 0;
    const interval = setInterval(() => {
      count++;
      setVisibleCount(count);
      if (count >= TEST_CASES.length) {
        clearInterval(interval);
        setRunning(false);
      }
    }, 400);
  }, [running]);

  const passCount = TEST_CASES.filter((t) => t.pass).length;
  const failCount = TEST_CASES.length - passCount;

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          Prompt Test Suite
        </h4>
        <div className="flex items-center gap-3">
          {hasRun && !running && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-accent-green">{passCount} passed</span>
              <span className="text-muted">/</span>
              <span className="text-red-400">{failCount} failed</span>
            </div>
          )}
          <button
            onClick={runTests}
            disabled={running}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              running
                ? "bg-accent-green/10 text-accent-green/50 cursor-wait"
                : "bg-accent-green/20 text-accent-green hover:bg-accent-green/30 cursor-pointer"
            }`}
          >
            {running ? "Running..." : hasRun ? "Re-run Tests" : "Run Tests"}
          </button>
        </div>
      </div>

      {/* Prompt context */}
      <div className="mb-4 p-3 rounded-lg bg-background border border-border">
        <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
          Testing Prompt
        </p>
        <p className="text-xs font-mono text-foreground/70">
          Customer Support Classifier v5 — 93% baseline accuracy
        </p>
      </div>

      {/* Test table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-2 text-muted font-mono uppercase tracking-wider">
                Input
              </th>
              <th className="text-left py-2 px-2 text-muted font-mono uppercase tracking-wider">
                Expected
              </th>
              <th className="text-left py-2 px-2 text-muted font-mono uppercase tracking-wider">
                Actual
              </th>
              <th className="text-center py-2 px-2 text-muted font-mono uppercase tracking-wider">
                Result
              </th>
            </tr>
          </thead>
          <tbody>
            {TEST_CASES.map((tc, i) => {
              const isVisible = i < visibleCount;
              return (
                <motion.tr
                  key={i}
                  className="border-b border-border/50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isVisible ? 1 : 0.3 }}
                  transition={{ duration: 0.3 }}
                >
                  <td className="py-2.5 px-2 text-foreground/80 max-w-[280px] truncate">
                    {tc.input}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-accent-green/70">
                    {isVisible ? tc.expected : "—"}
                  </td>
                  <td
                    className={`py-2.5 px-2 font-mono ${
                      isVisible
                        ? tc.pass
                          ? "text-accent-green/70"
                          : "text-red-400"
                        : "text-muted"
                    }`}
                  >
                    {isVisible ? tc.actual : "—"}
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    {isVisible ? (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`inline-block text-base ${
                          tc.pass ? "text-accent-green" : "text-red-400"
                        }`}
                      >
                        {tc.pass ? "\u2713" : "\u2717"}
                      </motion.span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Failure analysis */}
      <AnimatePresence>
        {hasRun && !running && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-2">
              {TEST_CASES.filter((tc) => !tc.pass).map((tc, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg border border-red-500/20 bg-red-500/5"
                >
                  <p className="text-xs font-bold text-red-400 mb-1">
                    Failure Analysis
                  </p>
                  <p className="text-xs text-foreground/70">
                    Input: &quot;{tc.input}&quot;
                  </p>
                  <p className="text-xs text-muted">
                    Expected <span className="text-accent-green">{tc.expected}</span>
                    {" "}but got <span className="text-red-400">{tc.actual}</span>
                    {tc.input.includes("por favor")
                      ? " — code-switching (mixed languages) confused the classifier"
                      : " — multi-category input caused misclassification"}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Regression Dashboard ───────────────────────────────────────────────────

interface RegressionEntry {
  name: string;
  before: number;
  after: number;
}

const REGRESSION_DATA: RegressionEntry[] = [
  { name: "Customer Classifier", before: 93, after: 84 },
  { name: "Summarizer", before: 88, after: 91 },
  { name: "Data Extractor", before: 95, after: 87 },
  { name: "Sentiment Analyzer", before: 91, after: 92 },
];

function RegressionDashboard() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          Regression Detection Dashboard
        </h4>
        <span className="text-xs font-mono text-muted">
          Model Update: GPT-4o-2024-08-06
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {REGRESSION_DATA.map((entry) => {
          const delta = entry.after - entry.before;
          const isRegression = delta < -2;
          const isImproved = delta > 2;

          const statusColor = isRegression
            ? "border-red-500/40 bg-red-500/5"
            : isImproved
            ? "border-accent-green/40 bg-accent-green/5"
            : "border-border bg-surface-raised";

          const deltaColor = isRegression
            ? "text-red-400"
            : isImproved
            ? "text-accent-green"
            : "text-muted";

          const statusLabel = isRegression
            ? "REGRESSED"
            : isImproved
            ? "IMPROVED"
            : "STABLE";

          return (
            <div
              key={entry.name}
              className={`rounded-lg border p-4 ${statusColor}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-foreground">
                  {entry.name}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isRegression
                      ? "bg-red-500/20 text-red-400"
                      : isImproved
                      ? "bg-accent-green/20 text-accent-green"
                      : "bg-border text-muted"
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted mb-0.5">
                    Before
                  </p>
                  <p className="text-lg font-mono font-bold text-foreground/70">
                    {entry.before}%
                  </p>
                </div>
                <div className="text-center px-3">
                  <span className="text-lg text-muted">&rarr;</span>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted mb-0.5">
                    After
                  </p>
                  <p className={`text-lg font-mono font-bold ${deltaColor}`}>
                    {entry.after}%
                  </p>
                </div>
                <div className="text-right ml-3">
                  <p className={`text-sm font-mono font-bold ${deltaColor}`}>
                    {delta > 0 ? "+" : ""}
                    {delta}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Prompt Library Browser ─────────────────────────────────────────────────

interface LibraryPrompt {
  name: string;
  category: string;
  version: string;
  metric: string;
  metricValue: string;
  purpose: string;
  model: string;
  temperature: number;
  promptText: string;
  exampleInput: string;
  exampleOutput: string;
  owner: string;
  lastUpdated: string;
}

const LIBRARY_PROMPTS: LibraryPrompt[] = [
  {
    name: "Customer Ticket Classifier",
    category: "Classification",
    version: "v5",
    metric: "accuracy",
    metricValue: "93%",
    purpose:
      "Classifies incoming support tickets into billing, technical, account, or general categories for routing.",
    model: "GPT-4o-mini",
    temperature: 0,
    promptText:
      'Customer support classifier. Categories: billing, technical, account, general.\n\nRules:\n- Refund/payment/charge → billing\n- App bugs/errors/crashes → technical\n- Login/password/profile → account\n- Everything else → general\n\nOutput JSON: {"category": "<category>", "confidence": "high|medium|low"}',
    exampleInput: "I was charged twice for my subscription",
    exampleOutput: '{"category": "billing", "confidence": "high"}',
    owner: "Platform Team",
    lastUpdated: "2024-03-05",
  },
  {
    name: "Meeting Summary Generator",
    category: "Summarization",
    version: "v3",
    metric: "quality",
    metricValue: "88%",
    purpose:
      "Generates structured summaries from meeting transcripts with action items and decisions.",
    model: "GPT-4o",
    temperature: 0.3,
    promptText:
      "Summarize the following meeting transcript. Output:\n1. Key Decisions (bullet points)\n2. Action Items (with owners)\n3. Open Questions\n4. 2-sentence executive summary",
    exampleInput: "[45-minute product review transcript]",
    exampleOutput:
      "Key Decisions:\n- Launch delayed to Q2\n- Budget increased by 15%\n\nAction Items:\n- Sarah: Update roadmap by Friday\n- Tom: Schedule stakeholder review",
    owner: "Productivity Team",
    lastUpdated: "2024-02-18",
  },
  {
    name: "Contract Clause Extractor",
    category: "Extraction",
    version: "v7",
    metric: "accuracy",
    metricValue: "95%",
    purpose:
      "Extracts key clauses (termination, liability, indemnity, IP) from legal contracts.",
    model: "Claude 3.5 Sonnet",
    temperature: 0,
    promptText:
      "Extract the following clauses from this contract:\n- Termination conditions\n- Liability caps\n- Indemnification terms\n- IP ownership\n- Payment terms\n\nFor each, quote the relevant text and summarize in plain English.",
    exampleInput: "[SaaS Master Service Agreement]",
    exampleOutput:
      "Termination: Either party may terminate with 30 days written notice. Early termination subject to remaining contract value penalty (Section 8.2).",
    owner: "Legal Ops",
    lastUpdated: "2024-03-12",
  },
  {
    name: "Email Draft Writer",
    category: "Generation",
    version: "v2",
    metric: "quality",
    metricValue: "82%",
    purpose:
      "Drafts professional email responses based on context and tone parameters.",
    model: "GPT-4o",
    temperature: 0.7,
    promptText:
      "Write a professional email response. Parameters:\n- Tone: {{tone}}\n- Context: {{context}}\n- Key points to address: {{points}}\n\nKeep under 200 words. Be direct but courteous.",
    exampleInput:
      "Tone: apologetic. Context: Service outage lasted 4 hours. Points: acknowledge issue, explain cause, outline prevention.",
    exampleOutput:
      "Subject: Service Disruption — Root Cause & Next Steps\n\nDear [Name],\n\nI want to sincerely apologize for the 4-hour service disruption...",
    owner: "Communications Team",
    lastUpdated: "2024-01-30",
  },
];

function PromptLibraryBrowser() {
  const [selectedPrompt, setSelectedPrompt] = useState<number | null>(null);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          Prompt Library
        </h4>
        <span className="text-xs font-mono text-muted">
          {LIBRARY_PROMPTS.length} prompts
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LIBRARY_PROMPTS.map((prompt, i) => {
          const isSelected = selectedPrompt === i;
          return (
            <button
              key={prompt.name}
              onClick={() =>
                setSelectedPrompt(isSelected ? null : i)
              }
              className={`text-left rounded-lg border p-4 transition-all cursor-pointer ${
                isSelected
                  ? "border-accent-green/40 bg-accent-green/5"
                  : "border-border bg-surface-raised hover:border-accent-green/20"
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-sm font-medium text-foreground">
                  {prompt.name}
                </span>
                <span className="text-[10px] font-mono text-accent-green shrink-0 ml-2">
                  {prompt.version}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-green/10 text-accent-green border border-accent-green/20">
                  {prompt.category}
                </span>
                <span className="text-xs font-mono text-muted">
                  {prompt.metricValue} {prompt.metric}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detail view */}
      <AnimatePresence>
        {selectedPrompt !== null && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            {(() => {
              const p = LIBRARY_PROMPTS[selectedPrompt];
              return (
                <div className="mt-4 rounded-lg border border-accent-green/20 bg-background p-5 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Model
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {p.model}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Temperature
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {p.temperature}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Owner
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {p.owner}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted">
                        Updated
                      </p>
                      <p className="text-xs font-mono text-foreground/80">
                        {p.lastUpdated}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                      Purpose
                    </p>
                    <p className="text-xs text-foreground/70 leading-relaxed">
                      {p.purpose}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                      Prompt
                    </p>
                    <pre className="text-xs font-mono text-foreground/70 leading-relaxed whitespace-pre-wrap bg-surface-raised rounded p-3 border border-border">
                      {p.promptText}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                        Example Input
                      </p>
                      <p className="text-xs font-mono text-foreground/60 bg-surface-raised rounded p-2 border border-border">
                        {p.exampleInput}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted mb-1">
                        Example Output
                      </p>
                      <p className="text-xs font-mono text-accent-green/70 bg-surface-raised rounded p-2 border border-border">
                        {p.exampleOutput}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Module 2.3: Prompts as Software
// ═══════════════════════════════════════════════════════════════════════════════

export function Module23Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: Version Control for Prompts ──────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Your Prompts Deserve Git"
          subtitle="Version control is not optional for production prompts"
          variant="warning"
        />

        <div className="mt-8">
          <PromptVersionViewer />
        </div>

        <DenseText>
          Prompt versioning is not a nice-to-have — it is a requirement for any
          serious AI deployment. Consider what happens without it:
          {"\n\n"}
          <strong>Reproducibility:</strong> A client reports that the system
          behaved differently last month. Without version history, you cannot
          reconstruct what prompt was running when the issue occurred.
          {"\n\n"}
          <strong>Rollback:</strong> A prompt update causes a regression. Without
          versioning, you cannot quickly revert to the last known-good version.
          You are debugging under pressure with no safety net.
          {"\n\n"}
          <strong>A/B Testing:</strong> You want to compare two prompt approaches.
          Without formal versioning, you cannot ensure both variants are stable
          or attribute performance differences to specific changes.
          {"\n\n"}
          <strong>Team Collaboration:</strong> Multiple engineers editing the same
          prompt without version control leads to the same chaos as multiple
          developers editing the same codebase without git.
        </DenseText>

        <div className="mt-6">
          <EmpathyCard
            surface="We just keep the latest prompt in a Google Doc"
            depth="Without version control, you can't reproduce past behavior, can't A/B test, can't rollback when a model update breaks things, and can't attribute quality changes to specific prompt edits. This is how production systems silently degrade."
          />
        </div>

        <div className="mt-8">
          <DualColumn
            main={
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-accent-green">
                  Practical Versioning Approaches
                </h4>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg border border-border bg-surface-raised">
                    <p className="text-xs font-bold text-foreground mb-1">
                      Git Repository
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      Store prompts as files in a git repo. Each prompt is a
                      YAML/JSON file with the template, metadata, and test cases.
                      Use branches for experiments, PRs for review, tags for
                      production releases.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-surface-raised">
                    <p className="text-xs font-bold text-foreground mb-1">
                      Prompt Management Platforms
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      Tools like Humanloop, Promptfoo, or LangSmith provide
                      versioning, eval integration, and deployment controls
                      purpose-built for prompts.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-border bg-surface-raised">
                    <p className="text-xs font-bold text-foreground mb-1">
                      Database with Metadata
                    </p>
                    <p className="text-xs text-muted leading-relaxed">
                      Store prompt versions in a database table with immutable
                      rows. Each version links to eval results. Production reads
                      from a &quot;current&quot; pointer that can be instantly
                      switched.
                    </p>
                  </div>
                </div>
              </div>
            }
            aside={
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-accent-green">
                  Metadata to Track
                </h4>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Model &amp; version</strong>
                      {" "}— which model this prompt was designed for
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Temperature &amp; params</strong>
                      {" "}— the exact inference settings used
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Eval scores</strong>
                      {" "}— accuracy, quality, latency benchmarks
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Author</strong>
                      {" "}— who made this change and why
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Change reason</strong>
                      {" "}— bug fix, optimization, new requirement
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#8226;</span>
                    <span>
                      <strong className="text-foreground/80">Token count</strong>
                      {" "}— cost implications of the change
                    </span>
                  </li>
                </ul>
              </div>
            }
          />
        </div>
      </section>

      {/* ── Section 2: Prompt Testing ───────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="What a Test Suite for Prompts Looks Like"
          subtitle="Automated testing is how you prevent regressions"
          variant="info"
        />

        <div className="mt-8">
          <PromptTestRunner />
        </div>

        <DenseText>
          Prompt testing borrows concepts from software testing but adapts them
          for the non-deterministic nature of LLM outputs:
          {"\n\n"}
          <strong>Unit tests:</strong> Specific input/output pairs. &quot;Given
          this customer message, the classifier should return &apos;billing&apos;.&quot;
          These are your regression safety net. Build them from real production
          examples.
          {"\n\n"}
          <strong>Regression tests:</strong> The full suite of historical test
          cases. Every time a prompt changes, every old case must still pass.
          This catches the silent breakage that prompt editing inevitably causes.
          {"\n\n"}
          <strong>Adversarial tests:</strong> Edge cases, injection attempts,
          unusual formatting. What happens with empty input? With a 10,000-word
          essay? With prompt injection attempts? With mixed languages?
          {"\n\n"}
          <strong>Consistency tests:</strong> Run the same input 10 times. At
          temperature 0, outputs should be nearly identical. At temperature 0.7,
          they should vary but stay within acceptable bounds. Inconsistency
          signals a fragile prompt.
        </DenseText>

        <div className="mt-8">
          <QuizCheck
            question="You've updated a prompt to handle a new edge case. What should you do before deploying?"
            options={[
              "Just deploy it — the edge case is fixed",
              "Run the full regression test suite to ensure old cases still pass",
              "Ask a colleague to review it",
              "Test it manually with a few examples",
            ]}
            correctIndex={1}
            explanation="Prompt changes can have unexpected cascading effects. A fix for one edge case might break handling of other cases. Always run the full regression suite — this is exactly what test suites are for."
          />
        </div>
      </section>

      {/* ── Section 3: Prompt Regression ────────────────────────────────────── */}
      <section>
        <Memo
          to="Platform Team"
          from="ML Engineering"
          subject="GPT-4o-2024-08-06 Regression Report"
          date="2024-08-07"
        >
          <div className="space-y-3 text-sm">
            <p>
              Following yesterday&apos;s model update, 3 of our 12 production
              prompts are showing &gt;5% degradation on eval suites. The customer
              classification prompt dropped from 93% to 84%. The summarization
              prompt is generating 40% longer outputs. The extraction prompt is now
              returning nested JSON where it previously returned flat. See attached
              eval reports.
            </p>
            <p className="text-accent-amber font-medium">
              Recommendation: Pin all production prompts to the previous model
              version until eval suites pass on the new version.
            </p>
          </div>
        </Memo>

        <div className="mt-8">
          <RegressionDashboard />
        </div>

        <DenseText>
          Model regressions are inevitable. Every model update — even minor patch
          versions — can change instruction-following behavior in subtle ways.
          Here is how to handle them:
          {"\n\n"}
          <strong>Pin model versions:</strong> Never use &quot;latest&quot; in
          production. Always specify the exact model version (e.g.,
          &quot;gpt-4o-2024-08-06&quot;). Update deliberately, not automatically.
          {"\n\n"}
          <strong>Maintain eval baselines:</strong> Every production prompt needs
          a baseline eval score. Before deploying on a new model version, run the
          full eval suite and compare against the baseline.
          {"\n\n"}
          <strong>Automated alerts:</strong> Set up monitoring that triggers when
          eval scores drop below thresholds. A 5% drop in accuracy on a
          classification prompt is a production incident, not a minor issue.
          {"\n\n"}
          <strong>Parallel testing:</strong> Run new model versions in shadow mode
          alongside production. Compare outputs before switching traffic.
        </DenseText>

        <div className="mt-6">
          <IntrusionToggle label="Why model updates break prompts" defaultOpen={false}>
            <div className="space-y-3">
              <p className="text-sm text-foreground/70 leading-relaxed">
                Model providers continuously fine-tune their models to improve
                general performance. But &quot;improvement&quot; is defined by
                their benchmarks, not yours. A change that improves average
                helpfulness might alter how the model interprets specific
                instruction patterns your prompts rely on.
              </p>
              <p className="text-sm text-foreground/70 leading-relaxed">
                Common breakage patterns include: changed output formatting (the
                model adds headers or bullet points you did not ask for), altered
                verbosity (outputs get longer or shorter), different
                interpretation of ambiguous instructions, and shifted confidence
                calibration (the model becomes more or less willing to say
                &quot;I don&apos;t know&quot;).
              </p>
              <p className="text-sm text-foreground/70 leading-relaxed">
                This is why prompts that rely on precise output formatting are
                the most fragile. Prompts that specify output schemas (JSON, XML)
                and include format examples are more resilient than those that
                rely on implicit formatting conventions.
              </p>
            </div>
          </IntrusionToggle>
        </div>
      </section>

      {/* ── Section 4: Prompt Libraries and Style Guides ────────────────────── */}
      <section>
        <InstructionPiece
          instruction="Scaling prompt engineering across an organization requires infrastructure, not just skill."
          subtext="Individual expertise doesn't scale. Systems do."
        />

        <div className="mt-8">
          <PromptLibraryBrowser />
        </div>

        <DenseText>
          A prompt style guide standardizes how your organization writes,
          documents, and maintains prompts. It should cover:
          {"\n\n"}
          <strong>Naming conventions:</strong> Consistent names like
          &quot;[team]-[task]-[version]&quot; make prompts discoverable. Bad:
          &quot;new_prompt_v2_final_FINAL&quot;. Good:
          &quot;support-classifier-v5&quot;.
          {"\n\n"}
          <strong>Documentation requirements:</strong> Every prompt needs a
          purpose statement, expected input format, expected output format,
          known limitations, and test cases. If someone leaves the company, can
          the next person understand and maintain the prompt?
          {"\n\n"}
          <strong>Testing standards:</strong> Minimum test coverage before
          deployment. Required adversarial test cases. Eval score thresholds
          that must be met.
          {"\n\n"}
          <strong>Review process:</strong> Prompt changes go through review,
          just like code changes. A second pair of eyes catches edge cases the
          author missed and ensures documentation is updated.
        </DenseText>

        <div className="mt-8">
          <ParticipationPrompt prompt="You're setting up a prompt library for a 200-person company. What categories, metadata fields, and governance rules would you include?">
            <div className="space-y-3 p-4 rounded-lg border border-border bg-surface-raised">
              <h4 className="text-sm font-semibold text-accent-green">
                Sample Org Structure
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="font-bold text-foreground/80 mb-1">Categories</p>
                  <ul className="space-y-1 text-muted">
                    <li>Classification &amp; Routing</li>
                    <li>Summarization</li>
                    <li>Extraction &amp; Parsing</li>
                    <li>Generation &amp; Drafting</li>
                    <li>Analysis &amp; Scoring</li>
                    <li>Conversation &amp; Chat</li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-foreground/80 mb-1">
                    Required Metadata
                  </p>
                  <ul className="space-y-1 text-muted">
                    <li>Owner (team + individual)</li>
                    <li>Model + version</li>
                    <li>Eval suite link</li>
                    <li>Cost per 1K requests</li>
                    <li>SLA (latency, uptime)</li>
                    <li>Data sensitivity level</li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-foreground/80 mb-1">
                    Governance Rules
                  </p>
                  <ul className="space-y-1 text-muted">
                    <li>PR review required</li>
                    <li>Min 20 test cases</li>
                    <li>Eval threshold: 85%+</li>
                    <li>Security review for PII</li>
                    <li>Quarterly audit cycle</li>
                    <li>Deprecation policy</li>
                  </ul>
                </div>
              </div>
            </div>
          </ParticipationPrompt>
        </div>
      </section>

      {/* ── Section 5: When Prompting Hits Its Ceiling ──────────────────────── */}
      <section>
        <ThemeParkSign
          title="Knowing When to Stop"
          subtitle="The most expensive mistake is over-investing in the wrong approach"
          variant="warning"
        />

        <div className="mt-8">
          <DualColumn
            main={
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-accent-green">
                  Signs Prompting Has Hit Its Ceiling
                </h4>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Accuracy plateau:</strong>
                      {" "}You have iterated 10+ times with diminishing returns.
                      Each new version improves by less than 1%.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Token costs exceeding budget:</strong>
                      {" "}The prompt requires so many examples and instructions
                      that per-request costs are unsustainable.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Latency unmet:</strong>
                      {" "}The prompt is too long or requires too much generation
                      to meet response time requirements.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Consistency below 95%:</strong>
                      {" "}For tasks requiring high reliability, prompting alone
                      cannot guarantee consistent outputs.
                    </span>
                  </li>
                </ul>
              </div>
            }
            aside={
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-accent-green">
                  What to Do Next
                </h4>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Fine-tuning:</strong>
                      {" "}Train a model on your specific task with labeled
                      examples. Higher accuracy, lower latency, cheaper per
                      request.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">RAG:</strong>
                      {" "}Retrieval-Augmented Generation grounds responses in
                      actual data. Essential for dynamic or domain-specific
                      knowledge.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Code-based validation:</strong>
                      {" "}Wrap LLM outputs in deterministic checks. Parse JSON,
                      validate against schemas, apply business rules.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent-green mt-0.5">&#9679;</span>
                    <span>
                      <strong className="text-foreground/80">Hybrid approaches:</strong>
                      {" "}Use prompting for what it does well and code for
                      everything else. Not every step needs an LLM.
                    </span>
                  </li>
                </ul>
              </div>
            }
          />
        </div>

        <div className="mt-6">
          <EmpathyCard
            surface="If the prompt isn't working, write a better prompt"
            depth="Sometimes the task is beyond what prompting can achieve. Recognizing this is a skill. The consultant who keeps tweaking prompts when the answer is fine-tuning or RAG wastes the client's money."
          />
        </div>

        <div className="mt-8">
          <QuizCheck
            question="A prompt achieves 88% accuracy on a classification task. The client needs 98%. You've iterated 15 times with diminishing returns. What's the right recommendation?"
            options={[
              "Keep iterating on the prompt",
              "Fine-tune a model on labeled examples for this specific task",
              "Use a bigger model",
              "Tell the client 88% is good enough",
            ]}
            correctIndex={1}
            explanation="After 15 iterations with diminishing returns, prompting has likely hit its ceiling for this task. Fine-tuning on labeled data for a specific classification task is the natural escalation path and can often achieve 98%+."
          />
        </div>

        <div className="mt-8">
          <ReflectionSpace text="Prompts are software. They need version control, testing, documentation, and maintenance. The organizations that treat them this way outperform those that don't." />
        </div>
      </section>
    </div>
  );
}
