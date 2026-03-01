"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, Footnote, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, ThemeParkSign } from "@/components/artist/saunders";
import { VoronoiPattern } from "@/components/artist/oxman";
import QuizCheck from "@/components/course/QuizCheck";
import PromptSandbox from "@/components/course/PromptSandbox";
import { simulatePromptResponse } from "@/lib/simulated-responses";

// ─── Technique Data ─────────────────────────────────────────────────────────

const TECHNIQUES = [
  {
    key: "zero-shot" as const,
    label: "Zero-shot",
    stars: 2,
    tokenEstimate: "~60 tokens",
    prompt: `Classify the following customer support ticket into one of these categories: Billing, Technical, Account, Shipping, Other.

Ticket: "I was charged twice for my subscription this month and need a refund."

Category:`,
  },
  {
    key: "one-shot" as const,
    label: "One-shot",
    stars: 3,
    tokenEstimate: "~120 tokens",
    prompt: `Classify the following customer support ticket into one of these categories: Billing, Technical, Account, Shipping, Other.

Example:
Ticket: "My package hasn't arrived after 2 weeks."
Category: Shipping

Now classify:
Ticket: "I was charged twice for my subscription this month and need a refund."

Category:`,
  },
  {
    key: "few-shot" as const,
    label: "Few-shot (3)",
    stars: 4,
    tokenEstimate: "~280 tokens",
    prompt: `Classify the following customer support ticket into one of these categories: Billing, Technical, Account, Shipping, Other.

Example 1:
Ticket: "My package hasn't arrived after 2 weeks."
Category: Shipping

Example 2:
Ticket: "I can't log into my account even after resetting my password."
Category: Account

Example 3:
Ticket: "The app crashes every time I try to upload a photo."
Category: Technical

Now classify:
Ticket: "I was charged twice for my subscription this month and need a refund."

Category:`,
  },
  {
    key: "many-shot" as const,
    label: "Many-shot (10+)",
    stars: 5,
    tokenEstimate: "~900 tokens",
    prompt: `Classify the following customer support ticket into one of these categories: Billing, Technical, Account, Shipping, Other.

Example 1: "My package hasn't arrived after 2 weeks." -> Shipping
Example 2: "I can't log into my account after resetting my password." -> Account
Example 3: "The app crashes every time I try to upload a photo." -> Technical
Example 4: "I was overcharged on my last invoice." -> Billing
Example 5: "How do I change my email address?" -> Account
Example 6: "The checkout page shows an error when I enter my card." -> Technical
Example 7: "I need to cancel my subscription and get a prorated refund." -> Billing
Example 8: "My order was shipped to the wrong address." -> Shipping
Example 9: "The API returns a 500 error intermittently." -> Technical
Example 10: "I have a suggestion for a new feature." -> Other
Example 11: "I was charged in USD instead of EUR." -> Billing
Example 12: "My account was locked after too many login attempts." -> Account

Now classify:
Ticket: "I was charged twice for my subscription this month and need a refund."

Category:`,
  },
];

// ─── Quality Stars ──────────────────────────────────────────────────────────

