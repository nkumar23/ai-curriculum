"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, ThemeParkSign } from "@/components/artist/saunders";
import { VoronoiPattern } from "@/components/artist/oxman";
import QuizCheck from "@/components/course/QuizCheck";
import PromptSandbox from "@/components/course/PromptSandbox";
import PipelineDiagram from "@/components/course/PipelineDiagram";

// ─── Meta-Prompting Simulator ───────────────────────────────────────────────

function simulateMetaPrompt(taskDescription: string): string {
  const desc = taskDescription.toLowerCase();

  if (desc.includes("meeting") || desc.includes("transcript") || desc.includes("action item")) {
    return `## System Prompt: Meeting Action Item Extractor

**Role:** You are a senior executive assistant who specializes in converting unstructured meeting transcripts into clear, actionable task lists.

**Input:** A meeting transcript (text or audio transcription).

**Instructions:**
1. Read the entire transcript before extracting any items.
2. Identify every commitment, assignment, or follow-up mentioned by any participant.
3. For each action item, extract:
   - **Owner**: Who is responsible (use exact names from transcript)
   - **Action**: What needs to be done (start with a verb)
   - **Deadline**: When it's due (if mentioned; otherwise mark "TBD")
   - **Context**: The discussion topic that generated this item
   - **Priority**: High/Medium/Low based on urgency language used

**Constraints:**
- Do NOT infer action items that weren't explicitly stated or agreed to.
- Do NOT assign ownership if the transcript is ambiguous about who volunteered.
- Flag any items where ownership or deadline is unclear.
- Distinguish between decisions made and actions required.

**Output Format:**
Return a JSON array of action items, followed by a "Decisions" section listing key decisions that don't require follow-up action.

**Edge Cases:**
- If someone says "we should look into X" without a clear owner, list it under "Unassigned Items."
- If a deadline is relative ("by end of week"), convert to an absolute date based on the meeting date.`;
  }

  if (desc.includes("email") || desc.includes("customer") || desc.includes("support")) {
    return `## System Prompt: Customer Email Processor

**Role:** You are a customer support triage specialist with 10 years of experience in B2B SaaS support operations.

**Input:** A customer email or support ticket.

**Instructions:**
1. Classify the email into: Bug Report, Feature Request, Billing Issue, Account Access, General Inquiry, Complaint, or Escalation.
2. Extract: customer sentiment (1-5), urgency level (1-5), key entities (product names, error codes, account IDs).
3. Draft a response that acknowledges the issue, sets expectations, and provides next steps.

**Constraints:**
- Never promise specific timelines without checking with engineering.
- Never share internal system details or architecture.
- If the customer is frustrated (sentiment <= 2), lead with empathy before problem-solving.
- Flag any email mentioning legal action, regulatory compliance, or contract terms for human review.

**Output Format:**
JSON with fields: classification, sentiment, urgency, extracted_entities, draft_response, requires_human_review (boolean), review_reason (if applicable).`;
  }

  // Generic fallback
  return `## System Prompt: ${taskDescription.slice(0, 50)} Specialist

**Role:** You are a domain expert specializing in the task described. You combine deep technical knowledge with clear communication.

**Input:** User will provide the relevant content or data for processing.

**Instructions:**
1. Carefully analyze the input before generating output.
2. Break down complex aspects into structured components.
3. Provide clear, actionable output in the specified format.
4. Flag any ambiguities or assumptions you're making.

**Constraints:**
- Be precise and avoid vague language.
- Acknowledge uncertainty rather than guessing.
- Stay within the scope of the task -- do not add unrequested analysis.
- If the input is insufficient, specify exactly what additional information is needed.

**Output Format:**
Structured output with clearly labeled sections. Use JSON when downstream processing is needed, markdown when human readability is the priority.

**Quality Checks:**
- Verify internal consistency before outputting.
- Ensure all required fields are populated.
- Flag confidence level for any uncertain extractions.`;
}

// ─── Chain Demo Data ────────────────────────────────────────────────────────

