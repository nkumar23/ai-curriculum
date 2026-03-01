"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, Footnote, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, ThemeParkSign } from "@/components/artist/saunders";
import ParameterPlayground from "@/components/course/ParameterPlayground";
import { simulateTemperatureResponse, simulatePromptResponse } from "@/lib/simulated-responses";

// ---------------------------------------------------------------------------
// QuizCheck — inline quiz component
// ---------------------------------------------------------------------------

interface QuizOption {
  label: string;
  correct?: boolean;
}

function QuizCheck({
  question,
  options,
  explanation,
}: {
  question: string;
  options: QuizOption[];
  explanation: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const handleSelect = useCallback((index: number) => {
    if (revealed) return;
    setSelected(index);
    setRevealed(true);
  }, [revealed]);

  const isCorrect = selected !== null && options[selected]?.correct;

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent-cyan">
          Knowledge Check
        </span>
      </div>
      <div className="p-5">
        <p className="mb-4 text-sm font-medium text-foreground">{question}</p>
        <div className="space-y-2">
          {options.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            let borderClass = "border-border";
            let bgClass = "";
            if (revealed && selected === i) {
              borderClass = opt.correct
                ? "border-accent-green"
                : "border-red-500";
              bgClass = opt.correct
                ? "bg-[rgba(0,255,136,0.05)]"
                : "bg-[rgba(255,0,0,0.05)]";
            } else if (revealed && opt.correct) {
              borderClass = "border-accent-green/50";
            }

            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={revealed}
                className={`group w-full rounded-lg border ${borderClass} ${bgClass} px-4 py-3 text-left text-sm text-foreground transition-all ${
                  !revealed
                    ? "hover:border-accent-cyan hover:shadow-[0_0_8px_rgba(0,240,255,0.1)] cursor-pointer"
                    : "cursor-default"
                }`}
              >
                <span
                  className={`mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-bold ${
                    revealed && opt.correct
                      ? "border-accent-green text-accent-green"
                      : revealed && selected === i
                      ? "border-red-500 text-red-500"
                      : "border-muted text-muted group-hover:border-accent-cyan group-hover:text-accent-cyan"
                  }`}
                >
                  {letter}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {revealed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div
                className={`mt-4 rounded-lg border px-4 py-3 ${
                  isCorrect
                    ? "border-accent-green/30 bg-[rgba(0,255,136,0.05)]"
                    : "border-red-500/30 bg-[rgba(255,0,0,0.05)]"
                }`}
              >
                <span
                  className={`mb-1 block text-[10px] font-bold uppercase tracking-widest ${
                    isCorrect ? "text-accent-green" : "text-red-500"
                  }`}
                >
                  {isCorrect ? "Correct" : "Not Quite"}
                </span>
                <p className="text-sm leading-relaxed text-foreground/80">
                  {explanation}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// System/User Prompt Demo
// ---------------------------------------------------------------------------

function PromptRoleDemo() {
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a concise business advisor. Always respond in 2-3 sentences. Use professional language."
  );
  const [userPrompt, setUserPrompt] = useState(
    "Should my startup pivot to AI?"
  );
  const [response, setResponse] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [displayedResponse, setDisplayedResponse] = useState("");

  useEffect(() => {
    if (!response || !isGenerating) return;
    let index = 0;
    setDisplayedResponse("");
    const interval = setInterval(() => {
      index++;
      setDisplayedResponse(response.slice(0, index));
      if (index >= response.length) {
        setIsGenerating(false);
        clearInterval(interval);
      }
    }, 15);
    return () => clearInterval(interval);
  }, [response, isGenerating]);

  const handleRun = useCallback(() => {
    if (!userPrompt.trim()) return;
    const combined = `[System: ${systemPrompt}]\n\nUser: ${userPrompt}`;
    const result = simulatePromptResponse(combined, "role-prompting");
    setResponse(result);
    setIsGenerating(true);
  }, [systemPrompt, userPrompt]);

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-sm font-semibold text-foreground">
          Prompt Role Hierarchy
        </span>
        <span className="text-[10px] text-muted uppercase tracking-widest">
          Interactive
        </span>
      </div>

      <div className="grid gap-0 md:grid-cols-3">
        {/* System Prompt */}
        <div className="border-b border-border p-4 md:border-b-0 md:border-r">
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-accent-violet">
            System Prompt
          </span>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={5}
            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted/50 focus:border-accent-violet focus:outline-none"
          />
        </div>

        {/* User Prompt */}
        <div className="border-b border-border p-4 md:border-b-0 md:border-r">
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-accent-cyan">
            User Prompt
          </span>
          <textarea
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            rows={4}
            className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted/50 focus:border-accent-cyan focus:outline-none"
          />
          <button
            onClick={handleRun}
            disabled={isGenerating}
            className="mt-2 w-full rounded-lg bg-accent-cyan px-4 py-2 text-xs font-semibold text-background transition-all hover:shadow-[0_0_12px_rgba(0,240,255,0.4)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Run
          </button>
        </div>

        {/* Response */}
        <div className="p-4">
          <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-accent-green">
            Assistant Response
          </span>
          <div className="min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs leading-relaxed text-foreground/80">
            {!response ? (
              <span className="text-muted/40 italic">
                Click Run to see the response...
              </span>
            ) : (
              <>
                {displayedResponse}
                {isGenerating && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    className="inline-block h-3 w-[2px] translate-y-[1px] bg-accent-cyan"
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Attention Heatmap Visualization
// ---------------------------------------------------------------------------

function AttentionHeatmap() {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const segments = 40;
  const getAttentionColor = (index: number, total: number) => {
    const position = index / (total - 1);
    // U-shaped attention: high at start, low in middle, high at end
    const attention =
      Math.pow(1 - position, 2.5) * 0.9 +
      Math.pow(position, 2.5) * 0.85 +
      0.08;
    const clamped = Math.min(1, Math.max(0.05, attention));
    // Interpolate from red (low) to green (high)
    if (clamped > 0.5) {
      const t = (clamped - 0.5) * 2;
      return `rgba(0, ${Math.round(255 * t)}, ${Math.round(136 * t)}, ${clamped})`;
    }
    return `rgba(${Math.round(255 * (1 - clamped * 2))}, ${Math.round(
      60 * clamped
    )}, 0, ${Math.max(0.2, clamped)})`;
  };

  const labels = [
    { position: 0, label: "Start of context" },
    { position: 0.5, label: "Middle (danger zone)" },
    { position: 1, label: "End of context" },
  ];

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h4 className="mb-1 text-sm font-semibold text-foreground">
        Context Window Attention Distribution
      </h4>
      <p className="mb-5 text-xs text-muted">
        Models attend most strongly to the beginning and end of the context
        window. Information in the middle receives less attention.
      </p>

      {/* Heatmap bar */}
      <div className="mb-2 flex gap-[1px] overflow-hidden rounded-lg">
        {Array.from({ length: segments }).map((_, i) => (
          <motion.div
            key={i}
            className="h-12 flex-1"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={
              animated
                ? { opacity: 1, scaleY: 1 }
                : { opacity: 0, scaleY: 0 }
            }
            transition={{ delay: i * 0.03, duration: 0.4 }}
            style={{
              backgroundColor: getAttentionColor(i, segments),
              transformOrigin: "bottom",
            }}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex justify-between px-1">
        {labels.map((l) => (
          <span
            key={l.position}
            className="text-[10px] text-muted"
            style={{ textAlign: l.position === 0.5 ? "center" : l.position === 0 ? "left" : "right" }}
          >
            {l.label}
          </span>
        ))}
      </div>

      {/* Attention curve overlay label */}
      <div className="mt-4 flex items-center gap-4 text-[10px] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[rgba(0,255,136,0.8)]" />
          High attention
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[rgba(255,60,0,0.4)]" />
          Low attention
        </span>
      </div>

      {/* Animated indicator for the "lost in the middle" zone */}
      <motion.div
        className="mt-4 rounded-lg border border-accent-amber/30 bg-[rgba(255,170,0,0.05)] px-4 py-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
      >
        <span className="text-[10px] font-bold uppercase tracking-widest text-accent-amber">
          The "Lost in the Middle" Zone
        </span>
        <p className="mt-1 text-xs leading-relaxed text-foreground/70">
          Research shows that LLMs struggle to use information placed in the
          middle of long contexts. Performance degrades significantly for facts
          positioned between 40-70% through the context window.
        </p>
      </motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Module Component
// ---------------------------------------------------------------------------

export function Module13Content() {
  return (
    <div className="space-y-12">
      {/* ================================================================= */}
      {/* SECTION 1: The Parameter Playground                                */}
      {/* ================================================================= */}

      <section className="space-y-8">
        <ThemeParkSign
          title="The Control Room"
          subtitle="Where precision meets creativity"
          variant="attraction"
        />

        <DenseText className="max-w-3xl">
          <p className="mb-3">
            Every API call to a language model includes a set of parameters that
            shape the output. These are not cosmetic toggles — they fundamentally
            alter how the model samples from its probability distribution. Understanding
            them is the difference between getting useful outputs and getting noise.
            <Footnote id={1}>
              Most API providers expose temperature, top-p, and top-k. Some also expose
              frequency penalty, presence penalty, and repetition penalty — these are
              secondary controls we will cover later.
            </Footnote>
          </p>
          <p>
            The three primary sampling parameters — temperature, top-p, and top-k —
            each control a different dimension of randomness. They interact in
            non-obvious ways, and misunderstanding them is one of the most common
            mistakes in production LLM systems.
          </p>
        </DenseText>

        <ParameterPlayground
          parameters={[
            {
              name: "Temperature",
              min: 0,
              max: 2,
              step: 0.1,
              default: 0.7,
              description:
                "Controls randomness. 0 = deterministic, 2 = highly creative",
            },
            {
              name: "Top-P",
              min: 0,
              max: 1,
              step: 0.05,
              default: 0.9,
              description:
                "Nucleus sampling. Considers tokens whose cumulative probability reaches this threshold",
            },
            {
              name: "Top-K",
              min: 1,
              max: 100,
              step: 1,
              default: 40,
              description:
                "Only considers the top K most likely tokens",
            },
          ]}
          renderOutput={(params) => {
            const temp = params["Temperature"] ?? 0.7;
            const topP = params["Top-P"] ?? 0.9;
            const topK = params["Top-K"] ?? 40;
            const response = simulateTemperatureResponse(
              "Explain why companies should invest in AI",
              temp
            );
            return (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 text-[10px] text-muted">
                  <span className="rounded bg-surface-raised px-2 py-0.5">
                    temp={temp.toFixed(1)}
                  </span>
                  <span className="rounded bg-surface-raised px-2 py-0.5">
                    top_p={topP.toFixed(2)}
                  </span>
                  <span className="rounded bg-surface-raised px-2 py-0.5">
                    top_k={topK}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-foreground/80 whitespace-pre-wrap">
                  {response}
                </p>
              </div>
            );
          }}
        />

        <DenseText className="max-w-3xl">
          <p className="mb-3 font-semibold text-foreground">
            Parameter Deep Dive
          </p>
          <p className="mb-3">
            <span className="text-accent-cyan font-semibold">Temperature</span>{" "}
            scales the logits (raw model scores) before the softmax function. At
            temperature 0, the model always picks the highest-probability token.
            At temperature 2, the probability distribution flattens dramatically,
            giving rare tokens a real chance. Think of it as a "creativity dial."
          </p>
          <p className="mb-3">
            <span className="text-accent-cyan font-semibold">Top-P</span>{" "}
            (nucleus sampling) dynamically adjusts the token pool. Instead of
            considering all tokens, it sorts by probability and only keeps tokens
            until their cumulative probability reaches the threshold. Top-P 0.9
            means "consider the smallest set of tokens that account for 90% of
            the probability mass."
          </p>
          <p>
            <span className="text-accent-cyan font-semibold">Top-K</span>{" "}
            is simpler: it only considers the K highest-probability tokens,
            regardless of their probability values. Top-K 1 is equivalent to
            greedy decoding. Top-K 100 allows moderate variety.
          </p>
        </DenseText>

        <DualColumn
          main={
            <div className="space-y-4 text-sm leading-relaxed text-foreground/80">
              <p className="font-semibold text-foreground">
                When to Use What Settings
              </p>
              <div className="space-y-3">
                <div className="rounded-lg border border-border bg-surface-raised px-4 py-3">
                  <p className="font-mono text-xs text-accent-green mb-1">
                    Extraction / Classification / Structured Output
                  </p>
                  <p className="text-xs text-muted">
                    Temperature 0, Top-P 1, Top-K 1. You want the single most
                    likely answer every time. Consistency matters more than
                    creativity.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-raised px-4 py-3">
                  <p className="font-mono text-xs text-accent-cyan mb-1">
                    General-Purpose Conversation / Summarization
                  </p>
                  <p className="text-xs text-muted">
                    Temperature 0.5-0.7, Top-P 0.9, Top-K 40. A balanced range
                    that produces coherent, varied but on-topic outputs.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-surface-raised px-4 py-3">
                  <p className="font-mono text-xs text-accent-magenta mb-1">
                    Creative Writing / Brainstorming / Exploration
                  </p>
                  <p className="text-xs text-muted">
                    Temperature 0.8-1.2, Top-P 0.95, Top-K 80+. Higher
                    randomness encourages novel phrasings and unexpected
                    directions.
                  </p>
                </div>
              </div>
            </div>
          }
          aside={
            <div className="space-y-3 text-xs text-muted">
              <p className="font-semibold text-foreground/60">
                Parameter Interactions
              </p>
              <p>
                Temperature and Top-P both control randomness but at different
                stages. Temperature reshapes the distribution; Top-P truncates
                it. Using both at extreme values compounds the effect.
              </p>
              <p>
                Most providers recommend setting either temperature or Top-P,
                not both. OpenAI suggests setting one to its default while
                adjusting the other.
                <Footnote id={2}>
                  The OpenAI API documentation explicitly states: "We generally
                  recommend altering this or temperature but not both."
                </Footnote>
              </p>
              <p>
                Top-K is less commonly exposed in commercial APIs (OpenAI does
                not expose it). It is more common in open-source model inference
                (vLLM, TGI, Ollama).
              </p>
            </div>
          }
        />

        <EmpathyCard
          surface='Set temperature to 0 for best results'
          depth='Temperature 0 gives the most probable output, not the "best" output. For creative tasks, moderate temperature (0.7-1.0) often produces higher quality. For extraction/classification, 0 is correct. The right setting depends entirely on the task.'
        />
      </section>

      {/* ================================================================= */}
      {/* SECTION 2: System Prompts vs User Prompts                         */}
      {/* ================================================================= */}

      <section className="space-y-8">
        <div className="border-t border-border pt-8">
          <h2 className="text-lg font-bold text-foreground tracking-wide mb-2">
            System Prompts vs User Prompts
          </h2>
          <p className="text-sm text-muted">
            Understanding the conversation architecture
          </p>
        </div>

        <PromptRoleDemo />

        <DenseText className="max-w-3xl">
          <p className="mb-3">
            Modern LLM APIs structure conversations as a sequence of messages
            with three roles:{" "}
            <span className="text-accent-violet font-semibold">system</span>,{" "}
            <span className="text-accent-cyan font-semibold">user</span>, and{" "}
            <span className="text-accent-green font-semibold">assistant</span>.
            These roles are not merely labels — they establish a hierarchy of
            instruction priority.
          </p>
          <p className="mb-3">
            The <span className="text-accent-violet">system prompt</span> sets
            persistent behavioral rules. It is processed first and carries the
            highest instruction priority. Think of it as the "constitution" of
            the conversation — it defines what the model should always or never
            do, regardless of what users ask.
          </p>
          <p className="mb-3">
            The <span className="text-accent-cyan">user message</span> contains
            the actual request. It carries lower priority than the system prompt,
            which is why well-crafted system prompts can prevent certain
            behaviors even when users explicitly request them.
          </p>
          <p>
            The <span className="text-accent-green">assistant turn</span> can be
            prefilled to steer the model's response format or to continue a
            previous generation. This is an underused technique — prepending the
            beginning of the desired output format significantly improves
            compliance.
            <Footnote id={3}>
              Anthropic's Claude documentation recommends assistant prefilling as
              a technique for structured output: start the assistant turn with
              the opening bracket of JSON to force JSON output.
            </Footnote>
          </p>
        </DenseText>

        <IntrusionToggle label="Provider differences in system prompt handling">
          <div className="space-y-3 text-sm text-foreground/70">
            <p>
              Not all providers handle system prompts identically. OpenAI treats
              the system message as a high-priority instruction block. Anthropic
              uses a separate{" "}
              <code className="rounded bg-surface-raised px-1 py-0.5 text-xs text-accent-cyan">
                system
              </code>{" "}
              parameter outside the message array. Google Gemini uses{" "}
              <code className="rounded bg-surface-raised px-1 py-0.5 text-xs text-accent-cyan">
                system_instruction
              </code>
              .
            </p>
            <p>
              These architectural differences mean the same system prompt may
              behave differently across providers. In production, you should
              test system prompt adherence on each provider you support, not
              assume uniform behavior.
            </p>
            <p>
              Some open-source models have weaker system prompt following
              because they were not fine-tuned with strong system prompt
              separation. Always verify.
            </p>
          </div>
        </IntrusionToggle>

        <QuizCheck
          question="Where should you put instructions that should ALWAYS apply?"
          options={[
            { label: "In the user message" },
            { label: "In the system prompt", correct: true },
            { label: "In the assistant prefill" },
            { label: "It doesn't matter" },
          ]}
          explanation="System prompts establish persistent behavioral rules. They're treated with higher priority by the model and persist across conversation turns. Placing critical constraints in the system prompt is the most reliable way to enforce them."
        />
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: The "Lost in the Middle" Problem                       */}
      {/* ================================================================= */}

      <section className="space-y-8">
        <div className="border-t border-border pt-8">
          <h2 className="text-lg font-bold text-foreground tracking-wide mb-2">
            The "Lost in the Middle" Problem
          </h2>
          <p className="text-sm text-muted">
            Where you place information matters as much as what information you provide
          </p>
        </div>

        <AttentionHeatmap />

        <DenseText className="max-w-3xl">
          <p className="mb-3">
            A landmark 2023 paper by Liu et al. demonstrated that language
            models exhibit a U-shaped attention pattern across their context
            window.
            <Footnote id={4}>
              Liu, N. F., Lin, K., Hewitt, J., Paranjape, A., Bevilacqua, M.,
              Petroni, F., & Liang, P. (2023). "Lost in the Middle: How
              Language Models Use Long Contexts."
            </Footnote>{" "}
            Information at the beginning and end of the context is processed
            reliably. Information in the middle is partially ignored.
          </p>
          <p className="mb-3">
            This has profound implications for RAG (Retrieval-Augmented
            Generation) systems, where retrieved documents are concatenated into
            the context. If you retrieve five documents and the most relevant one
            ends up in position three, the model may not attend to it properly.
          </p>
          <p>
            The practical solution: place the most important information first.
            If you are building a RAG pipeline, sort retrieved documents by
            relevance and put the best matches at the top of the context. Some
            teams also duplicate critical information at both the start and end
            of the context.
          </p>
        </DenseText>

        <Memo
          to="AI Implementation Team"
          from="Senior Consultant"
          subject="RAG System Failure — Policy Document Retrieval"
          date="2024-09-15"
        >
          <div className="space-y-3 text-sm">
            <p>
              Following our review of the client's 50-page policy document RAG
              system, we identified the root cause of the accuracy failures
              reported last quarter.
            </p>
            <p>
              The retrieval pipeline was returning relevant chunks but inserting
              them in chronological order rather than relevance order. Critical
              policy exceptions — the exact information users were querying for —
              consistently landed in the middle of the context window (positions
              3-7 of 10 retrieved chunks).
            </p>
            <p>
              After reordering to relevance-first placement and adding a
              "key findings" summary block at the context start, accuracy on the
              evaluation set improved from 62% to 89%.
            </p>
            <p className="font-mono text-xs text-accent-amber">
              Recommendation: All RAG implementations should include a
              relevance-based reranking step before context assembly.
            </p>
          </div>
        </Memo>

        <QuizCheck
          question="A RAG system retrieves 5 documents. Where should the most important document be placed in the context?"
          options={[
            { label: "First", correct: true },
            { label: "In the middle" },
            { label: "Last" },
            { label: "Order doesn't matter" },
          ]}
          explanation="Models attend most strongly to the beginning and end of their context window. Important information should be placed first for reliability. This is why reranking retrieved documents by relevance before context assembly is a critical RAG best practice."
        />
      </section>

      {/* ================================================================= */}
      {/* SECTION 4: Determinism in Production                              */}
      {/* ================================================================= */}

      <section className="space-y-8">
        <div className="border-t border-border pt-8">
          <h2 className="text-lg font-bold text-foreground tracking-wide mb-2">
            Determinism in Production
          </h2>
          <p className="text-sm text-muted">
            Reproducibility is harder than you think
          </p>
        </div>

        <InstructionPiece
          instruction="In production, reproducibility matters. Here's what you need to know."
          subtext="When your outputs need to be auditable, testable, and consistent"
        />

        <DenseText className="max-w-3xl">
          <p className="mb-3">
            Many production systems require reproducible outputs — financial
            report generators, compliance checkers, medical documentation tools.
            The natural instinct is to set temperature to 0 and call it
            deterministic. The reality is more nuanced.
          </p>
          <p className="mb-3">
            <span className="text-accent-cyan font-semibold">
              Seed parameters
            </span>{" "}
            are the closest thing to true determinism. OpenAI's API accepts a{" "}
            <code className="rounded bg-surface-raised px-1 py-0.5 text-xs text-accent-cyan">
              seed
            </code>{" "}
            integer — when provided with the same seed, prompt, and parameters,
            the model will produce the same output most of the time. But even
            this is not guaranteed: infrastructure changes, model updates, and
            floating-point non-determinism at the hardware level can cause
            subtle differences.
            <Footnote id={5}>
              OpenAI's documentation notes that seed-based determinism is "best
              effort" — they cannot guarantee bit-for-bit identical outputs
              across all calls.
            </Footnote>
          </p>
          <p className="mb-3">
            <span className="text-accent-cyan font-semibold">
              Response caching
            </span>{" "}
            is the most reliable path to exact reproducibility. If you cache
            the (prompt, parameters, response) tuple, you can serve identical
            outputs indefinitely. This also reduces cost and latency. Most
            production RAG systems should include a caching layer.
          </p>
          <p>
            <span className="text-accent-cyan font-semibold">
              Temperature 0
            </span>{" "}
            does not mean deterministic. It means greedy decoding — always
            picking the highest-probability token. But ties happen (two tokens
            with identical probability), and the tiebreaking behavior is
            implementation-dependent. Across different infrastructure runs, you
            may see slight variations even at temperature 0.
          </p>
        </DenseText>

        <ThemeParkSign
          title="Determinism is a Spectrum"
          subtitle="Not a binary switch"
          variant="warning"
        />

        <DualColumn
          main={
            <div className="space-y-3 text-sm text-foreground/80">
              <p className="font-semibold text-foreground">
                Why Temperature 0 Is Not Perfectly Deterministic
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-xs">
                <li>
                  <span className="font-semibold text-foreground/90">
                    Floating-point precision:
                  </span>{" "}
                  GPU computations involve floating-point arithmetic that can
                  vary by hardware. Different GPU models or even the same GPU
                  under different load conditions may produce slightly different
                  logits.
                </li>
                <li>
                  <span className="font-semibold text-foreground/90">
                    Batching effects:
                  </span>{" "}
                  Cloud providers batch multiple requests together for
                  efficiency. The composition of a batch can affect the
                  computation path, introducing non-determinism.
                </li>
                <li>
                  <span className="font-semibold text-foreground/90">
                    Model updates:
                  </span>{" "}
                  Providers periodically update model weights. Even "the same
                  model" may differ between Tuesday and Thursday if a minor
                  update was deployed.
                </li>
                <li>
                  <span className="font-semibold text-foreground/90">
                    Probability ties:
                  </span>{" "}
                  When two tokens have nearly identical probabilities, the
                  winner can flip based on any of the above factors.
                </li>
              </ol>
            </div>
          }
          aside={
            <div className="space-y-3 text-xs text-muted">
              <p className="font-semibold text-foreground/60">
                Production Recommendation
              </p>
              <p>
                For systems requiring exact reproducibility: use response
                caching as the primary mechanism, seed parameters as a
                secondary measure, and temperature 0 as a baseline setting.
              </p>
              <p>
                For systems requiring "consistent enough" output: temperature 0
                with seed parameters will give you 95%+ consistency, which is
                sufficient for most use cases.
              </p>
            </div>
          }
        />

        <ReflectionSpace text="If your production system requires exact reproducibility, caching responses is more reliable than tuning parameters. The parameter controls are approximations, not guarantees." />
      </section>
    </div>
  );
}