function QualityStars({ filled, total = 5 }: { filled: number; total?: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-3 w-3 rounded-sm transition-colors ${
            i < filled ? "bg-accent-green" : "bg-border"
          }`}
        />
      ))}
      <span className="ml-2 text-xs font-mono text-muted">
        {filled}/{total}
      </span>
    </div>
  );
}

// ─── Technique Comparison Playground ────────────────────────────────────────

function TechniquePlayground() {
  const [activeTab, setActiveTab] = useState(0);
  const [responses, setResponses] = useState<Record<string, string>>({});

  const technique = TECHNIQUES[activeTab];

  const handleGenerate = () => {
    if (!responses[technique.key]) {
      const response = simulatePromptResponse(technique.prompt, technique.key);
      setResponses((prev) => ({ ...prev, [technique.key]: response }));
    }
  };

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      {/* Tabs */}
      <div className="flex border-b border-border bg-surface-raised">
        {TECHNIQUES.map((t, i) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(i)}
            className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
              activeTab === i
                ? "text-accent-green border-b-2 border-accent-green bg-surface"
                : "text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={technique.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {/* Prompt Display */}
            <div className="mb-4">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                Prompt
              </span>
              <div className="rounded-lg bg-background border border-border p-4 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
                {technique.prompt}
              </div>
            </div>

            {/* Metrics Row */}
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-muted block mb-1">
                  Expected Quality
                </span>
                <QualityStars filled={technique.stars} />
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-muted block mb-1">
                  Token Cost
                </span>
                <span className="text-xs font-mono text-accent-amber">
                  {technique.tokenEstimate}
                </span>
              </div>
            </div>

            {/* Generate Button / Response */}
            {!responses[technique.key] ? (
              <button
                onClick={handleGenerate}
                className="w-full rounded-lg border border-accent-green/30 bg-accent-green/5 px-4 py-3 text-sm font-medium text-accent-green transition-all hover:bg-accent-green/10 hover:shadow-[0_0_12px_rgba(0,255,136,0.2)]"
              >
                Simulate Response
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.3 }}
              >
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                  Simulated Response
                </span>
                <div className="rounded-lg bg-background border border-accent-green/20 p-4 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {responses[technique.key]}
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Chain-of-Thought Visualizer ────────────────────────────────────────────

const COT_PROBLEM =
  "A company has 1,200 employees. If 15% work in engineering and 40% of engineers are senior, how many senior engineers are there?";

const COT_STEPS = [
  { label: "Step 1", text: "Calculate the number of engineers: 15% of 1,200 = 0.15 x 1,200 = 180 engineers" },
  { label: "Step 2", text: "Calculate senior engineers: 40% of 180 = 0.40 x 180 = 72 senior engineers" },
  { label: "Answer", text: "There are 72 senior engineers." },
];

function ChainOfThoughtVisualizer() {
  const [showSteps, setShowSteps] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState(0);

  const handleReveal = () => {
    setShowSteps(true);
    setRevealedSteps(0);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setRevealedSteps(step);
      if (step >= COT_STEPS.length) clearInterval(interval);
    }, 800);
  };

  const handleReset = () => {
    setShowSteps(false);
    setRevealedSteps(0);
  };

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Chain-of-Thought Visualizer
        </span>
      </div>

      <div className="p-5">
        {/* Problem Statement */}
        <div className="rounded-lg bg-background border border-border p-4 mb-6">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
            Problem
          </span>
          <p className="text-sm text-foreground leading-relaxed">{COT_PROBLEM}</p>
        </div>

        {/* Two panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Direct Answer Panel */}
          <div className="rounded-lg border border-border p-4">
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-3">
              Direct Answer (No CoT)
            </span>
            <div className="rounded bg-background border border-border p-3">
              <p className="text-sm text-foreground font-mono">180</p>
            </div>
            <p className="mt-2 text-xs text-red-400">
              Incorrect. The model jumped to 15% of 1,200 without completing the second step.
            </p>
          </div>

          {/* CoT Panel */}
          <div className="rounded-lg border border-accent-green/30 p-4">
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-3">
              Chain-of-Thought
            </span>
            {!showSteps ? (
              <button
                onClick={handleReveal}
                className="w-full rounded-lg border border-accent-green/30 bg-accent-green/5 px-4 py-3 text-sm font-medium text-accent-green transition-all hover:bg-accent-green/10"
              >
                Reveal Step-by-Step
              </button>
            ) : (
              <div className="space-y-3">
                {COT_STEPS.map((step, i) => (
                  <AnimatePresence key={i}>
                    {i < revealedSteps && (
                      <motion.div
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className={`rounded bg-background border p-3 ${
                          i === COT_STEPS.length - 1
                            ? "border-accent-green/40"
                            : "border-border"
                        }`}
                      >
                        <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-1">
                          {step.label}
                        </span>
                        <p className="text-sm text-foreground font-mono">{step.text}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                ))}
                {revealedSteps >= COT_STEPS.length && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <p className="text-xs text-accent-green mt-2">
                      Correct. By showing its work, the model completes both reasoning steps.
                    </p>
                    <button
                      onClick={handleReset}
                      className="mt-2 text-xs text-muted hover:text-foreground transition-colors"
                    >
                      Reset
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Role Comparison Demo ───────────────────────────────────────────────────

const ROLE_PERSONAS = [
  {
    label: "Generic Assistant",
    system: "You are a helpful assistant.",
    response: `A data breach should be taken seriously. Here are some steps you might consider:

1. Identify the scope of the breach
2. Notify affected parties
3. Work with your IT team to contain the damage
4. Consider hiring a cybersecurity firm
5. Review and update your security practices

It's important to act quickly and transparently. You may also want to consult with a lawyer about your legal obligations.`,
  },
  {
    label: "Fortune 500 CISO",
    system:
      "You are a Fortune 500 CISO with 20 years of experience in enterprise cybersecurity, incident response, and risk management.",
    response: `Immediate actions within the first 4 hours:

1. ACTIVATE your incident response plan and assemble the IR team. If you don't have a pre-designated team, you've already failed step zero.
2. ISOLATE affected systems. Pull network segments, revoke compromised credentials, and preserve forensic evidence before anyone "fixes" anything.
3. ENGAGE your forensics vendor (you should have one on retainer). Time-to-containment is the single strongest predictor of breach cost.
4. NOTIFY your legal counsel and insurance carrier IMMEDIATELY. The clock on regulatory notification requirements starts NOW.

Within 24-72 hours:
- Complete initial forensic triage: attack vector, data exposed, persistence mechanisms
- Draft notification language (legal reviews this, not marketing)
- Brief the board. They will hear about this. Control the narrative.
- Engage law enforcement if criminal activity is suspected

DO NOT: issue public statements before forensics confirms scope. DO NOT let PR drive the timeline. DO NOT assume the attacker is gone just because you found one entry point.

The average cost of a data breach is $4.45M (IBM 2023). Every hour of delayed containment increases that number.`,
  },
  {
    label: "Data Privacy Lawyer",
    system:
      "You are a lawyer specializing in data privacy regulation, including GDPR, CCPA, HIPAA, and state breach notification laws.",
    response: `PRIVILEGED AND CONFIDENTIAL - ATTORNEY WORK PRODUCT

Your legal obligations depend on several critical factors:

REGULATORY NOTIFICATION REQUIREMENTS:
- GDPR (if EU data subjects affected): 72-hour notification to supervisory authority. Failure penalty: up to 4% of global annual revenue or 20M EUR.
- CCPA/CPRA (California residents): "expedient" notification, typically within 72 hours. Private right of action for statutory damages of $100-$750 per consumer per incident.
- HIPAA (if health data): 60 days to HHS, affected individuals, and potentially media if >500 individuals.
- State laws vary SIGNIFICANTLY. You must analyze breach notification requirements in every state where affected individuals reside.

IMMEDIATE LEGAL ACTIONS:
1. Preserve ALL logs, communications, and forensic evidence. Issue a litigation hold NOW.
2. Determine if the compromised data constitutes "personal information" under applicable statutes. The definitions vary by jurisdiction.
3. Engage outside counsel to direct the forensic investigation under attorney-client privilege.
4. Do NOT make public admissions of fault. Carefully distinguish between "unauthorized access occurred" and "we failed to protect data."

CAUTION: Any statements made now — internal emails, Slack messages, public statements — are discoverable in subsequent litigation. Advise all employees to route communications through legal.`,
  },
];

