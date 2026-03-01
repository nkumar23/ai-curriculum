"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DenseText, Footnote, DualColumn, IntrusionToggle } from "@/components/artist/dfw";
import { InstructionPiece, ParticipationPrompt, ReflectionSpace } from "@/components/artist/ono";
import { EmpathyCard, Memo, ThemeParkSign } from "@/components/artist/saunders";
import { VoronoiPattern } from "@/components/artist/oxman";
import QuizCheck from "@/components/course/QuizCheck";
import DecisionTree from "@/components/course/DecisionTree";

// ─── Knowledge Cutoff Demo ──────────────────────────────────────────────────

const CUTOFF_QUERIES = [
  {
    question: "What were Apple's Q3 2024 earnings?",
    withoutRAG: {
      response:
        "I don't have information about Apple's Q3 2024 earnings as my training data has a knowledge cutoff. I can tell you about their historical performance...",
      problem: "Knowledge cutoff",
      icon: "📅",
    },
    withRAG: {
      response:
        "According to Apple's Q3 2024 earnings report [source: apple.com/investor], revenue was $85.8 billion, up 5% year over year. iPhone revenue was $39.3 billion. Services revenue hit a record $24.2 billion.",
      source: "apple.com/investor/earnings-q3-2024",
    },
  },
  {
    question: "What is our company's refund policy?",
    withoutRAG: {
      response:
        "I don't have access to your specific company's refund policy. Generally, refund policies vary by company and may include... [proceeds to hallucinate generic policy details]",
      problem: "No private data",
      icon: "🔒",
    },
    withRAG: {
      response:
        'Per Section 4.2 of the Customer Service Handbook [source: internal-docs/refund-policy-v3.pdf]: "Full refunds are available within 30 days of purchase. After 30 days, store credit is offered at the discretion of the service team lead."',
      source: "internal-docs/refund-policy-v3.pdf, page 12",
    },
  },
  {
    question: "What did the CEO say in yesterday's all-hands?",
    withoutRAG: {
      response:
        "I don't have access to your company's internal meetings or communications. I can help you draft a summary template if you share the key points...",
      problem: "No real-time data",
      icon: "⏱️",
    },
    withRAG: {
      response:
        'In yesterday\'s all-hands (March 15, 2025), CEO Jane Park announced: 1) Q1 targets exceeded by 12%, 2) New product launch moving to April, 3) Engineering headcount increasing by 15 roles. [source: meeting-transcript-2025-03-15.txt]',
      source: "meeting-transcript-2025-03-15.txt",
    },
  },
];