const SINGLE_PROMPT_RESPONSE = `Based on the contract, here are the main risks:

The contract has some unfavorable terms. There are liability provisions that could be concerning. The payment terms seem standard but should be reviewed. The termination clause has some restrictions. Overall, the contract has moderate risk and should be reviewed by legal before signing.

This is a surface-level analysis that misses critical details because the model tried to do everything in one pass.`;

const CHAIN_STEPS = [
  {
    label: "Step 1: Extract",
    subtitle: "Pull key clauses from the contract",
    content: `EXTRACTED CLAUSES:

1. Liability Cap: Section 4.2 -- Liability limited to "fees paid in the preceding 12 months." No carve-outs for IP infringement or data breach.

2. Indemnification: Section 7.1 -- Unilateral indemnification obligation (client indemnifies vendor). Vendor has no reciprocal obligation.

3. Termination: Section 9.3 -- Vendor can terminate with 30 days notice. Client requires 90 days notice AND payment of remaining contract term.

4. Data Handling: Section 11.2 -- Vendor retains "perpetual, irrevocable license" to aggregated data derived from client's usage.

5. Auto-Renewal: Section 9.1 -- Contract auto-renews for successive 2-year terms unless cancelled 120 days before expiration.

6. SLA: Section 5.1 -- 99.5% uptime guarantee. Sole remedy is service credits (not refunds). Credits capped at 10% of monthly fee.`,
  },
  {
    label: "Step 2: Analyze",
    subtitle: "Identify risks and patterns",
    content: `RISK ANALYSIS:

CRITICAL RISKS:
- Asymmetric termination: Vendor can leave easily; client is locked in. Combined with auto-renewal and 120-day cancellation window, this creates a "roach motel" contract structure.
- Data licensing: "Perpetual, irrevocable license" to aggregated data means vendor can sell insights derived from your usage patterns. This is a revenue model disguised as a data processing clause.
- No liability carve-outs: The liability cap applies even to data breaches and IP infringement. If vendor's negligence causes a breach of YOUR customer data, their max exposure is 12 months of fees.

MODERATE RISKS:
- Unilateral indemnification creates exposure if vendor's product infringes third-party IP.
- SLA remedy is insufficient -- credits don't compensate for business losses from downtime.

PATTERN: This contract is heavily vendor-favorable. 5 of 6 extracted clauses contain asymmetric terms benefiting the vendor.`,
  },
  {
    label: "Step 3: Draft",
    subtitle: "Generate risk summary with recommendations",
    content: `RISK SUMMARY -- EXECUTIVE BRIEFING

Overall Risk Level: HIGH

TOP 3 NEGOTIATION PRIORITIES:

1. DATA RIGHTS (Section 11.2)
   Risk: Vendor gains perpetual rights to your usage data.
   Ask: Replace with "data deleted within 90 days of termination" and remove aggregated data license entirely.
   Leverage: This is likely a deal-breaker for your compliance team. Frame as regulatory requirement.

2. TERMINATION SYMMETRY (Section 9.1, 9.3)
   Risk: You're locked into auto-renewing 2-year terms; vendor can walk in 30 days.
   Ask: Mutual 60-day termination rights. Reduce auto-renewal to 1-year terms. Reduce cancellation notice to 60 days.
   Leverage: Standard in industry. Vendor will likely concede here.

3. LIABILITY CARVE-OUTS (Section 4.2)
   Risk: 12-month fee cap applies even to data breaches caused by vendor negligence.
   Ask: Carve-outs for data breach, IP infringement, and gross negligence with separate cap at 2-3x annual fees.
   Leverage: Common in enterprise contracts. Vendor's refusal would be a red flag.

RECOMMENDATION: Do not sign without addressing items 1 and 3. Item 2 is negotiable but strengthens your position.`,
  },
  {
    label: "Step 4: Verify",
    subtitle: "Check output against source for accuracy",
    content: `VERIFICATION RESULTS:

[PASS] All section references (4.2, 7.1, 9.1, 9.3, 11.2, 5.1) correctly mapped to extracted clauses.
[PASS] Risk characterizations accurately reflect clause language.
[PASS] Negotiation asks are reasonable and industry-standard.
[PASS] No hallucinated clauses or terms -- all references traceable to extraction step.

[FLAG] Indemnification risk (Section 7.1) identified in analysis but not included in top 3 recommendations. Consider adding as item 4 if negotiation bandwidth allows.

[FLAG] SLA credits cap (10% monthly fee) is below industry standard (typically 25-30%). Worth raising but lower priority than top 3.

CONFIDENCE: High. All claims verified against extracted source material.`,
  },
];

