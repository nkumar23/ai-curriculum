"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, Footnote, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, CorporateSpeak, ThemeParkSign } from "@/components/artist/saunders";
import { VoronoiPattern, BioForm, MaterialGradient } from "@/components/artist/oxman";
import InteractiveDiagram from "@/components/course/InteractiveDiagram";
import { simulateTokenization } from "@/lib/simulated-responses";

// ─── Inline QuizCheck ────────────────────────────────────────────────────────
// Built inline since @/components/course/QuizCheck does not yet exist as a file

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

// ─── Inline PipelineDiagram ──────────────────────────────────────────────────

interface PipelineStage {
  title: string;
  description: string;
}

function PipelineDiagram({ stages }: { stages: PipelineStage[] }) {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      {/* Pipeline visualization */}
      <div className="flex items-center justify-between mb-6 overflow-x-auto pb-2">
        {stages.map((stage, i) => (
          <div key={i} className="flex items-center">
            <button
              onClick={() => setActiveStage(i)}
              className={`flex flex-col items-center min-w-[120px] px-3 py-2 rounded-lg transition-all cursor-pointer ${
                activeStage === i
                  ? "bg-accent-cyan/10 border border-accent-cyan/30"
                  : "hover:bg-surface-raised"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mb-1 ${
                  activeStage === i
                    ? "bg-accent-cyan text-background"
                    : i < activeStage
                    ? "bg-accent-green/20 text-accent-green"
                    : "bg-border text-muted"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`text-xs font-medium text-center ${
                  activeStage === i ? "text-accent-cyan" : "text-muted"
                }`}
              >
                {stage.title}
              </span>
            </button>
            {i < stages.length - 1 && (
              <div className="w-8 h-px bg-border mx-1 shrink-0" />
            )}
          </div>
        ))}
      </div>

      {/* Stage detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStage}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg bg-surface-raised border border-border px-5 py-4"
        >
          <h4 className="text-sm font-semibold text-accent-cyan mb-2">
            {stages[activeStage].title}
          </h4>
          <p className="text-sm text-muted leading-relaxed">
            {stages[activeStage].description}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Tokenizer Demo ──────────────────────────────────────────────────────────

const TOKEN_COLORS = [
  "bg-accent-cyan/20 text-accent-cyan border-accent-cyan/30",
  "bg-accent-magenta/20 text-accent-magenta border-accent-magenta/30",
  "bg-accent-green/20 text-accent-green border-accent-green/30",
  "bg-accent-amber/20 text-accent-amber border-accent-amber/30",
  "bg-accent-violet/20 text-accent-violet border-accent-violet/30",
];

function TokenizerDemo() {
  const [input, setInput] = useState("The unbelievable transformer architecture");
  const [result, setResult] = useState<{ tokens: string[]; count: number }>({
    tokens: [],
    count: 0,
  });

  useEffect(() => {
    const r = simulateTokenization(input);
    setResult(r);
  }, [input]);

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-6">
      <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
        Input Text
      </label>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        className="w-full bg-background border border-border rounded-lg px-4 py-3 text-sm text-foreground resize-none focus:outline-none focus:border-accent-cyan/50 transition-colors"
        rows={3}
        placeholder="Type any text to see how it gets tokenized..."
      />

      {/* Token count */}
      <div className="flex items-center justify-between mt-4 mb-3">
        <span className="text-xs font-mono text-muted">Tokens</span>
        <span className="text-xs font-mono text-accent-cyan">
          {result.count} token{result.count !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Token chips */}
      <div className="flex flex-wrap gap-1.5">
        <AnimatePresence mode="popLayout">
          {result.tokens.map((token, i) => (
            <motion.span
              key={`${i}-${token}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15, delay: i * 0.02 }}
              className={`inline-flex items-center px-2 py-1 rounded border text-xs font-mono ${
                TOKEN_COLORS[i % TOKEN_COLORS.length]
              }`}
            >
              {token === " " ? "\u2423" : token}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {result.count === 0 && input.length === 0 && (
        <p className="text-xs text-muted mt-3 italic">
          Start typing to see tokenization in action.
        </p>
      )}
    </div>
  );
}

// ─── Context Window Visualizer ───────────────────────────────────────────────

function ContextWindowVisualizer() {
  const [fillPercent, setFillPercent] = useState(30);
  const maxTokens = 128000;
  const usedTokens = Math.round((fillPercent / 100) * maxTokens);
  const degraded = fillPercent > 75;
  const critical = fillPercent > 90;

  return (
    <div className="rounded-xl border border-border bg-surface p-6 my-8">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          Context Window Visualizer
        </h4>
        <span className="text-xs font-mono text-muted">
          128K token window
        </span>
      </div>

      {/* Visual window */}
      <div
        className={`relative h-24 rounded-lg border-2 overflow-hidden transition-colors duration-500 ${
          critical
            ? "border-red-500/60"
            : degraded
            ? "border-accent-amber/40"
            : "border-border"
        }`}
      >
        {/* Fill bar */}
        <motion.div
          className={`absolute inset-y-0 left-0 transition-colors duration-500 ${
            critical
              ? "bg-red-500/30"
              : degraded
              ? "bg-accent-amber/20"
              : "bg-accent-cyan/15"
          }`}
          animate={{ width: `${fillPercent}%` }}
          transition={{ duration: 0.3 }}
        />

        {/* Middle zone marker */}
        {fillPercent > 40 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: degraded ? 1 : 0.3 }}
              className="text-center"
            >
              <p className="text-xs font-mono text-muted">
                {degraded
                  ? '"Lost in the middle" zone active'
                  : "Middle content area"}
              </p>
            </motion.div>
          </div>
        )}

        {/* Edge blur effect when degraded */}
        {degraded && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            style={{
              background: `radial-gradient(ellipse at center, transparent 30%, ${
                critical ? "rgba(239,68,68,0.15)" : "rgba(255,170,0,0.1)"
              } 100%)`,
            }}
          />
        )}
      </div>

      {/* Slider */}
      <div className="mt-4">
        <input
          type="range"
          min={0}
          max={100}
          value={fillPercent}
          onChange={(e) => setFillPercent(Number(e.target.value))}
          className="w-full accent-accent-cyan"
        />
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between mt-3">
        <span className="text-xs font-mono text-muted">
          {usedTokens.toLocaleString()} / {maxTokens.toLocaleString()} tokens
        </span>
        <span
          className={`text-xs font-mono ${
            critical
              ? "text-red-400"
              : degraded
              ? "text-accent-amber"
              : "text-accent-green"
          }`}
        >
          {critical
            ? "CRITICAL — quality severely degraded"
            : degraded
            ? "WARNING — retrieval quality declining"
            : "Healthy — good retrieval across context"}
        </span>
      </div>

      {/* Lost in the middle explanation */}
      <AnimatePresence>
        {degraded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 p-4 rounded-lg border border-accent-amber/20 bg-accent-amber/5">
              <p className="text-xs text-accent-amber leading-relaxed">
                <strong>The &ldquo;Lost in the Middle&rdquo; problem:</strong> Research shows
                that LLMs attend most strongly to the beginning and end of their context
                window. Information placed in the middle of a very long context is
                significantly more likely to be ignored or poorly recalled. This is not a
                fixed bug — it is a structural property of how attention degrades over
                long sequences.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Transformer SVG ─────────────────────────────────────────────────────────

function TransformerSVG() {
  return (
    <svg
      viewBox="0 0 600 320"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-2xl mx-auto"
    >
      {/* Background grid */}
      <defs>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#2a2a3a"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="600" height="320" fill="url(#grid)" opacity="0.3" />

      {/* Step 1: Input Embedding */}
      <g data-element="input-embedding" className="diagram-element">
        <rect x="30" y="120" width="100" height="60" rx="8" fill="#141418" stroke="#00f0ff" strokeWidth="1.5" />
        <text x="80" y="147" textAnchor="middle" fill="#00f0ff" fontSize="10" fontFamily="monospace">
          Input
        </text>
        <text x="80" y="163" textAnchor="middle" fill="#00f0ff" fontSize="10" fontFamily="monospace">
          Embedding
        </text>
      </g>

      {/* Arrow 1→2 */}
      <g data-element="self-attention" className="diagram-element">
        <line x1="130" y1="150" x2="170" y2="150" stroke="#2a2a3a" strokeWidth="1.5" markerEnd="url(#arrow)" />
      </g>

      {/* Step 2: Self-Attention */}
      <g data-element="self-attention" className="diagram-element">
        <rect x="170" y="110" width="120" height="80" rx="8" fill="#141418" stroke="#ff00aa" strokeWidth="1.5" />
        <text x="230" y="142" textAnchor="middle" fill="#ff00aa" fontSize="10" fontFamily="monospace">
          Self-Attention
        </text>
        <text x="230" y="158" textAnchor="middle" fill="#ff00aa" fontSize="9" fontFamily="monospace">
          Q &middot; K &middot; V
        </text>
        {/* Attention lines */}
        <line x1="190" y1="175" x2="210" y2="175" stroke="#ff00aa" strokeWidth="0.5" opacity="0.5" />
        <line x1="210" y1="175" x2="230" y2="175" stroke="#ff00aa" strokeWidth="1" opacity="0.7" />
        <line x1="230" y1="175" x2="250" y2="175" stroke="#ff00aa" strokeWidth="1.5" opacity="0.9" />
        <line x1="250" y1="175" x2="270" y2="175" stroke="#ff00aa" strokeWidth="0.5" opacity="0.4" />
      </g>

      {/* Arrow 2→3 */}
      <g data-element="attention-weights" className="diagram-element">
        <line x1="290" y1="150" x2="320" y2="150" stroke="#2a2a3a" strokeWidth="1.5" />
      </g>

      {/* Step 3: Attention Weights */}
      <g data-element="attention-weights" className="diagram-element">
        <rect x="320" y="120" width="100" height="60" rx="8" fill="#141418" stroke="#00ff88" strokeWidth="1.5" />
        <text x="370" y="147" textAnchor="middle" fill="#00ff88" fontSize="10" fontFamily="monospace">
          Attention
        </text>
        <text x="370" y="163" textAnchor="middle" fill="#00ff88" fontSize="10" fontFamily="monospace">
          Weights
        </text>
      </g>

      {/* Arrow 3→4 */}
      <g data-element="feed-forward" className="diagram-element">
        <line x1="420" y1="150" x2="450" y2="150" stroke="#2a2a3a" strokeWidth="1.5" />
      </g>

      {/* Step 4: Feed Forward */}
      <g data-element="feed-forward" className="diagram-element">
        <rect x="450" y="120" width="100" height="60" rx="8" fill="#141418" stroke="#aa66ff" strokeWidth="1.5" />
        <text x="500" y="147" textAnchor="middle" fill="#aa66ff" fontSize="10" fontFamily="monospace">
          Feed
        </text>
        <text x="500" y="163" textAnchor="middle" fill="#aa66ff" fontSize="10" fontFamily="monospace">
          Forward
        </text>
      </g>

      {/* Arrow to output */}
      <g data-element="output" className="diagram-element">
        <line x1="500" y1="180" x2="500" y2="230" stroke="#2a2a3a" strokeWidth="1.5" />
      </g>

      {/* Step 5: Output */}
      <g data-element="output" className="diagram-element">
        <rect x="440" y="230" width="120" height="50" rx="8" fill="#141418" stroke="#ffaa00" strokeWidth="1.5" />
        <text x="500" y="255" textAnchor="middle" fill="#ffaa00" fontSize="10" fontFamily="monospace">
          Next Token
        </text>
        <text x="500" y="270" textAnchor="middle" fill="#ffaa00" fontSize="9" fontFamily="monospace">
          Prediction
        </text>
      </g>

      {/* Arrow markers */}
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#2a2a3a" />
        </marker>
      </defs>
    </svg>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Module 1.1: How Transformers Work (Conceptual)
// ═══════════════════════════════════════════════════════════════════════════════

export function Module11Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: The Attention Mechanism ─────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="The Attention Mechanism"
          subtitle="How transformers decide what matters"
          variant="attraction"
        />

        <div className="mt-8">
          <InteractiveDiagram
            steps={[
              {
                id: "input-embedding",
                label: "Input Embedding",
                description:
                  "Text gets converted into numerical vectors (embeddings). Each token — a word, subword, or character — becomes a high-dimensional point in space. Similar meanings cluster together: 'king' and 'queen' are nearby, while 'king' and 'banana' are far apart.",
                highlightElements: ["input-embedding"],
              },
              {
                id: "self-attention",
                label: "Self-Attention",
                description:
                  "This is the breakthrough. Each token creates three vectors: a Query (what am I looking for?), a Key (what do I contain?), and a Value (what information do I carry?). Every token's Query is compared against every other token's Key to determine relevance.",
                highlightElements: ["self-attention"],
              },
              {
                id: "attention-weights",
                label: "Attention Weights",
                description:
                  "The Query-Key comparisons produce attention weights — a score for how much each token should attend to every other token. In 'The cat sat on the mat', when processing 'sat', the model might attend strongly to 'cat' (the subject) and less to 'the' (a function word).",
                highlightElements: ["attention-weights"],
              },
              {
                id: "feed-forward",
                label: "Feed Forward Network",
                description:
                  "After attention mixes information across tokens, each token's representation is processed through a feed-forward neural network. This is where much of the model's 'knowledge' is stored — factual associations, reasoning patterns, and learned heuristics.",
                highlightElements: ["feed-forward"],
              },
              {
                id: "output",
                label: "Next Token Prediction",
                description:
                  "The final layer produces a probability distribution over the entire vocabulary. The model predicts the most likely next token. This auto-regressive process repeats: each predicted token becomes input for predicting the next one, generating text one token at a time.",
                highlightElements: ["output"],
              },
            ]}
            svgContent={<TransformerSVG />}
          />
        </div>

        <div className="mt-8">
          <DualColumn
            main={
              <div className="space-y-4">
                <p className="text-sm text-foreground/90 leading-relaxed">
                  Before transformers, language models processed text sequentially — one
                  word after another, left to right. This created a bottleneck: by the
                  time the model reached the end of a long sentence, it had already
                  &ldquo;forgotten&rdquo; much of the beginning.
                </p>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  The <strong className="text-accent-cyan">attention mechanism</strong>{" "}
                  solved this by allowing every token to directly &ldquo;look at&rdquo; every other
                  token in the input — regardless of distance. A word at position 500 can
                  attend to a word at position 1 just as easily as to its neighbor.
                </p>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  This is why the 2017 paper was titled{" "}
                  <em>&ldquo;Attention Is All You Need.&rdquo;</em> The attention mechanism
                  replaced recurrence entirely, enabling massive parallelization during
                  training and fundamentally better handling of long-range dependencies.
                </p>
              </div>
            }
            aside={
              <div className="space-y-3">
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={1}>
                    Vaswani et al., 2017. Google Brain. The original transformer had 65M
                    parameters. GPT-4 is estimated at 1.7 trillion.
                  </Footnote>{" "}
                  The computational cost of self-attention scales quadratically with
                  sequence length: O(n&sup2;). This is why context windows have practical
                  limits.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={2}>
                    Multi-head attention runs several attention computations in parallel,
                    each learning different relationship types (syntactic, semantic,
                    positional).
                  </Footnote>{" "}
                  Modern models use multi-head attention — GPT-4 likely uses 96+ attention
                  heads operating in parallel.
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  <Footnote id={3}>
                    Techniques like Flash Attention and Ring Attention reduce the practical
                    memory cost, but the fundamental O(n&sup2;) relationship remains.
                  </Footnote>{" "}
                  Researchers continue to work on linear attention variants, but the
                  quadratic mechanism still dominates frontier models.
                </p>
              </div>
            }
          />
        </div>

        <QuizCheck
          question="Why is self-attention important?"
          options={[
            { label: "It makes models faster" },
            {
              label:
                "It lets each word consider the context of every other word",
              correct: true,
            },
            { label: "It reduces model size" },
            { label: "It eliminates the need for training data" },
          ]}
          explanation="Self-attention allows the model to weigh the relevance of all tokens in the input when processing each token, enabling understanding of context and relationships between words regardless of their distance."
        />
      </section>

      {/* ── Section 2: Tokenization Deep Dive ──────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Tokenization Deep Dive"
          subtitle="The invisible layer between your text and the model"
          variant="attraction"
        />

        <div className="mt-8">
          <InstructionPiece
            instruction="Type any text below to see how a language model would tokenize it."
            subtext="Try English, code snippets, non-English text, or long compound words."
          />
        </div>

        <TokenizerDemo />

        <div className="mt-6">
          <DenseText>
            Tokenization is the process of converting raw text into the discrete units
            that a language model actually processes. Most modern LLMs use{" "}
            <strong>Byte-Pair Encoding (BPE)</strong> or a variant like SentencePiece.
            These algorithms don&apos;t split on word boundaries — they learn the most
            efficient subword units from the training data. Common words become single
            tokens. Rare words get split into subword pieces. The implications are
            significant and often overlooked:
            {"\n\n"}
            1. <strong>Non-English penalty:</strong> Tokenizers trained primarily on
            English data represent English efficiently (1 token per common word) but may
            require 3-5x more tokens for Japanese, Arabic, or Hindi text expressing the
            same meaning.
            {"\n\n"}
            2. <strong>Code tokenization:</strong> Programming languages tokenize
            differently than natural language. Indentation, brackets, and variable names
            all consume tokens. Python&apos;s significant whitespace can be expensive.
            {"\n\n"}
            3. <strong>Cost implications:</strong> API pricing is per-token. If your
            application serves non-English users, your costs may be 3-5x higher than
            equivalent English usage. This is rarely discussed in vendor pricing pages.
            {"\n\n"}
            4. <strong>Context window consumption:</strong> More tokens per concept means
            non-English content fills the context window faster, leaving less room for
            instructions, examples, and retrieval context.
          </DenseText>
        </div>

        <div className="mt-8">
          <EmpathyCard
            surface="Tokens are just words"
            depth="Tokens are subword units. 'unbelievable' becomes 'un' + 'believ' + 'able'. Non-English text often uses 3-5x more tokens for the same meaning. This has cost and quality implications that directly affect your bottom line and your users' experience."
          />
        </div>

        <QuizCheck
          question="Which of these would likely use the MOST tokens?"
          options={[
            { label: 'Hello, world!' },
            { label: '\u3053\u3093\u306B\u3061\u306F\u4E16\u754C', correct: true },
            { label: "The cat sat" },
            { label: "AI" },
          ]}
          explanation="Japanese text typically requires 3-5x more tokens than equivalent English text because tokenizers are primarily trained on English. This means higher costs and shorter effective context windows for non-English content."
        />
      </section>

      {/* ── Section 3: Context Windows ─────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Context Windows"
          subtitle="The model's working memory — and its limits"
          variant="info"
        />

        <div className="mt-8">
          <ContextWindowVisualizer />
        </div>

        <IntrusionToggle label="Technical Detail: Positional Encoding">
          <div className="space-y-3">
            <p className="text-sm text-foreground/70 leading-relaxed">
              Transformers have no inherent sense of order — the attention mechanism is
              permutation-invariant. <strong>Positional encoding</strong> solves this by
              injecting position information into the token embeddings.
            </p>
            <p className="text-sm text-foreground/70 leading-relaxed">
              The original transformer used sinusoidal functions at different
              frequencies. Modern models like LLaMA use{" "}
              <strong>Rotary Position Embeddings (RoPE)</strong>, which encode relative
              positions through rotation matrices. This is what allows context window
              extension techniques like YaRN and NTK-aware scaling — they modify the
              rotary frequencies to extrapolate to longer sequences.
            </p>
            <p className="text-sm text-foreground/70 leading-relaxed">
              However, extending context windows is not free. Models trained on 4K
              tokens and extended to 128K show measurable quality degradation,
              particularly in the middle of the context (&ldquo;lost in the middle&rdquo;
              problem). The attention weights become increasingly diffuse as context
              length grows.
            </p>
          </div>
        </IntrusionToggle>

        <div className="mt-6">
          <DenseText className="mt-4">
            Context windows define the maximum amount of text a model can consider at
            once. Think of it as the model&apos;s working memory. Everything — your system
            prompt, conversation history, retrieved documents, the user&apos;s question, and
            the model&apos;s response — must fit within this window.
            {"\n\n"}
            Practical implications for consultants:
            {"\n\n"}
            &bull; <strong>Bigger is not always better.</strong> A 128K context window
            does not mean you should stuff 128K tokens into every request. Quality
            degrades well before the limit.
            {"\n\n"}
            &bull; <strong>Architecture matters more than window size.</strong> How you
            structure information within the context (important details at the beginning
            and end, chunked retrieval, clear section headers) matters more than raw
            capacity.
            {"\n\n"}
            &bull; <strong>Cost scales linearly.</strong> Doubling your context usage
            roughly doubles your API costs. Many applications waste tokens on irrelevant
            context that actually hurts performance.
            {"\n\n"}
            &bull; <strong>Latency increases.</strong> Longer contexts mean slower
            time-to-first-token. For real-time applications, lean contexts are essential.
          </DenseText>
        </div>
      </section>

      {/* ── Section 4: The Training Pipeline ───────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="The Training Pipeline"
          subtitle="From raw text to a model that follows instructions"
          variant="attraction"
        />

        <div className="mt-8">
          <PipelineDiagram
            stages={[
              {
                title: "Pretraining",
                description:
                  "The model ingests a massive text corpus — trillions of tokens scraped from the internet, books, code repositories, and academic papers. Through next-token prediction, it learns language patterns, factual knowledge, reasoning heuristics, and even coding ability. This stage costs millions of dollars in compute and takes weeks on thousands of GPUs. The result is a 'base model' that can complete text but doesn't know how to be helpful.",
              },
              {
                title: "Instruction Tuning",
                description:
                  "Also called Supervised Fine-Tuning (SFT). The base model is trained on curated datasets of (instruction, response) pairs — tens of thousands of examples showing what 'good' responses look like. This teaches the model to follow instructions, answer questions directly, and adopt a conversational format. Cost: thousands of dollars. The model becomes usable but still has rough edges.",
              },
              {
                title: "RLHF",
                description:
                  "Reinforcement Learning from Human Feedback. Human raters compare pairs of model outputs and indicate which is better. A reward model is trained on these preferences, then used to fine-tune the main model via PPO or DPO. This stage shapes the model's 'personality' — making it more helpful, less harmful, and more honest. It's what makes ChatGPT feel different from a base model. Cost: significant human labor and compute.",
              },
              {
                title: "Deployment",
                description:
                  "The trained model is served via API or deployed on-premises. Inference costs are per-token, with input tokens typically cheaper than output tokens. Techniques like quantization (reducing numerical precision), speculative decoding, and KV-cache optimization reduce serving costs. The model is now frozen — it doesn't learn from user interactions unless explicitly fine-tuned further.",
              },
            ]}
          />
        </div>

        <div className="mt-8">
          <Memo
            to="AI Strategy Team"
            from="ML Engineering Lead"
            subject="Post-Mortem: Why Project Cygnus Failed"
            date="2024-09-15"
          >
            <div className="space-y-3 text-sm">
              <p>
                Team — I want to document what we learned from the Cygnus deployment so
                we don&apos;t repeat these mistakes.
              </p>
              <p>
                We deployed our fine-tuned base model (Cygnus-7B) directly to the
                customer support pipeline after instruction tuning. On benchmarks, it
                scored within 3% of GPT-4 on our domain-specific evals. We skipped RLHF
                because the benchmark numbers looked strong and we wanted to ship fast.
              </p>
              <p>
                Within 48 hours, we had three critical incidents:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted">
                <li>
                  The model would occasionally produce technically correct but wildly
                  inappropriate responses — accurate medical information volunteered when
                  the customer asked about billing.
                </li>
                <li>
                  It refused to say &ldquo;I don&apos;t know&rdquo; and would fabricate plausible-sounding
                  but incorrect policy details.
                </li>
                <li>
                  When customers expressed frustration, the model sometimes matched their
                  tone rather than de-escalating.
                </li>
              </ul>
              <p>
                <strong>The lesson:</strong> RLHF doesn&apos;t teach the model new facts. It
                teaches the model <em>judgment</em> — when to be cautious, how to handle
                ambiguity, when to refuse, how to maintain appropriate tone. Benchmark
                scores measure capability. RLHF shapes behavior. We were measuring the
                wrong thing.
              </p>
              <p className="text-accent-amber">
                Recommendation: No model ships without alignment tuning. Budget for it
                from day one.
              </p>
            </div>
          </Memo>
        </div>

        <div className="mt-8">
          <ReflectionSpace text="Consider: what changes between each stage isn't the model's knowledge, but its behavior." />
        </div>
      </section>

      {/* ── Section 5: Quick Assessment ────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Quick Assessment"
          subtitle="Check your understanding"
          variant="info"
        />

        <QuizCheck
          question="What's the primary purpose of RLHF?"
          options={[
            { label: "To teach the model new facts" },
            { label: "To make the model smaller" },
            {
              label: "To align the model's behavior with human preferences",
              correct: true,
            },
            { label: "To increase the context window" },
          ]}
          explanation="RLHF doesn't change what the model knows — it shapes how the model behaves, making outputs more helpful, harmless, and honest."
        />
      </section>

      {/* Decorative footer pattern */}
      <div className="py-8 opacity-30">
        <VoronoiPattern density="low" color="var(--accent-cyan)" className="h-16" />
      </div>
    </div>
  );
}
