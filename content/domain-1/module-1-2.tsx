"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, Footnote, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, CorporateSpeak, ThemeParkSign } from "@/components/artist/saunders";
import { VoronoiPattern, BioForm, MaterialGradient } from "@/components/artist/oxman";

// ─── Inline QuizCheck ────────────────────────────────────────────────────────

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

  const handleSelect = useCallback(
    (idx: number) => {
      if (revealed) return;
      setSelected(idx);
      setRevealed(true);
    },
    [revealed]
  );

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <h4 className="text-sm font-semibold text-accent-cyan mb-4">{question}</h4>
      <div className="space-y-2">
        {options.map((opt, i) => {
          const isCorrect = opt.correct === true;
          const isSelected = selected === i;
          let borderClass = "border-border hover:border-accent-cyan/50";
          if (revealed && isSelected && isCorrect) borderClass = "border-accent-green bg-accent-green/10";
          if (revealed && isSelected && !isCorrect) borderClass = "border-red-500 bg-red-500/10";
          if (revealed && !isSelected && isCorrect) borderClass = "border-accent-green/40";

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={revealed}
              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${borderClass} ${
                revealed ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <span className="text-muted mr-2 font-mono text-xs">
                {String.fromCharCode(97 + i)})
              </span>
              <span className="text-foreground/90">{opt.label}</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence>
        {revealed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-border text-sm text-muted leading-relaxed">
              {explanation}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Inline ComparisonTable ──────────────────────────────────────────────────

interface TableColumn {
  key: string;
  header: string;
}

interface ComparisonTableProps {
  columns: TableColumn[];
  rows: Record<string, string>[];
  className?: string;
}

function ComparisonTable({ columns, rows, className = "" }: ComparisonTableProps) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  return (
    <div className={`rounded-xl border border-border bg-surface overflow-hidden my-8 ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-raised">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-semibold text-accent-cyan uppercase tracking-wider"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <motion.tr
                key={i}
                className={`border-b border-border/50 transition-colors ${
                  hoveredRow === i ? "bg-accent-cyan/5" : ""
                }`}
                onHoverStart={() => setHoveredRow(i)}
                onHoverEnd={() => setHoveredRow(null)}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-foreground/80">
                    {row[col.key]}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Inline DecisionTree ─────────────────────────────────────────────────────

interface TreeNode {
  question?: string;
  result?: string;
  options?: { label: string; child: TreeNode }[];
}

function DecisionTreeComponent({ tree }: { tree: TreeNode }) {
  const [path, setPath] = useState<number[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const getCurrentNode = useCallback((): TreeNode => {
    let node = tree;
    for (const idx of path) {
      if (node.options && node.options[idx]) {
        node = node.options[idx].child;
      }
    }
    return node;
  }, [tree, path]);

  const currentNode = getCurrentNode();

  const handleSelect = useCallback(
    (idx: number) => {
      const node = currentNode;
      if (node.options && node.options[idx]) {
        const child = node.options[idx].child;
        if (child.result) {
          setResult(child.result);
        }
        setPath((prev) => [...prev, idx]);
      }
    },
    [currentNode]
  );

  const handleReset = useCallback(() => {
    setPath([]);
    setResult(null);
  }, []);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      {/* Breadcrumb path */}
      {path.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <button
            onClick={handleReset}
            className="text-xs font-mono text-accent-cyan hover:text-accent-cyan/80 transition-colors cursor-pointer"
          >
            Start
          </button>
          {path.map((idx, i) => {
            let node = tree;
            for (let j = 0; j < i; j++) {
              if (node.options && node.options[path[j]]) {
                node = node.options[path[j]].child;
              }
            }
            const chosenLabel = node.options?.[idx]?.label ?? "";
            return (
              <span key={i} className="flex items-center gap-2">
                <span className="text-xs text-muted">&rarr;</span>
                <span className="text-xs font-mono text-muted">{chosenLabel}</span>
              </span>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        {result ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rounded-lg border border-accent-green/30 bg-accent-green/5 p-5">
              <p className="text-xs font-mono text-accent-green uppercase tracking-wider mb-2">
                Recommendation
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">{result}</p>
            </div>
            <button
              onClick={handleReset}
              className="mt-4 text-xs font-mono text-accent-cyan hover:text-accent-cyan/80 transition-colors cursor-pointer"
            >
              &larr; Start over
            </button>
          </motion.div>
        ) : (
          <motion.div
            key={path.join("-")}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {currentNode.question && (
              <h4 className="text-sm font-semibold text-foreground mb-4">
                {currentNode.question}
              </h4>
            )}
            <div className="space-y-2">
              {currentNode.options?.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className="w-full text-left px-4 py-3 rounded-lg border border-border hover:border-accent-cyan/50 text-sm text-foreground/90 transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Model data ──────────────────────────────────────────────────────────────

const modelTableColumns: TableColumn[] = [
  { key: "model", header: "Model" },
  { key: "provider", header: "Provider" },
  { key: "type", header: "Type" },
  { key: "context", header: "Context Window" },
  { key: "multimodal", header: "Multimodal" },
  { key: "bestFor", header: "Best For" },
];

const modelTableRows: Record<string, string>[] = [
  {
    model: "GPT-4o",
    provider: "OpenAI",
    type: "Closed",
    context: "128K",
    multimodal: "Text, Vision, Audio",
    bestFor: "General-purpose, fast responses, multimodal tasks",
  },
  {
    model: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    type: "Closed",
    context: "200K",
    multimodal: "Text, Vision",
    bestFor: "Coding, analysis, nuanced reasoning, long documents",
  },
  {
    model: "Claude 3.7 Sonnet",
    provider: "Anthropic",
    type: "Closed",
    context: "200K",
    multimodal: "Text, Vision",
    bestFor: "Extended thinking, complex reasoning, agentic tasks",
  },
  {
    model: "Gemini 1.5 Pro",
    provider: "Google",
    type: "Closed",
    context: "1M",
    multimodal: "Text, Vision, Audio, Video",
    bestFor: "Massive context tasks, video understanding, multimodal",
  },
  {
    model: "Llama 3.1 405B",
    provider: "Meta",
    type: "Open",
    context: "128K",
    multimodal: "Text only",
    bestFor: "Self-hosted deployments, fine-tuning, data-sensitive workloads",
  },
  {
    model: "Mistral Large",
    provider: "Mistral AI",
    type: "Closed",
    context: "128K",
    multimodal: "Text, Vision",
    bestFor: "European data residency, multilingual, code generation",
  },
  {
    model: "Mixtral 8x22B",
    provider: "Mistral AI",
    type: "Open",
    context: "64K",
    multimodal: "Text only",
    bestFor: "Cost-efficient self-hosting, MoE architecture, fast inference",
  },
];

const multimodalTableColumns: TableColumn[] = [
  { key: "model", header: "Model" },
  { key: "text", header: "Text" },
  { key: "vision", header: "Vision" },
  { key: "audio", header: "Audio" },
  { key: "video", header: "Video" },
  { key: "generation", header: "Image Gen" },
];

const multimodalTableRows: Record<string, string>[] = [
  { model: "GPT-4o", text: "Yes", vision: "Yes", audio: "Yes", video: "No", generation: "Via DALL-E" },
  { model: "Claude 3.5/3.7 Sonnet", text: "Yes", vision: "Yes", audio: "No", video: "No", generation: "No" },
  { model: "Gemini 1.5 Pro", text: "Yes", vision: "Yes", audio: "Yes", video: "Yes", generation: "Via Imagen" },
  { model: "Llama 3.1 405B", text: "Yes", vision: "No", audio: "No", video: "No", generation: "No" },
  { model: "Mistral Large", text: "Yes", vision: "Yes", audio: "No", video: "No", generation: "No" },
];

// ─── Decision tree data ──────────────────────────────────────────────────────

const modelDecisionTree: TreeNode = {
  question: "What's your primary constraint?",
  options: [
    {
      label: "Data must stay on-premise",
      child: {
        question: "Must you fine-tune the model?",
        options: [
          {
            label: "Yes",
            child: {
              result:
                "Llama 3.1 or Mistral -- open models you can host and adapt. Llama 3.1 405B for maximum capability, 70B or 8B variants for cost efficiency. Fine-tuning requires GPU infrastructure (A100s or H100s) and ML engineering expertise.",
            },
          },
          {
            label: "No",
            child: {
              result:
                "Llama 3.1 405B for capability closest to frontier closed models, or smaller variants (70B, 8B) for cost optimization. You can run these with frameworks like vLLM or TGI without needing fine-tuning infrastructure.",
            },
          },
        ],
      },
    },
    {
      label: "Maximum quality",
      child: {
        question: "Is latency critical?",
        options: [
          {
            label: "Yes",
            child: {
              result:
                "GPT-4o or Claude 3.5 Sonnet -- fast frontier models optimized for low-latency serving. Both offer sub-second time-to-first-token for most prompts. Consider streaming responses for perceived speed.",
            },
          },
          {
            label: "No",
            child: {
              result:
                "Claude 3.7 Sonnet or Gemini 1.5 Pro -- models that can take more time for complex reasoning. Claude 3.7's extended thinking is particularly strong for multi-step analysis. Gemini 1.5 Pro excels when processing very large contexts.",
            },
          },
        ],
      },
    },
    {
      label: "Minimize cost",
      child: {
        question: "How complex are the tasks?",
        options: [
          {
            label: "Simple classification/extraction",
            child: {
              result:
                "Claude Haiku or GPT-4o-mini -- small, fast, cheap models purpose-built for high-volume, low-complexity tasks. Often 10-20x cheaper per token than frontier models with minimal quality loss on straightforward tasks.",
            },
          },
          {
            label: "Complex reasoning",
            child: {
              result:
                "Start with a frontier model to establish a quality baseline, then measure whether you can downgrade to a smaller model. Often a well-prompted smaller model can match a larger model on specific tasks. Build evaluation pipelines before optimizing for cost.",
            },
          },
        ],
      },
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════════
// Module 1.2: Model Landscape
// ═══════════════════════════════════════════════════════════════════════════════

export function Module12Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: The Frontier Models ─────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="The Frontier Models"
          subtitle="A map of the current landscape — which will be outdated by the time you read this"
          variant="attraction"
        />

        <div className="mt-8">
          <ComparisonTable columns={modelTableColumns} rows={modelTableRows} />
        </div>

        <div className="mt-6">
          <DualColumn
            main={
              <div className="space-y-4">
                <p className="text-sm text-foreground/90 leading-relaxed">
                  The model landscape reveals several important patterns. First, there
                  is no single &ldquo;best&rdquo; model — each has distinct strengths.{" "}
                  <strong className="text-accent-cyan">GPT-4o</strong> leads in
                  multimodal breadth and ecosystem integration.{" "}
                  <strong className="text-accent-cyan">Claude</strong> excels in
                  nuanced reasoning, long-document analysis, and code.{" "}
                  <strong className="text-accent-cyan">Gemini</strong> offers the
                  largest context window and the broadest multimodal support including
                  native video understanding.
                </p>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  Second, the gap between open and closed models is closing rapidly.{" "}
                  <strong className="text-accent-cyan">Llama 3.1 405B</strong>{" "}
                  approaches frontier closed model quality on many benchmarks, and{" "}
                  <strong className="text-accent-cyan">Mixtral&apos;s</strong>{" "}
                  mixture-of-experts architecture delivers strong performance at lower
                  inference cost.
                </p>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  Third, context windows vary dramatically — from 64K to 1M tokens.
                  But raw context size is misleading. Retrieval quality within the
                  context matters more than its length. A model with a 200K window and
                  strong retrieval often outperforms one with a 1M window on practical
                  tasks.
                </p>
              </div>
            }
            aside={
              <div className="space-y-3">
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={1}>
                    This table reflects the landscape as of early 2025. New models are
                    released monthly. Any comparison is a snapshot, not a permanent truth.
                  </Footnote>{" "}
                  Model rankings shift with every major release. Build your strategy
                  around capabilities, not specific model names.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={2}>
                    Benchmarks like MMLU, HumanEval, and GPQA provide rough comparisons
                    but correlate imperfectly with real-world task performance. Always run
                    your own evaluations.
                  </Footnote>{" "}
                  The &ldquo;best&rdquo; model for your use case depends on your specific task
                  distribution, latency needs, and cost constraints — not on benchmark
                  leaderboards.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={3}>
                    Pricing changes frequently. As of writing, GPT-4o costs roughly
                    $2.50/$10 per million input/output tokens. Claude 3.5 Sonnet: $3/$15.
                    Llama 3.1 405B self-hosted: infrastructure costs only.
                  </Footnote>{" "}
                  Factor in total cost: API fees, engineering time, infrastructure,
                  latency budget, and support requirements.
                </p>
              </div>
            }
          />
        </div>
      </section>

      {/* ── Section 2: Open vs Closed Models ───────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Open vs Closed Models"
          subtitle="The choice that defines your architecture"
          variant="attraction"
        />

        <div className="mt-8">
          <EmpathyCard
            surface="Open source means free and unlimited"
            depth="Open source means you own the infrastructure costs, security responsibility, update burden, and support. 'Free' models can be the most expensive choice when you factor in GPUs, DevOps, monitoring, and the ML engineering salary to keep it all running."
          />
        </div>

        {/* Open vs Closed comparison grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <BioForm accentColor="var(--accent-green)">
            <h4 className="text-sm font-semibold text-accent-green mb-4 uppercase tracking-wider">
              Open Source Advantages
            </h4>
            <ul className="space-y-3 text-sm text-foreground/80">
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">+</span>
                <span>
                  <strong>Full data control.</strong> Nothing leaves your infrastructure.
                  Critical for healthcare, finance, government, and defense.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">+</span>
                <span>
                  <strong>Fine-tuning freedom.</strong> Adapt the model to your domain with
                  your data. No vendor restrictions on training approaches.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">+</span>
                <span>
                  <strong>No vendor lock-in.</strong> Switch models, modify architectures,
                  or fork without permission. Your investment in tooling transfers.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">+</span>
                <span>
                  <strong>Transparency.</strong> You can inspect model weights, understand
                  behavior, and audit for bias or safety issues directly.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-green shrink-0">+</span>
                <span>
                  <strong>Predictable costs at scale.</strong> At very high volume,
                  self-hosted models can be cheaper per token than API pricing.
                </span>
              </li>
            </ul>
          </BioForm>

          <BioForm accentColor="var(--accent-magenta)">
            <h4 className="text-sm font-semibold text-accent-magenta mb-4 uppercase tracking-wider">
              Closed API Advantages
            </h4>
            <ul className="space-y-3 text-sm text-foreground/80">
              <li className="flex gap-2">
                <span className="text-accent-magenta shrink-0">+</span>
                <span>
                  <strong>Highest capability.</strong> Frontier closed models still lead on
                  most complex reasoning benchmarks. The gap is narrowing but persists.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-magenta shrink-0">+</span>
                <span>
                  <strong>Zero infrastructure burden.</strong> No GPUs to manage, no model
                  serving to optimize, no ML ops to staff. Pay per token, start in minutes.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-magenta shrink-0">+</span>
                <span>
                  <strong>Continuous improvement.</strong> Models are updated by the provider.
                  You get better performance over time without re-training or re-deploying.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-magenta shrink-0">+</span>
                <span>
                  <strong>Multimodal capabilities.</strong> Vision, audio, and video
                  capabilities are easier to access via APIs than to self-host.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-accent-magenta shrink-0">+</span>
                <span>
                  <strong>Lower upfront cost.</strong> No capital expenditure on hardware.
                  Ideal for prototyping, low-volume use, or when speed-to-market matters.
                </span>
              </li>
            </ul>
          </BioForm>
        </div>

        <div className="mt-8">
          <ThemeParkSign
            title="The Total Cost of Ownership Myth"
            subtitle="'Free' is the most expensive word in enterprise software"
            variant="warning"
          />
        </div>

        <div className="mt-6">
          <DenseText>
            A common mistake in model selection is comparing only the inference cost
            per token. For a closed API, this is straightforward — it is the price on
            the pricing page. For open source, the per-token cost requires amortizing:
            {"\n\n"}
            &bull; GPU hardware or cloud instances (A100/H100 at $2-4/hr each,
            typically needing 4-8 for a 70B model)
            {"\n"}
            &bull; ML engineering salary to optimize serving (quantization, batching,
            KV-cache tuning)
            {"\n"}
            &bull; DevOps for uptime, monitoring, scaling, and failover
            {"\n"}
            &bull; Security responsibility for the model endpoint
            {"\n"}
            &bull; Ongoing updates as new model versions release
            {"\n"}
            &bull; Evaluation infrastructure to ensure quality after each update
            {"\n\n"}
            The breakeven point where self-hosting becomes cheaper than API calls is
            typically at sustained high volume — often millions of tokens per day. Below
            that threshold, the operational overhead makes self-hosting more expensive
            in total cost, even if the per-token marginal cost is lower.
          </DenseText>
        </div>

        <QuizCheck
          question="When is an open-source model most clearly the right choice?"
          options={[
            { label: "When you want the cheapest option" },
            {
              label:
                "When data cannot leave your infrastructure and you need full control",
              correct: true,
            },
            { label: "When you need the highest quality outputs" },
            { label: "When you have a small team" },
          ]}
          explanation="Data residency and control requirements are the strongest signals for open-source. Cost savings are often illusory once you factor in infrastructure and engineering effort."
        />
      </section>

      {/* ── Section 3: Multimodal Capabilities ─────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Multimodal Capabilities"
          subtitle="Beyond text: vision, audio, video, and what's next"
          variant="info"
        />

        <div className="mt-8">
          <DenseText>
            Multimodal AI extends language models beyond text into vision, audio, and
            video understanding. The practical implications vary significantly by
            modality:
            {"\n\n"}
            <strong>Vision (image understanding)</strong> is the most mature modality
            after text. GPT-4o, Claude, Gemini, and Mistral all support image inputs.
            Use cases include document processing (receipts, forms, diagrams), visual
            QA, accessibility, and quality inspection. Vision capability is now
            table-stakes for frontier models.
            {"\n\n"}
            <strong>Audio</strong> is supported natively by GPT-4o and Gemini. This
            enables real-time voice conversations, meeting transcription with speaker
            understanding, and audio content analysis. For most use cases, dedicated
            speech-to-text (Whisper, Deepgram) piped into a text model is still more
            cost-effective than native audio.
            {"\n\n"}
            <strong>Video</strong> is currently a Gemini differentiator. Its 1M token
            context window can ingest hours of video for analysis. Use cases include
            surveillance, content moderation, and video search. This capability is
            early-stage but advancing rapidly.
            {"\n\n"}
            <strong>Image generation</strong> (DALL-E, Imagen, Midjourney) is
            increasingly integrated but remains a separate capability from
            understanding. Models that can analyze images cannot necessarily generate
            them, and vice versa.
          </DenseText>
        </div>

        <div className="mt-8">
          <ParticipationPrompt prompt="Think of a business use case that requires multimodal AI. What modalities would it need?">
            <MaterialGradient from="var(--accent-cyan)" to="var(--accent-violet)">
              <div className="p-6 rounded-lg">
                <p className="text-sm text-foreground/80 leading-relaxed">
                  Consider these examples to evaluate your thinking:
                </p>
                <ul className="mt-3 space-y-2 text-sm text-muted">
                  <li>
                    <strong className="text-accent-cyan">Insurance claims:</strong>{" "}
                    Vision (damage photos) + Text (claim forms) + possibly Audio
                    (recorded statements)
                  </li>
                  <li>
                    <strong className="text-accent-cyan">Retail analytics:</strong>{" "}
                    Vision (shelf photos) + Text (inventory data) + possibly Video
                    (store cameras)
                  </li>
                  <li>
                    <strong className="text-accent-cyan">Medical records:</strong>{" "}
                    Vision (X-rays, scans) + Text (clinical notes) + Audio (dictated
                    reports)
                  </li>
                  <li>
                    <strong className="text-accent-cyan">Legal review:</strong>{" "}
                    Text (contracts) + Vision (scanned documents, signatures) + Audio
                    (depositions)
                  </li>
                </ul>
                <p className="mt-4 text-xs text-muted italic">
                  The best multimodal use cases are ones where a human currently needs
                  to switch between modalities — that context-switching cost is what AI
                  can eliminate.
                </p>
              </div>
            </MaterialGradient>
          </ParticipationPrompt>
        </div>

        <div className="mt-4">
          <ComparisonTable
            columns={multimodalTableColumns}
            rows={multimodalTableRows}
          />
        </div>
      </section>

      {/* ── Section 4: Choosing the Right Model ────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Choosing the Right Model"
          subtitle="A decision framework for consultants"
          variant="attraction"
        />

        <div className="mt-8">
          <p className="text-sm text-muted mb-4 leading-relaxed">
            Use this interactive decision tree to navigate model selection. Click through
            the options to get a tailored recommendation. Then reset and explore different
            paths to understand the full decision space.
          </p>
          <DecisionTreeComponent tree={modelDecisionTree} />
        </div>

        <QuizCheck
          question="A financial services firm needs an AI that processes sensitive documents and can't send data to external APIs. Which approach?"
          options={[
            { label: "Use GPT-4o — it's the most capable" },
            {
              label:
                "Deploy an open-source model on their own infrastructure",
              correct: true,
            },
            { label: "Use Claude with data encryption" },
            { label: "Avoid using AI for this use case" },
          ]}
          explanation="When data cannot leave the organization's infrastructure, self-hosted open-source models are the clear choice. The capability gap can often be closed with fine-tuning."
        />

        <div className="mt-6">
          <IntrusionToggle label="Advanced: Building Model-Agnostic Systems">
            <div className="space-y-3">
              <p className="text-sm text-foreground/70 leading-relaxed">
                The most resilient AI architectures abstract the model layer behind a
                common interface. This means your application code doesn&apos;t care whether
                it&apos;s calling GPT-4o, Claude, or a self-hosted Llama model. Practical
                patterns include:
              </p>
              <ul className="space-y-2 text-sm text-foreground/70">
                <li>
                  <strong>Unified API gateways</strong> (LiteLLM, Portkey, or custom)
                  that normalize different provider APIs into a single interface.
                </li>
                <li>
                  <strong>Prompt templating</strong> that adapts system prompts for each
                  model&apos;s strengths and format preferences.
                </li>
                <li>
                  <strong>Evaluation pipelines</strong> that run identical test suites
                  across models to quantify quality differences before switching.
                </li>
                <li>
                  <strong>Fallback chains</strong> that automatically route to a backup
                  model when the primary is unavailable or rate-limited.
                </li>
              </ul>
              <p className="text-sm text-foreground/70 leading-relaxed">
                The cost of building this abstraction is low. The cost of not having it
                — when a provider has an outage, raises prices, or a better model
                launches — is high.
              </p>
            </div>
          </IntrusionToggle>
        </div>

        <div className="mt-8">
          <ReflectionSpace text="The right model today will change in 6 months. Build systems that can swap models, not ones married to a specific provider." />
        </div>
      </section>

      {/* Decorative footer pattern */}
      <div className="py-8 opacity-30">
        <VoronoiPattern density="low" color="var(--accent-magenta)" className="h-16" />
      </div>
    </div>
  );
}