function ChainDemo() {
  const [mode, setMode] = useState<"single" | "chained">("single");
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Prompt Chaining Demo
          </span>
          <span className="text-xs text-muted font-mono">
            Task: &quot;Analyze this contract and produce a risk summary&quot;
          </span>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="flex border-b border-border">
        <button
          onClick={() => setMode("single")}
          className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
            mode === "single"
              ? "text-red-400 border-b-2 border-red-400 bg-surface"
              : "text-muted hover:text-foreground"
          }`}
        >
          Single Prompt
        </button>
        <button
          onClick={() => setMode("chained")}
          className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
            mode === "chained"
              ? "text-accent-green border-b-2 border-accent-green bg-surface"
              : "text-muted hover:text-foreground"
          }`}
        >
          Chained Prompts (4 Steps)
        </button>
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          {mode === "single" ? (
            <motion.div
              key="single"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="rounded-lg bg-background border border-red-400/20 p-4 font-mono text-xs text-foreground/70 leading-relaxed whitespace-pre-wrap">
                {SINGLE_PROMPT_RESPONSE}
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted">
                <span className="font-mono">~150 output tokens</span>
                <span className="text-red-400">Low specificity, no actionable detail</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chained"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {CHAIN_STEPS.map((step, i) => (
                <div key={i} className="rounded-lg border border-border overflow-hidden">
                  <button
                    onClick={() => setExpandedStep(expandedStep === i ? null : i)}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-surface-raised transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-green/10 text-[10px] font-bold text-accent-green">
                        {i + 1}
                      </span>
                      <div>
                        <span className="text-sm font-semibold text-foreground">
                          {step.label}
                        </span>
                        <span className="block text-xs text-muted">{step.subtitle}</span>
                      </div>
                    </div>
                    <motion.svg
                      className="h-4 w-4 text-muted"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      animate={{ rotate: expandedStep === i ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <path d="M4 6l4 4 4-4" />
                    </motion.svg>
                  </button>

                  <AnimatePresence>
                    {expandedStep === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border px-4 py-3">
                          <div className="rounded-lg bg-background border border-accent-green/20 p-3 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                            {step.content}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}

              <div className="mt-3 flex items-center gap-4 text-xs text-muted">
                <span className="font-mono">~1,800 total output tokens</span>
                <span className="text-accent-green">
                  High specificity, verified, actionable
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Tree of Thought Visualization ──────────────────────────────────────────

interface ThoughtNode {
  id: string;
  text: string;
  evaluation: string;
  correct: boolean;
  children?: ThoughtNode[];
}

const THOUGHT_TREE: ThoughtNode = {
  id: "root",
  text: "A company can invest $500K. Option A yields 12% in year 1, 8% in year 2. Option B yields 9% annually for 3 years. Option C yields 15% in year 1 only. Which maximizes total return over 3 years?",
  evaluation: "",
  correct: false,
  children: [
    {
      id: "path-a",
      text: "Path A: Focus on Option A's high year-1 return. 12% of $500K = $60K first year. Then 8% = $40K. But what about year 3? Option A only covers 2 years. Need to reinvest. Assume market rate of 5% for year 3: $500K * 5% = $25K. Total: $125K.",
      evaluation: "Reasonable but makes assumption about year 3 reinvestment rate",
      correct: false,
      children: [],
    },
    {
      id: "path-b",
      text: "Path B: Option B is simple: 9% * 3 years = 27% total. $500K * 27% = $135K. But wait -- this ignores compounding. Year 1: $45K. Year 2: 9% of $545K = $49.05K. Year 3: 9% of $594.05K = $53.46K. Total with compounding: $147.51K.",
      evaluation: "CORRECT: Accounts for compounding, complete 3-year analysis",
      correct: true,
      children: [],
    },
    {
      id: "path-c",
      text: "Path C: Option C gives 15% in year 1 = $75K. After that, $575K sits idle or at market rate. Even at 5% for 2 years: $575K * 1.05^2 - $575K = $59K. Total: $134K. High initial return but poor total.",
      evaluation: "Correct math but unfavorable conclusion -- C underperforms B",
      correct: false,
      children: [],
    },
  ],
};

function TreeOfThoughtVisualization() {
  const [revealedPaths, setRevealedPaths] = useState<Set<string>>(new Set());
  const [showConclusion, setShowConclusion] = useState(false);

  const revealPath = (id: string) => {
    setRevealedPaths((prev) => new Set(prev).add(id));
  };

  const revealAll = () => {
    const allIds = THOUGHT_TREE.children?.map((c) => c.id) ?? [];
    setRevealedPaths(new Set(allIds));
    setTimeout(() => setShowConclusion(true), 600);
  };

  const reset = () => {
    setRevealedPaths(new Set());
    setShowConclusion(false);
  };

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Tree of Thought
          </span>
          <div className="flex gap-2">
            <button
              onClick={revealAll}
              className="text-xs text-accent-green hover:text-accent-green/80 transition-colors"
            >
              Reveal All
            </button>
            <button
              onClick={reset}
              className="text-xs text-muted hover:text-foreground transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* Root Problem */}
        <div className="rounded-lg bg-background border border-accent-violet/30 p-4 mb-6">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
            Problem
          </span>
          <p className="text-sm text-foreground leading-relaxed">{THOUGHT_TREE.text}</p>
        </div>

        {/* Branches */}
        <div className="space-y-3">
          {THOUGHT_TREE.children?.map((path) => {
            const isRevealed = revealedPaths.has(path.id);
            return (
              <div key={path.id}>
                {!isRevealed ? (
                  <motion.button
                    onClick={() => revealPath(path.id)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`w-full rounded-lg border border-border bg-surface-raised px-4 py-3 text-left text-sm font-medium transition-all hover:border-accent-green/50 ${
                      path.correct ? "text-foreground" : "text-foreground"
                    }`}
                  >
                    <span className="text-muted mr-2">Explore:</span>
                    {path.id === "path-a"
                      ? "Reasoning Path A: Focus on highest year-1 return"
                      : path.id === "path-b"
                      ? "Reasoning Path B: Evaluate full 3-year compound returns"
                      : "Reasoning Path C: Maximize initial yield"}
                  </motion.button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className={`rounded-lg border p-4 ${
                      path.correct
                        ? "border-accent-green/40 bg-accent-green/5"
                        : "border-border bg-surface-raised"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-widest ${
                          path.correct ? "text-accent-green" : "text-muted"
                        }`}
                      >
                        {path.id.replace("-", " ").toUpperCase()}
                      </span>
                      {path.correct && (
                        <span className="text-[10px] font-bold uppercase tracking-widest text-accent-green bg-accent-green/10 px-2 py-0.5 rounded">
                          Best Path
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-foreground/80 leading-relaxed whitespace-pre-wrap">
                      {path.text}
                    </p>
                    <p
                      className={`mt-2 text-xs italic ${
                        path.correct ? "text-accent-green" : "text-muted"
                      }`}
                    >
                      {path.evaluation}
                    </p>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Conclusion */}
        <AnimatePresence>
          {showConclusion && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.4 }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-lg border border-accent-green/30 bg-accent-green/5 p-4">
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                  Tree of Thought Conclusion
                </span>
                <p className="text-sm text-foreground leading-relaxed">
                  By exploring multiple reasoning paths and evaluating each, the model identifies
                  that <strong>Path B (Option B with compounding)</strong> yields the highest total
                  return of $147.51K over 3 years. A single CoT chain might have fixated on Option
                  A&apos;s attractive 12% first-year rate and missed the compounding advantage of
                  consistent returns.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Self-Critique Demo ─────────────────────────────────────────────────────

const SELF_CRITIQUE_STEPS = [
  {
    label: "Step 1: Initial Draft",
    badge: "Generate",
    badgeColor: "text-accent-cyan",
    content: `AI USAGE POLICY -- DRAFT

1. Employees may use AI tools for work tasks.
2. Data should be handled carefully when using AI.
3. Managers should oversee AI usage in their teams.
4. We will review this policy periodically.
5. Questions about AI usage should be directed to IT.`,
  },
  {
    label: "Step 2: Self-Critique",
    badge: "Critique",
    badgeColor: "text-accent-amber",
    content: `CRITIQUE OF DRAFT:

1. VAGUE ON DATA HANDLING: "Data should be handled carefully" is meaningless. Which data classifications can be used with which tools? What about PII, trade secrets, client data?

2. NO APPROVED TOOL LIST: "AI tools" is undefined. Does this include ChatGPT, Copilot, internal tools, open-source models? Each has different data processing terms.

3. NO ENFORCEMENT MECHANISM: "Managers should oversee" -- how? What happens when policy is violated? No consequences means no compliance.

4. MISSING MODEL SELECTION CRITERIA: No guidance on when to use which model or when human review is required.

5. NO DATA RETENTION POLICY: What happens to data sent to AI providers? No mention of vendor data processing agreements.

6. "PERIODICALLY" IS NOT A SCHEDULE: When? Quarterly? Annually? Who triggers the review?`,
  },
  {
    label: "Step 3: Revised Policy",
    badge: "Revise",
    badgeColor: "text-accent-green",
    content: `AI USAGE POLICY v2 -- REVISED

1. APPROVED TOOLS
   - Tier 1 (unrestricted): [Internal AI assistant], GitHub Copilot (with enterprise agreement)
   - Tier 2 (approved for non-sensitive data): ChatGPT Enterprise, Claude (with company SSO)
   - Tier 3 (prohibited without CISO approval): Open-source models, self-hosted instances, any tool without a signed DPA

2. DATA CLASSIFICATION RULES
   - PUBLIC data: May be used with any Tier 1 or Tier 2 tool.
   - INTERNAL data: Tier 1 tools only. No external APIs.
   - CONFIDENTIAL / PII / CLIENT DATA: Prohibited from all AI tools unless specifically approved by Legal and the CISO for a defined use case.

3. HUMAN REVIEW REQUIREMENTS
   - All AI-generated content for external distribution requires human review.
   - All AI-generated code in production requires code review by a senior engineer.
   - AI-generated legal, financial, or medical content requires domain expert review.

4. OVERSIGHT AND ENFORCEMENT
   - IT maintains usage logs for all Tier 1 and Tier 2 tools.
   - Violations are handled through the existing data security incident process.
   - First violation: mandatory training. Second violation: manager review. Third: HR escalation.

5. REVIEW SCHEDULE
   - Policy reviewed quarterly by IT Security, Legal, and HR.
   - Emergency updates triggered by: new tool adoption, security incident, or regulatory change.
   - Next scheduled review: [DATE + 90 days].`,
  },
];

function SelfCritiqueDemo() {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Self-Critique Loop: &quot;Draft a policy for AI usage in our company&quot;
        </span>
      </div>

      <div className="p-5 space-y-2">
        {SELF_CRITIQUE_STEPS.map((step, i) => (
          <div key={i} className="rounded-lg border border-border overflow-hidden">
            <button
              onClick={() => setExpandedStep(expandedStep === i ? null : i)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-surface-raised transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-overlay text-[10px] font-bold text-foreground">
                  {i + 1}
                </span>
                <div>
                  <span className="text-sm font-semibold text-foreground">{step.label}</span>
                  <span className={`ml-2 text-[10px] font-bold uppercase tracking-widest ${step.badgeColor}`}>
                    {step.badge}
                  </span>
                </div>
              </div>
              <motion.svg
                className="h-4 w-4 text-muted"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                animate={{ rotate: expandedStep === i ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <path d="M4 6l4 4 4-4" />
              </motion.svg>
            </button>

            <AnimatePresence>
              {expandedStep === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border px-4 py-3">
                    <div
                      className={`rounded-lg bg-background border p-3 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto ${
                        i === 1
                          ? "border-accent-amber/20"
                          : i === 2
                          ? "border-accent-green/20"
                          : "border-border"
                      }`}
                    >
                      {step.content}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// Module 2.2: Advanced Techniques
// =============================================================================

export function Module22Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: Meta-Prompting ──────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Prompts That Write Prompts"
          subtitle="When the best prompt engineer is the model itself"
          variant="attraction"
        />

        <div className="mt-8">
          <DenseText>
            Meta-prompting inverts the usual workflow: instead of writing a
            production-quality prompt from scratch, you describe the task in plain
            language and ask the model to generate the prompt for you. The result
            is often more thorough than what a human would write on the first try,
            because the model systematically covers edge cases, output formatting,
            and constraint specification.
            {"\n\n"}
            This technique is especially valuable in three contexts:
            {"\n\n"}
            1. <strong>Bootstrapping</strong> — when you need a starting point for
            a complex prompt and want to avoid blank-page syndrome.
            {"\n\n"}
            2. <strong>Non-technical users</strong> — business stakeholders can
            describe what they need in natural language and get a technical prompt
            they can refine.
            {"\n\n"}
            3. <strong>Prompt optimization</strong> — generate multiple prompt
            variants and A/B test them against your evaluation criteria.
          </DenseText>
        </div>

        <div className="mt-8">
          <PromptSandbox
            systemPrompt="You are a prompt engineering specialist. When the user describes a task, generate a detailed, production-ready system prompt that another AI could use to perform that task. Include role, instructions, constraints, output format, and edge case handling."
            placeholder='Try: "I need to extract action items from meeting transcripts" or "Classify customer support emails by type and urgency"'
            simulateResponse={simulateMetaPrompt}
          />
        </div>

        <div className="mt-8">
          <DualColumn
            main={
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">
                  Practical Meta-Prompting Workflow
                </h4>
                <ol className="space-y-3 text-sm text-foreground/80 leading-relaxed">
                  <li className="flex gap-3">
                    <span className="text-accent-green font-bold shrink-0">1.</span>
                    <span>
                      <strong>Describe the task</strong> in plain language. Be specific about
                      inputs, desired outputs, and quality criteria.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-accent-green font-bold shrink-0">2.</span>
                    <span>
                      <strong>Generate the prompt</strong> using a frontier model. Ask it to
                      include role, constraints, output format, and edge cases.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-accent-green font-bold shrink-0">3.</span>
                    <span>
                      <strong>Test against real examples</strong> from your domain. The generated
                      prompt will be ~80% right. The last 20% requires human tuning.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-accent-green font-bold shrink-0">4.</span>
                    <span>
                      <strong>Iterate</strong> by feeding failures back to the meta-prompt:
                      &ldquo;The prompt you generated fails on inputs like X. Revise it.&rdquo;
                    </span>
                  </li>
                </ol>
              </div>
            }
            aside={
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider">
                  Risks
                </h4>
                <p className="text-xs text-muted leading-relaxed">
                  <strong>Prompt bloat:</strong> Meta-generated prompts tend to be verbose.
                  A 2,000-token system prompt eats into your context window on every
                  single call. Trim aggressively after generation.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <strong>Cargo cult prompting:</strong> When a model writes a prompt, it
                  includes patterns it has seen in training data — some of which may be
                  superstition rather than substance. Validate each instruction.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <strong>Loss of understanding:</strong> If you don&apos;t understand why each
                  instruction is in the prompt, you can&apos;t debug when it fails. Never
                  deploy a prompt you can&apos;t explain line by line.
                </p>
              </div>
            }
          />
        </div>
      </section>

      {/* ── Section 2: Prompt Chaining ─────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Divide and Conquer"
          subtitle="Breaking complex tasks into reliable steps"
          variant="info"
        />

        <div className="mt-8">
          <PipelineDiagram
            stages={[
              {
                id: "extract",
                label: "Extract",
                description:
                  "Pull key facts, clauses, or data points from the source document. This step focuses purely on information retrieval -- no analysis or interpretation. The output is a structured list of raw facts.",
                icon: "📄",
              },
              {
                id: "analyze",
                label: "Analyze",
                description:
                  "Identify patterns, risks, relationships, and anomalies in the extracted data. This step applies domain expertise to the raw facts. Each finding is tagged with confidence level and supporting evidence.",
                icon: "🔍",
              },
              {
                id: "draft",
                label: "Draft",
                description:
                  "Generate structured output from the analysis. This could be an executive summary, risk report, recommendation memo, or any format the end user needs. The draft references specific findings from the analysis step.",
                icon: "✍️",
              },
              {
                id: "verify",
                label: "Verify",
                description:
                  "Check the draft output against the original source for accuracy. Verify that all claims are supported by extracted data, no hallucinations were introduced, and the analysis is internally consistent. Flag any discrepancies.",
                icon: "✓",
              },
            ]}
            animationSpeed={3}
          />
        </div>

        <div className="mt-8">
          <ChainDemo />
        </div>

        <div className="mt-8">
          <EmpathyCard
            surface="Always chain prompts for complex tasks"
            depth="Chaining adds latency, cost, and failure points. Each link in the chain can fail or hallucinate, and errors compound. Chain only when a single prompt demonstrably can't do the job."
          />
        </div>

        <QuizCheck
          question="What's the biggest risk of prompt chaining?"
          options={[
            "It's slower",
            "Errors compound -- a mistake in step 1 propagates through all subsequent steps",
            "It costs more",
            "It's harder to debug",
          ]}
          correctIndex={1}
          explanation="Error compounding is the critical risk. A hallucination in step 1 gets treated as fact in step 2, which builds on it in step 3. Each step needs its own validation."
          className="my-8"
        />
      </section>

      {/* ── Section 3: Tree of Thought ─────────────────────────────────────── */}
      <section>
        <DenseText>
          <strong>Tree of Thought (ToT)</strong> extends Chain-of-Thought by
          exploring multiple reasoning paths simultaneously rather than committing
          to a single chain. Where CoT walks one path from problem to solution,
          ToT branches into several candidate paths, evaluates each at
          intermediate points, and selects the most promising branch.
          {"\n\n"}
          The key insight: for problems where you can evaluate intermediate
          states — math, planning, puzzle-solving — exploring multiple paths
          catches errors that a single chain would miss. The model essentially
          &ldquo;hedges its bets&rdquo; by considering alternative approaches before
          committing.
          {"\n\n"}
          The cost is significant: ToT typically requires 3-10x more API calls
          than standard CoT, since each branch is a separate generation. This
          makes it impractical for high-volume applications but valuable for
          high-stakes, low-volume decisions where accuracy justifies the expense.
        </DenseText>

        <div className="mt-8">
          <TreeOfThoughtVisualization />
        </div>

        <IntrusionToggle label="When Tree of Thought actually helps">
          <div className="space-y-3">
            <p className="text-sm text-foreground/70 leading-relaxed">
              ToT is most effective for problems with three properties:
            </p>
            <ul className="space-y-2 text-sm text-foreground/70">
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">1.</span>
                <span>
                  <strong>Clear evaluation criteria</strong> for intermediate
                  states. You need to be able to tell whether a reasoning path
                  is going in the right direction before reaching the final
                  answer.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">2.</span>
                <span>
                  <strong>Multiple viable approaches</strong> exist. If there
                  is only one way to solve the problem, branching adds cost
                  without benefit.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">3.</span>
                <span>
                  <strong>High cost of errors</strong> justifies the additional
                  compute. ToT is overkill for classifying support tickets but
                  appropriate for complex financial modeling or strategic planning.
                </span>
              </li>
            </ul>
            <p className="text-sm text-foreground/70 leading-relaxed">
              In practice, most consulting engagements won&apos;t need ToT. It is a
              research technique that has niche production applications. Know it
              exists, understand the principle, but default to simpler techniques.
            </p>
          </div>
        </IntrusionToggle>
      </section>

      {/* ── Section 4: Constitutional Prompting and Self-Critique ──────────── */}
      <section>
        <ThemeParkSign
          title="The Model as Its Own Editor"
          subtitle="Generate, critique, revise"
          variant="info"
        />

        <div className="mt-8">
          <Memo
            to="Engineering Team"
            from="Prompt Engineering Lead"
            subject="Self-Critique Pattern for Production"
            date="2024-03-15"
          >
            <div className="space-y-3 text-sm">
              <p>
                Team — I want to document a pattern that has significantly improved
                our output quality on open-ended generation tasks.
              </p>
              <p>
                The <strong>Generate-Critique-Revise</strong> loop works as follows:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-foreground/80">
                <li>
                  <strong>Generate</strong> an initial response normally. Don&apos;t
                  over-optimize the first pass — speed matters here.
                </li>
                <li>
                  <strong>Critique</strong> by sending the output back with the
                  instruction: &ldquo;Review this for completeness, accuracy, and
                  actionability. List every weakness and missing element.&rdquo;
                </li>
                <li>
                  <strong>Revise</strong> by sending both the original output and
                  the critique with: &ldquo;Address every point in the critique. Produce
                  a final version.&rdquo;
                </li>
              </ol>
              <p>
                Results from our internal testing: on policy documents, the revised
                version scored 34% higher on our completeness rubric. On marketing
                copy, human reviewers preferred the revised version 78% of the time.
              </p>
              <p className="text-accent-amber">
                Key constraint: this triples your API costs and latency. Only use it
                where quality improvement justifies the overhead.
              </p>
            </div>
          </Memo>
        </div>

        <div className="mt-8">
          <SelfCritiqueDemo />
        </div>

        <div className="mt-8">
          <DualColumn
            main={
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-accent-green">
                  When Self-Critique Works
                </h4>
                <ul className="space-y-2 text-sm text-foreground/80 leading-relaxed">
                  <li className="flex gap-2">
                    <span className="text-accent-green shrink-0">+</span>
                    <span>
                      Open-ended generation (policies, reports, marketing copy)
                      where &ldquo;better&rdquo; is possible but subjective
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent-green shrink-0">+</span>
                    <span>
                      Quality-sensitive outputs where errors are expensive
                      (legal summaries, executive presentations)
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-accent-green shrink-0">+</span>
                    <span>
                      Tasks where completeness matters — the critique catches
                      omissions the first pass missed
                    </span>
                  </li>
                </ul>
              </div>
            }
            aside={
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-red-400">
                  When It&apos;s Waste
                </h4>
                <ul className="space-y-2 text-sm text-foreground/80 leading-relaxed">
                  <li className="flex gap-2">
                    <span className="text-red-400 shrink-0">-</span>
                    <span>
                      Simple extraction or classification — there is nothing to
                      &ldquo;improve,&rdquo; only right or wrong
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-400 shrink-0">-</span>
                    <span>
                      Time-sensitive responses where latency matters more
                      than marginal quality gains
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-400 shrink-0">-</span>
                    <span>
                      High-volume, low-value tasks where tripling cost per
                      request destroys the business case
                    </span>
                  </li>
                </ul>
              </div>
            }
          />
        </div>

        <QuizCheck
          question="When is constitutional/self-critique prompting NOT worth the overhead?"
          options={[
            "Generating marketing copy",
            "Classifying support tickets into 5 categories",
            "Writing legal contract summaries",
            "Creating executive presentations",
          ]}
          correctIndex={1}
          explanation="Classification is deterministic with clear right answers -- there's nothing for the model to 'critique.' Self-critique adds value for open-ended generation where quality is subjective and improvement is possible."
          className="my-8"
        />

        <ReflectionSpace text="Advanced techniques are tools, not defaults. The best prompt engineers use the simplest technique that achieves the required quality." />
      </section>

      {/* Decorative footer pattern */}
      <div className="py-8 opacity-30">
        <VoronoiPattern density="low" color="var(--accent-green)" className="h-16" />
      </div>
    </div>
  );
}