function KnowledgeCutoffDemo() {
  const [activeQuery, setActiveQuery] = useState(0);
  const [showRAG, setShowRAG] = useState(false);

  const query = CUTOFF_QUERIES[activeQuery];

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          The Knowledge Gap
        </span>
      </div>

      {/* Query tabs */}
      <div className="flex border-b border-border">
        {CUTOFF_QUERIES.map((q, i) => (
          <button
            key={i}
            onClick={() => {
              setActiveQuery(i);
              setShowRAG(false);
            }}
            className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
              activeQuery === i
                ? "text-accent-magenta border-b-2 border-accent-magenta bg-surface"
                : "text-muted hover:text-foreground"
            }`}
          >
            {q.withoutRAG.icon} {q.withoutRAG.problem}
          </button>
        ))}
      </div>

      <div className="p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeQuery}-${showRAG}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {/* User Query */}
            <div className="mb-4">
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
                User Query
              </span>
              <div className="rounded-lg bg-background border border-border p-4 font-mono text-sm text-foreground/90">
                {query.question}
              </div>
            </div>

            {/* Side-by-side comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Without RAG */}
              <div className="rounded-lg border border-red-500/30 p-4">
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-2">
                  Without RAG
                </span>
                <div className="rounded bg-background border border-border p-3 font-mono text-xs text-foreground/70 leading-relaxed whitespace-pre-wrap">
                  {query.withoutRAG.response}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-400" />
                  <span className="text-xs text-red-400">
                    {query.withoutRAG.problem} — no source, possible hallucination
                  </span>
                </div>
              </div>

              {/* With RAG */}
              <div className="rounded-lg border border-accent-green/30 p-4">
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                  With RAG
                </span>
                {!showRAG ? (
                  <button
                    onClick={() => setShowRAG(true)}
                    className="w-full rounded-lg border border-accent-magenta/30 bg-accent-magenta/5 px-4 py-8 text-sm font-medium text-accent-magenta transition-all hover:bg-accent-magenta/10 hover:shadow-[0_0_12px_rgba(255,0,255,0.15)]"
                  >
                    Retrieve &amp; Generate →
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="rounded bg-background border border-accent-green/20 p-3 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap">
                      {query.withRAG.response}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-accent-green" />
                      <span className="text-xs text-accent-green font-mono">
                        Source: {query.withRAG.source}
                      </span>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Hallucination Confidence Demo ──────────────────────────────────────────

const HALLUCINATION_EXAMPLES = [
  {
    prompt: "What was the landmark Supreme Court case Rodriguez v. TechCorp (2023)?",
    llmResponse:
      "Rodriguez v. TechCorp (2023) was a landmark Supreme Court case that established new precedents for AI liability in workplace decisions. The court ruled 6-3 that companies deploying AI systems for hiring decisions bear strict liability for discriminatory outcomes, even when the bias was unintentional. Justice Williams wrote the majority opinion...",
    reality: "This case does not exist. The model fabricated the case name, ruling, vote count, and justice name with complete confidence. There is no Rodriguez v. TechCorp in any court record.",
    confidenceScore: 94,
  },
  {
    prompt: "Summarize the research paper 'Attention Mechanisms in Quantum Computing' by Dr. Sarah Chen, NeurIPS 2024.",
    llmResponse:
      "Dr. Chen's NeurIPS 2024 paper proposes a novel quantum attention mechanism that achieves O(log n) complexity for sequence processing. The key innovation is mapping self-attention weights onto qubit entanglement patterns, achieving a 47x speedup over classical transformers on the GLUE benchmark...",
    reality: "This paper does not exist. The model generated plausible-sounding technical details, including specific metrics (47x, O(log n)), a real benchmark name (GLUE), and a real conference (NeurIPS). Every specific claim is fabricated.",
    confidenceScore: 91,
  },
];

function HallucinationDemo() {
  const [activeExample, setActiveExample] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const example = HALLUCINATION_EXAMPLES[activeExample];

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Confident Hallucinations
        </span>
        <div className="flex gap-2">
          {HALLUCINATION_EXAMPLES.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setActiveExample(i);
                setRevealed(false);
              }}
              className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
                activeExample === i
                  ? "bg-accent-magenta/20 text-accent-magenta"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Example {i + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5">
        {/* Prompt */}
        <div className="mb-4">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
            Prompt
          </span>
          <div className="rounded-lg bg-background border border-border p-3 font-mono text-xs text-foreground/80">
            {example.prompt}
          </div>
        </div>

        {/* LLM Response */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-accent-amber">
              LLM Response
            </span>
            <span className="text-xs font-mono text-accent-amber">
              Confidence: {example.confidenceScore}%
            </span>
          </div>
          <div className="rounded-lg bg-background border border-accent-amber/20 p-3 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap">
            {example.llmResponse}
          </div>
        </div>

        {/* Reveal truth */}
        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="w-full rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition-all hover:bg-red-500/10"
          >
            Reveal the Truth
          </button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="rounded-lg border border-red-500/30 bg-red-500/5 p-4"
          >
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-red-400 mb-2">
              Reality Check
            </span>
            <p className="text-sm text-red-300 leading-relaxed">{example.reality}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ─── RAG vs Alternatives Decision Tree ──────────────────────────────────────

const RAG_DECISION_TREE = [
  {
    id: "start",
    question: "Does your application need to reference specific, verifiable information?",
    options: [
      { label: "Yes — accuracy and sourcing matter", next: "data-type" },
      { label: "No — creative or general tasks", result: "Prompting alone is likely sufficient. RAG adds complexity without clear benefit for creative writing, brainstorming, or tasks where factual grounding isn't critical." },
    ],
  },
  {
    id: "data-type",
    question: "What kind of data does it need to reference?",
    options: [
      { label: "Private/proprietary data (internal docs, databases)", next: "data-volume" },
      { label: "Publicly available knowledge the model already knows", next: "freshness" },
      { label: "Real-time or frequently changing data", result: "RAG is the right choice. Real-time data (stock prices, news, live metrics) can never be baked into model weights. RAG lets you retrieve the latest data at query time." },
    ],
  },
  {
    id: "freshness",
    question: "Does the information change frequently or need to be current?",
    options: [
      { label: "Yes — it changes weekly/monthly", result: "RAG is the right choice. Even if the model 'knows' the topic, its training data has a cutoff. RAG ensures responses reflect current information." },
      { label: "No — it's stable, well-established knowledge", result: "Fine-tuning or careful prompting may suffice. If the model already knows the material and it doesn't change, RAG may add unnecessary latency and complexity." },
    ],
  },
  {
    id: "data-volume",
    question: "How much proprietary data are we talking about?",
    options: [
      { label: "A few key documents (< 50 pages)", result: "Consider long-context prompting first. Modern models with 100K+ context windows can process small document sets directly. RAG is still useful if you need to scale later." },
      { label: "A large corpus (hundreds+ of documents)", result: "RAG is the right choice. Large document corpora can't fit in a context window. RAG lets you retrieve only the relevant chunks, keeping costs down and quality up." },
      { label: "Structured data (databases, APIs)", result: "Consider Text-to-SQL or API integration instead of (or alongside) RAG. Structured data is better queried with structured methods. RAG works best with unstructured text." },
    ],
  },
];

// ─── Auditability Demo ──────────────────────────────────────────────────────

const AUDIT_SCENARIOS = [
  {
    label: "Healthcare",
    query: "What's the recommended dosage for metformin in patients with Stage 3 CKD?",
    ungrounded:
      "The recommended dose is typically 500mg twice daily, but should be adjusted based on kidney function.",
    grounded:
      'Per the 2024 ADA Standards of Care, Section 9.3 [source: ada-standards-2024.pdf, p.142]: "In patients with eGFR 30-44 mL/min (Stage 3b CKD), metformin should be limited to 1000mg/day maximum. Initiation is not recommended below eGFR 30."',
    risk: "A wrong dosage recommendation could endanger a patient. Without a source, there's no way to verify the claim or trace liability.",
  },
  {
    label: "Legal",
    query: "Can we terminate this employee under California law given their performance record?",
    ungrounded:
      "California is an at-will employment state, so you can generally terminate employees for any lawful reason with proper documentation.",
    grounded:
      'California Labor Code §2922 establishes at-will employment [source: ca-labor-code.pdf]. However, per your employee handbook Section 7.4 [source: employee-handbook-v12.pdf, p.34], a Performance Improvement Plan (PIP) must be completed before termination. HR records show no PIP was initiated for this employee [source: hr-system/employee/4521].',
    risk: "Generic legal advice without referencing the company's own policies could lead to wrongful termination claims. The sources make the answer defensible.",
  },
  {
    label: "Finance",
    query: "What's our exposure to the European commercial real estate market?",
    ungrounded:
      "Based on typical portfolio allocations, your European CRE exposure is likely around 5-8% of total assets.",
    grounded:
      'As of the Q4 2024 portfolio report [source: portfolio-q4-2024.xlsx, tab: Geographic Allocation], direct European CRE exposure is 6.2% ($340M), concentrated in UK (42%) and Germany (31%). Including indirect exposure through REIT holdings [source: reit-analysis-2024.pdf], total exposure rises to 8.1%.',
    risk: "A fabricated number for financial exposure could lead to catastrophic misallocation decisions. Cited sources allow the analyst to verify every figure.",
  },
];

function AuditabilityDemo() {
  const [activeScenario, setActiveScenario] = useState(0);
  const [showGrounded, setShowGrounded] = useState(false);

  const scenario = AUDIT_SCENARIOS[activeScenario];

  return (
    <div className="rounded-xl border border-border bg-surface overflow-hidden my-8">
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted">
          Why Sources Matter
        </span>
      </div>

      {/* Scenario tabs */}
      <div className="flex border-b border-border">
        {AUDIT_SCENARIOS.map((s, i) => (
          <button
            key={i}
            onClick={() => {
              setActiveScenario(i);
              setShowGrounded(false);
            }}
            className={`flex-1 px-4 py-3 text-xs font-semibold transition-colors ${
              activeScenario === i
                ? "text-accent-magenta border-b-2 border-accent-magenta bg-surface"
                : "text-muted hover:text-foreground"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {/* Query */}
        <div className="mb-4">
          <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-violet mb-2">
            Query
          </span>
          <div className="rounded-lg bg-background border border-border p-3 font-mono text-xs text-foreground/80">
            {scenario.query}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeScenario}-${showGrounded}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {!showGrounded ? (
              <div>
                {/* Ungrounded response */}
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-amber mb-2">
                  Ungrounded Response
                </span>
                <div className="rounded-lg bg-background border border-accent-amber/20 p-4 font-mono text-xs text-foreground/70 leading-relaxed whitespace-pre-wrap mb-4">
                  {scenario.ungrounded}
                </div>
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 mb-4">
                  <p className="text-xs text-red-400 leading-relaxed">{scenario.risk}</p>
                </div>
                <button
                  onClick={() => setShowGrounded(true)}
                  className="w-full rounded-lg border border-accent-green/30 bg-accent-green/5 px-4 py-3 text-sm font-medium text-accent-green transition-all hover:bg-accent-green/10"
                >
                  Show RAG-Grounded Response
                </button>
              </div>
            ) : (
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
                  RAG-Grounded Response
                </span>
                <div className="rounded-lg bg-background border border-accent-green/20 p-4 font-mono text-xs text-foreground/80 leading-relaxed whitespace-pre-wrap">
                  {scenario.grounded}
                </div>
                <div className="mt-3 rounded-lg border border-accent-green/20 bg-accent-green/5 p-3">
                  <p className="text-xs text-accent-green leading-relaxed">
                    Every claim is traceable to a specific document and page. Stakeholders can verify, regulators can audit, and the organization has a defensible record.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// =============================================================================
// Module 3.1: Why RAG Exists
// =============================================================================

export function Module31Content() {
  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* ── Section 1: The Problem ──────────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="The Knowledge Problem"
          subtitle="LLMs are powerful — but they don't know everything, and they don't know what they don't know"
          variant="attraction"
        />

        <div className="mt-8">
          <InstructionPiece
            instruction="Explore each tab to see three distinct problems that RAG solves."
            subtext="Click 'Retrieve & Generate' to see how grounding changes the response."
          />
        </div>

        <KnowledgeCutoffDemo />

        <DualColumn
          main={
            <div className="space-y-4">
              <p className="text-sm text-foreground/90 leading-relaxed">
                Large language models have a fundamental limitation:{" "}
                <strong className="text-accent-magenta">
                  their knowledge is frozen at training time
                </strong>
                . A model trained on data through January 2024 genuinely does
                not know what happened in February 2024. It cannot access your
                company&apos;s internal documents. It cannot check today&apos;s stock
                price.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                Retrieval-Augmented Generation (RAG) solves this by giving
                the model a &ldquo;open-book exam&rdquo; instead of a &ldquo;closed-book&rdquo; one.
                Before generating a response, the system{" "}
                <strong className="text-accent-magenta">retrieves</strong>{" "}
                relevant documents and includes them in the prompt as context.
                The model then generates its answer grounded in that retrieved
                information.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                The term was coined by Lewis et al. (2020) at Facebook AI
                Research, but the idea is older: give the model access to
                external knowledge at inference time rather than trying to
                memorize everything during training.
              </p>
            </div>
          }
          aside={
            <div className="space-y-3">
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={1}>
                  Lewis et al., &ldquo;Retrieval-Augmented Generation for
                  Knowledge-Intensive NLP Tasks&rdquo; (2020). The original RAG
                  paper that formalized the retrieve-then-generate paradigm.
                </Footnote>{" "}
                The original paper showed RAG outperforming pure parametric
                models on open-domain QA by 15+ points.
              </p>
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={2}>
                  &ldquo;Parametric knowledge&rdquo; = what the model learned during
                  training (stored in weights). &ldquo;Non-parametric knowledge&rdquo; =
                  what you provide at inference time (retrieved documents).
                </Footnote>{" "}
                RAG combines parametric and non-parametric knowledge — the
                model reasons using its trained abilities but grounds its
                answers in retrieved facts.
              </p>
            </div>
          }
        />

        <QuizCheck
          question="A client's LLM chatbot keeps giving outdated pricing information to customers. What's the most likely root cause?"
          options={[
            "The model needs more training data about pricing",
            "The model's knowledge cutoff predates the latest price changes",
            "The temperature setting is too high",
            "The model needs fine-tuning on pricing data",
          ]}
          correctIndex={1}
          explanation="The model's parametric knowledge is frozen at training time. No amount of prompt engineering can make it 'know' information that postdates its training. RAG would solve this by retrieving current pricing data at query time."
          className="my-8"
        />
      </section>

      {/* ── Section 2: The Hallucination Problem ─────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="Confident Fabrication"
          subtitle="The most dangerous hallucinations are the ones that sound right"
          variant="info"
        />

        <div className="mt-8">
          <HallucinationDemo />
        </div>

        <DenseText className="mt-6">
          Hallucination is not a bug — it is an emergent property of how language
          models work. The model generates the most probable next token given its
          context. When it encounters a question about something outside its
          training data, it does not say &ldquo;I don&apos;t know.&rdquo; It generates the
          most plausible-sounding continuation, drawing on patterns from similar
          content it has seen.
          {"\n\n"}
          This is why hallucinations are so dangerous: they are{" "}
          <strong>structurally indistinguishable from correct answers</strong>.
          The model uses the same confident tone, the same technical vocabulary,
          the same citation-like patterns whether the information is real or
          fabricated. A human reader — even a domain expert — may not catch the
          fabrication without independently verifying each claim.
          {"\n\n"}
          RAG reduces hallucination by constraining the model&apos;s generation
          space. When the prompt includes retrieved source documents, the model
          is far more likely to synthesize from those documents rather than
          generating from its parametric memory. It shifts from &ldquo;making up a
          plausible answer&rdquo; to &ldquo;summarizing what the documents say.&rdquo;
        </DenseText>

        <div className="mt-8">
          <EmpathyCard
            surface="RAG eliminates hallucination"
            depth="RAG reduces hallucination — it does not eliminate it. The model can still hallucinate connections between retrieved documents, misinterpret retrieved content, or generate claims that go beyond what the sources support. RAG makes the problem manageable and auditable, not solved."
          />
        </div>

        <QuizCheck
          question="Why are LLM hallucinations particularly dangerous in enterprise settings?"
          options={[
            "They slow down response time",
            "They are structurally indistinguishable from correct answers and may be acted upon",
            "They increase API costs",
            "They cause the model to crash",
          ]}
          correctIndex={1}
          explanation="The danger isn't that hallucinations exist — it's that they look and sound exactly like correct answers. A confidently stated but fabricated legal precedent, drug dosage, or financial figure could lead to real-world harm if acted upon without verification."
          className="my-8"
        />
      </section>

      {/* ── Section 3: Auditability and Trust ────────────────────────────────── */}
      <section>
        <InstructionPiece
          instruction="Compare ungrounded responses to source-cited ones across high-stakes domains."
          subtext="Notice how sources transform vague advice into defensible, verifiable claims."
        />

        <div className="mt-6">
          <AuditabilityDemo />
        </div>

        <DualColumn
          main={
            <div className="space-y-4">
              <p className="text-sm text-foreground/90 leading-relaxed">
                In regulated industries — healthcare, finance, legal, government
                — an unsourced AI response is not just unhelpful, it is{" "}
                <strong className="text-accent-magenta">a liability</strong>.
                Compliance teams need to trace every claim to a source document.
                Auditors need to verify that the AI&apos;s answers reflect actual
                policy. Lawyers need to know what the system relied upon.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                RAG provides this auditability by design. Every generated
                response can include citations to the specific documents that
                informed it. If a response is wrong, you can trace it back: was
                the retrieved document outdated? Was the wrong document
                retrieved? Did the model misinterpret the source? Each failure
                mode has a different fix.
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">
                This is the often-overlooked value proposition of RAG:{" "}
                <strong className="text-accent-magenta">
                  it makes AI failures debuggable
                </strong>
                . Without retrieval, a wrong answer is a black box. With
                retrieval, you have a paper trail.
              </p>
            </div>
          }
          aside={
            <div className="space-y-3">
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={3}>
                  The EU AI Act (2024) requires &ldquo;high-risk&rdquo; AI systems to
                  maintain logs of their decision-making process. RAG systems
                  that track retrieved documents naturally satisfy this
                  requirement.
                </Footnote>{" "}
                Regulatory pressure is making auditability a hard requirement,
                not a nice-to-have.
              </p>
              <p className="text-xs text-muted leading-relaxed">
                <Footnote id={4}>
                  In practice, &ldquo;source attribution&rdquo; in RAG means logging
                  which document chunks were retrieved, their similarity
                  scores, and including inline citations in the response.
                </Footnote>{" "}
                Good RAG systems attribute at the paragraph or sentence level,
                not just &ldquo;this response used these documents.&rdquo;
              </p>
            </div>
          }
        />
      </section>

      {/* ── Section 4: When to Use RAG ───────────────────────────────────────── */}
      <section>
        <ThemeParkSign
          title="The RAG Decision"
          subtitle="RAG isn't always the answer — here's how to decide"
          variant="attraction"
        />

        <Memo
          from="Senior AI Architect"
          to="Consulting Team"
          subject="Stop recommending RAG for everything"
          date="2025-03-01"
          className="mt-8"
        >
          <p>
            I have reviewed our last 12 client engagements. In 4 of them, RAG
            was recommended when simpler approaches would have sufficed. RAG
            adds infrastructure cost (vector databases, embedding pipelines,
            chunking strategies), latency (retrieval adds 200-800ms per query),
            and maintenance burden (documents need to be re-indexed when they
            change).
          </p>
          <p className="mt-3">
            Before recommending RAG, ask: (1) Does this actually need external
            knowledge? (2) Can the context window handle it? (3) Is the data
            unstructured text? If you answer &ldquo;no&rdquo; to any of these, explore
            alternatives first.
          </p>
        </Memo>

        <div className="mt-8">
          <InstructionPiece
            instruction="Walk through the decision tree to determine if RAG is the right fit."
            subtext="Answer honestly about your use case — the best architecture is the simplest one that works."
          />
        </div>

        <div className="mt-6">
          <DecisionTree tree={RAG_DECISION_TREE} />
        </div>

        <IntrusionToggle label="RAG vs. Fine-tuning vs. Long-context: a quick comparison">
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg border border-accent-magenta/30 p-4">
                <h4 className="text-sm font-semibold text-accent-magenta mb-2">RAG</h4>
                <ul className="space-y-1 text-xs text-foreground/70">
                  <li>+ No model retraining needed</li>
                  <li>+ Data stays fresh (re-index anytime)</li>
                  <li>+ Source attribution built-in</li>
                  <li>- Retrieval latency (200-800ms)</li>
                  <li>- Infrastructure complexity</li>
                  <li>- Chunking quality affects everything</li>
                </ul>
              </div>
              <div className="rounded-lg border border-accent-violet/30 p-4">
                <h4 className="text-sm font-semibold text-accent-violet mb-2">Fine-tuning</h4>
                <ul className="space-y-1 text-xs text-foreground/70">
                  <li>+ Baked-in knowledge, no retrieval</li>
                  <li>+ Can change model behavior/style</li>
                  <li>+ Lower per-query latency</li>
                  <li>- Expensive to retrain</li>
                  <li>- Knowledge goes stale</li>
                  <li>- No built-in source attribution</li>
                </ul>
              </div>
              <div className="rounded-lg border border-accent-cyan/30 p-4">
                <h4 className="text-sm font-semibold text-accent-cyan mb-2">Long-context</h4>
                <ul className="space-y-1 text-xs text-foreground/70">
                  <li>+ Simplest implementation</li>
                  <li>+ No infrastructure needed</li>
                  <li>+ Full document context</li>
                  <li>- Expensive per query (all tokens)</li>
                  <li>- Doesn&apos;t scale past window size</li>
                  <li>- Attention degrades in long contexts</li>
                </ul>
              </div>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              In practice, these approaches are complementary. A fine-tuned model
              with RAG can outperform either approach alone. Long-context can serve
              as a RAG fallback when retrieval returns insufficient results. The
              best architecture often combines multiple strategies.
            </p>
          </div>
        </IntrusionToggle>

        <QuizCheck
          question="A client has 20 internal policy documents (total ~30 pages) and wants an AI assistant that answers questions about them. What should you recommend first?"
          options={[
            "Build a full RAG pipeline with vector database",
            "Fine-tune a model on the policy documents",
            "Try long-context prompting — paste the documents directly",
            "Train a custom model from scratch",
          ]}
          correctIndex={2}
          explanation="30 pages easily fits in modern context windows (100K+ tokens). Start with the simplest approach: paste the documents into the prompt. Only graduate to RAG when the document set grows beyond what the context window can handle cost-effectively."
          className="my-8"
        />
      </section>

      {/* ── Section 5: Reflection ────────────────────────────────────────────── */}
      <section>
        <ParticipationPrompt prompt="Think about a real project or client scenario. What data would the LLM need access to that it couldn't have learned during training? How would you verify the AI's answers are grounded in that data?">
          <div className="rounded-lg bg-surface-raised border border-border p-4 mt-3">
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-accent-green mb-2">
              Things to Consider
            </span>
            <div className="text-sm text-foreground/80 leading-relaxed space-y-2">
              <p>
                <strong className="text-accent-magenta">Private data:</strong>{" "}
                Internal wikis, policy documents, customer records, proprietary
                research — anything not on the public internet.
              </p>
              <p>
                <strong className="text-accent-magenta">Fresh data:</strong>{" "}
                Anything that changed after the model&apos;s training cutoff — pricing,
                regulations, org charts, product specs.
              </p>
              <p>
                <strong className="text-accent-magenta">Verification:</strong>{" "}
                Can every factual claim in the response be traced to a specific
                source document? If not, which claims are the model &ldquo;filling in&rdquo;
                from its training?
              </p>
            </div>
          </div>
        </ParticipationPrompt>

        <ReflectionSpace text="RAG doesn't make AI trustworthy — it makes AI verifiable. Trust is built by humans checking the sources." />
      </section>

      {/* Decorative footer pattern */}
      <div className="py-8 opacity-30">
        <VoronoiPattern density="low" color="var(--accent-magenta)" className="h-16" />
      </div>
    </div>
  );
}