function RoleComparisonDemo() {
  const [activeRole, setActiveRole] = useState(0);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Role Prompting Comparison
          </span>
          <span className="text-xs text-muted font-mono">
            &quot;How should we handle a data breach?&quot;
          </span>
        </div>
      </div>

      {/* Role Tabs */}
      <div className="flex border-b border-border">
        {ROLE_PERSONAS.map((role, i) => (
          <button
            key={i}
            onClick={() => setActiveRole(i)}
            className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
              activeRole === i
                ? "text-accent-green border-b-2 border-accent-green bg-surface"
                : "text-muted hover:text-foreground"
            }`}
          >
            {role.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {/* System Prompt */}
            <div className="mb-4">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-1">
                System Prompt
              </span>
              <p className="text-xs font-mono text-muted bg-background border border-border rounded-lg px-3 py-2">
                {ROLE_PERSONAS[activeRole].system}
              </p>
            </div>

            {/* Response */}
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
              Response
            </span>
            <div className="rounded-lg bg-background border border-border p-4 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto">
              {ROLE_PERSONAS[activeRole].response}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Structured Output Demo ─────────────────────────────────────────────────

const STRUCTURED_OUTPUTS = [
  {
    label: "JSON Output",
    prompt: `Extract the following from the customer review and return as JSON:
- sentiment (positive/negative/neutral)
- key_topics (array of strings)
- urgency (1-5)

Review: "I've been waiting 3 weeks for my order and nobody responds to my emails. This is unacceptable for a premium service."`,
    response: `{
  "sentiment": "negative",
  "key_topics": ["shipping_delay", "customer_service", "unresponsive_support"],
  "urgency": 5
}`,
  },
  {
    label: "XML Output",
    prompt: `Extract the following from the customer review and return as XML:
<review_analysis>
  <sentiment>...</sentiment>
  <key_topics><topic>...</topic></key_topics>
  <urgency>...</urgency>
</review_analysis>

Review: "I've been waiting 3 weeks for my order and nobody responds to my emails. This is unacceptable for a premium service."`,
    response: `<review_analysis>
  <sentiment>negative</sentiment>
  <key_topics>
    <topic>shipping_delay</topic>
    <topic>customer_service</topic>
    <topic>unresponsive_support</topic>
  </key_topics>
  <urgency>5</urgency>
</review_analysis>`,
  },
  {
    label: "Custom Schema",
    prompt: `Analyze the customer review. Return EXACTLY this format:

SENTIMENT: [positive|negative|neutral]
TOPICS: [comma-separated list]
URGENCY: [1-5]
ACTION_REQUIRED: [yes|no]
RECOMMENDED_RESPONSE_TIME: [hours]

Review: "I've been waiting 3 weeks for my order and nobody responds to my emails. This is unacceptable for a premium service."`,
    response: `SENTIMENT: negative
TOPICS: shipping_delay, customer_service, unresponsive_support
URGENCY: 5
ACTION_REQUIRED: yes
RECOMMENDED_RESPONSE_TIME: 2`,
  },
];

function StructuredOutputDemo() {
  const [activeFormat, setActiveFormat] = useState(0);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="flex border-b border-border bg-surface-raised">
        {STRUCTURED_OUTPUTS.map((format, i) => (
          <button
            key={i}
            onClick={() => setActiveFormat(i)}
            className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
              activeFormat === i
                ? "text-accent-green border-b-2 border-accent-green bg-surface"
                : "text-muted hover:text-foreground"
            }`}
          >
            {format.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFormat}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
                  Prompt
                </span>
                <div className="rounded-lg bg-background border border-border p-3 font-mono text-xs text-foreground/70 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {STRUCTURED_OUTPUTS[activeFormat].prompt}
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                  Output
                </span>
                <div className="rounded-lg bg-background border border-accent-green/20 p-3 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                  {STRUCTURED_OUTPUTS[activeFormat].response}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// =============================================================================
// Module 2.1: Core Techniques
// =============================================================================

export function Module21Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: Zero-shot, Few-shot, and Many-shot ──────────────────── */}
      <section>
        <ThemeParkSign
          title="The Prompting Spectrum"
          subtitle="From zero examples to many — and what you gain at each step"
          variant="attraction"
        />

        <div className="mt-8">
          <InstructionPiece
            instruction="Explore each tab to see how the same task changes with more examples."
            subtext="Notice the tradeoff: quality goes up, but so does token cost."
          />
        </div>

        <TechniquePlayground />

        <DualColumn
          main={
            <div className="space-y-4">
              <p className="text-sm text-foreground/90 leading-relaxed">
                The relationship between example count and output quality follows a
                diminishing returns curve. The jump from zero-shot to few-shot is
                dramatic — often 20-40% improvement in accuracy for classification
                tasks. But the jump from few-shot (3 examples) to many-shot (10+)
                is typically 5-10%, while token costs triple or quadruple.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                The practical sweet spot for most consulting engagements is{" "}
                <strong className="text-accent-green">3-5 carefully chosen examples</strong>
                {" "}that cover the edge cases and ambiguous categories. One perfect
                example is worth ten mediocre ones. Example selection matters far
                more than example quantity.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                Many-shot prompting (10+ examples) is justified when you need near-perfect
                accuracy on a high-value task and the per-call cost is negligible relative
                to the cost of errors. Think legal document classification or medical
                triage — not customer support routing.
              </p>
            </div>
          }
          aside={
            <div className="space-y-3">
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={1}>
                  Brown et al., 2020 (GPT-3 paper) demonstrated that few-shot
                  performance scales log-linearly with model size — larger models
                  extract more from fewer examples.
                </Footnote>{" "}
                Diminishing returns set in around 5-8 examples for most
                classification tasks. Beyond that, you are paying for marginal
                gains.
              </p>
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={2}>
                  Example ordering matters. Placing the most ambiguous or
                  difficult examples last (closest to the query) tends to
                  improve performance due to recency bias in attention.
                </Footnote>{" "}
                The order of your examples is not neutral. Experiment with
                ordering as part of prompt optimization.
              </p>
            </div>
          }
        />

        <QuizCheck
          question="A client needs to classify 10,000 emails into 5 categories. Which approach minimizes cost while maintaining >90% accuracy?"
          options={[
            "Zero-shot with a detailed system prompt",
            "Few-shot with 3 examples per category",
            "Many-shot with 50+ examples",
            "Fine-tune a model on labeled data",
          ]}
          correctIndex={1}
          explanation="Few-shot with well-chosen examples typically reaches 90%+ accuracy at reasonable cost. Zero-shot may not be reliable enough, many-shot wastes tokens on diminishing returns, and fine-tuning is overkill for a classification task this straightforward."
          className="my-8"
        />
      </section>

      {/* ── Section 2: Chain-of-Thought Prompting ──────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Teaching Machines to Show Their Work"
          subtitle="When step-by-step reasoning changes everything"
          variant="info"
        />

        <div className="mt-8">
          <ChainOfThoughtVisualizer />
        </div>

        <DenseText className="mt-6">
          Chain-of-Thought (CoT) prompting comes in several variants, each with
          different cost-benefit profiles:
          {"\n\n"}
          <strong>Zero-shot CoT</strong> is the simplest — just append
          &ldquo;Let&apos;s think step by step&rdquo; to any prompt. This costs almost nothing
          extra in prompt tokens but generates more output tokens as the model
          reasons aloud. It works surprisingly well for math, logic, and
          multi-step planning tasks.
          {"\n\n"}
          <strong>Self-consistency</strong> is the premium version: run the same
          CoT prompt multiple times (typically 5-10), collect the different
          reasoning paths, and take the majority vote on the final answer. This
          multiplies your API costs by the number of samples but dramatically
          improves reliability on hard problems. Use it when accuracy matters more
          than cost.
          {"\n\n"}
          <strong>Manual CoT</strong> provides explicit reasoning examples in your
          prompt, showing the model exactly how to break down problems in your
          domain. This is the most effective variant but requires upfront
          investment in crafting the reasoning templates.
        </DenseText>

        <div className="mt-8">
          <EmpathyCard
            surface="Just add 'think step by step' to any prompt"
            depth="CoT helps with multi-step reasoning but can HURT on simple tasks. It adds latency, increases token usage, and can lead the model down wrong reasoning paths. Use it deliberately, not as a default."
          />
        </div>

        <QuizCheck
          question="When does Chain-of-Thought prompting HURT performance?"
          options={[
            "Complex math problems",
            "Simple factual lookups where the model already knows the answer",
            "Multi-step reasoning tasks",
            "Tasks requiring weighing multiple factors",
          ]}
          correctIndex={1}
          explanation="CoT adds unnecessary computation for simple tasks and can actually introduce errors by forcing the model to 'reason' about something it could answer directly. Reserve CoT for genuinely complex reasoning."
          className="my-8"
        />
      </section>

      {/* ── Section 3: Role Prompting and Personas ─────────────────────────── */}
      <section>
        <InstructionPiece
          instruction="The model's behavior changes dramatically based on who you tell it to be."
          subtext="Same question, three personas, three completely different outputs."
        />

        <div className="mt-6">
          <RoleComparisonDemo />
        </div>

        <DenseText className="mt-6">
          Role prompting works well when you need a specific register, vocabulary,
          or analytical lens — telling the model to be a &ldquo;senior tax attorney&rdquo;
          produces meaningfully different output than &ldquo;a helpful assistant&rdquo; on
          tax questions. The model adjusts its confidence level, terminology,
          caveats, and depth of analysis.
          {"\n\n"}
          Where role prompting becomes{" "}
          <strong>cargo cult behavior</strong> is when people assign elaborate
          personas that don&apos;t actually change the output. &ldquo;You are a world-class
          genius expert with 30 years of experience&rdquo; does not make the model
          smarter. It may make the model more confident, which is often worse.
          Effective role prompts specify <em>domain expertise</em>,{" "}
          <em>communication style</em>, and <em>constraints</em> — not flattery.
        </DenseText>

        <div className="mt-8">
          <ParticipationPrompt prompt="Design a persona for an AI that helps pharmaceutical companies write regulatory submissions. What role, expertise, and constraints would you specify?">
            <div className="rounded-lg bg-surface-raised border border-border p-4 mt-3">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                Sample Answer
              </span>
              <div className="text-sm text-foreground/80 leading-relaxed space-y-2">
                <p className="font-mono text-xs text-muted bg-background rounded-lg p-3 leading-relaxed">
                  You are a regulatory affairs specialist with expertise in FDA
                  submission processes (NDA, BLA, 510(k)), ICH guidelines, and
                  CTD format. You have 15 years of experience writing Module 2
                  summaries and clinical study reports.{"\n\n"}
                  Communication style: Precise, formal, citation-heavy. Use
                  regulatory terminology consistently. Flag any claims that would
                  need supporting data references.{"\n\n"}
                  Constraints: Never make efficacy claims without citing specific
                  study data. Always note when a statement requires regulatory
                  review. Default to conservative language when characterizing
                  safety data. Use ICH E3 structure for clinical narratives.
                </p>
                <p className="text-xs text-muted mt-2">
                  Notice how this persona specifies domain (FDA submissions),
                  style (formal, citation-heavy), and concrete constraints
                  (never claim efficacy without data). This produces meaningfully
                  different output than a generic &ldquo;expert writer&rdquo; role.
                </p>
              </div>
            </div>
          </ParticipationPrompt>
        </div>
      </section>

      {/* ── Section 4: Structured Output ───────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Taming the Output"
          subtitle="Making model responses machine-readable"
          variant="info"
        />

        <div className="mt-8">
          <StructuredOutputDemo />
        </div>

        <DenseText className="mt-6">
          Structured output is not optional for production systems. When a model
          response needs to be parsed by downstream code — feeding into a
          database, triggering a workflow, or rendering in a UI — you need
          reliable, consistent formatting. Free-form text responses are a recipe
          for brittle parsing logic and silent failures.
          {"\n\n"}
          Practical approaches, ranked by reliability:
          {"\n\n"}
          1. <strong>Model-level JSON mode</strong> (OpenAI, Anthropic): The API
          guarantees valid JSON. This is the most reliable option when available.
          {"\n\n"}
          2. <strong>Schema specification in the prompt</strong>: Provide the
          exact JSON schema with field names, types, and example values. Works
          across all models but occasionally produces malformed output.
          {"\n\n"}
          3. <strong>Post-processing</strong>: Parse the output, validate against
          a schema, and retry on failure. Always have this as a fallback
          regardless of which method you use.
        </DenseText>

        <IntrusionToggle label="Technical detail: How JSON mode works">
          <div className="space-y-3">
            <p className="text-sm text-foreground/70 leading-relaxed">
              Model-level JSON mode constrains the token sampling process itself.
              At each step, the model can only select tokens that would produce
              valid JSON. This means the output is guaranteed to be parseable —
              unlike prompt-level instructions, which are suggestions the model
              can (and occasionally does) ignore.
            </p>
            <p className="text-sm text-foreground/70 leading-relaxed">
              OpenAI&apos;s{" "}
              <code className="px-1.5 py-0.5 rounded bg-background border border-border text-xs font-mono text-accent-cyan">
                response_format: &#123; type: &quot;json_object&quot; &#125;
              </code>{" "}
              enforces valid JSON. Anthropic offers tool use / function calling
              which achieves the same result through a different mechanism. Both
              approaches modify the sampling distribution to prevent structurally
              invalid output.
            </p>
            <p className="text-sm text-foreground/70 leading-relaxed">
              The tradeoff: JSON mode slightly constrains the model&apos;s expressiveness
              and can occasionally produce valid-but-wrong JSON (correct structure,
              incorrect content). Always validate semantically, not just syntactically.
            </p>
          </div>
        </IntrusionToggle>
      </section>

      {/* ── Section 5: Negative Prompting ──────────────────────────────────── */}
      <section>
        <EmpathyCard
          surface="Tell the model what to do"
          depth="Telling the model what NOT to do is often more effective than positive instructions. 'Do not use jargon' is clearer than 'use simple language' because it gives the model a specific boundary."
        />

        <DenseText className="mt-8">
          Negative prompting works because boundaries are more precise than
          aspirations. Consider the difference:
          {"\n\n"}
          <strong>Vague positive:</strong> &ldquo;Write a professional email.&rdquo;
          {"\n"}
          (Professional according to whom? A Wall Street banker or a Silicon
          Valley startup founder?)
          {"\n\n"}
          <strong>Specific negative:</strong> &ldquo;Write an email. Do not use casual
          language, emojis, or exclamation marks. Do not exceed 150 words. Do not
          start with &lsquo;Hey&rsquo; or &lsquo;Hi there.&rsquo;&rdquo;
          {"\n"}
          (Clear boundaries that eliminate ambiguity.)
          {"\n\n"}
          The most effective prompts combine both: a positive instruction for
          direction and negative constraints for precision. &ldquo;Write a concise
          executive summary. Do not exceed 200 words. Do not include methodology
          details. Do not use bullet points.&rdquo;
        </DenseText>

        <QuizCheck
          question="Which is more likely to produce the desired output?"
          options={[
            "'Write a professional email'",
            "'Write an email. Do not use casual language, emojis, or exclamation marks. Do not exceed 150 words.'",
            "'Write a good email'",
            "'Be professional in your writing'",
          ]}
          correctIndex={1}
          explanation="Specific negative constraints give the model clear boundaries. Vague positive instructions like 'professional' or 'good' are interpreted inconsistently."
          className="my-8"
        />

        <ReflectionSpace text="The best prompts aren't clever -- they're clear. Specificity beats sophistication." />
      </section>

      {/* Decorative footer pattern */}
      <div className="py-8 opacity-30">
        <VoronoiPattern density="low" color="var(--accent-green)" className="h-16" />
      </div>
    </div>
  );
}
