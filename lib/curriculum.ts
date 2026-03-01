export interface Module {
  id: string;
  title: string;
  description: string;
  concepts: string[];
  estimatedMinutes: number;
}

export interface Domain {
  id: number;
  title: string;
  description: string;
  color: string;
  icon: string;
  modules: Module[];
}

export const domains: Domain[] = [
  {
    id: 1,
    title: "LLM Fundamentals & Behavior",
    description:
      "Understand how large language models work under the hood, compare the model landscape, and learn to anticipate failure modes.",
    color: "accent-cyan",
    icon: "\u{1F9E0}",
    modules: [
      {
        id: "1.1",
        title: "How Transformers Work (Conceptual)",
        description:
          "Build a conceptual understanding of transformer architecture without requiring deep math.",
        concepts: [
          "attention",
          "tokenization",
          "context windows",
          "pretraining vs instruction tuning vs RLHF",
        ],
        estimatedMinutes: 45,
      },
      {
        id: "1.2",
        title: "Model Landscape",
        description:
          "Survey the current frontier and open-source models to know what is available and when to use each.",
        concepts: [
          "frontier model comparison",
          "open vs closed",
          "multimodal",
          "evaluation",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "1.3",
        title: "Model Behavior & Parameters",
        description:
          "Learn the knobs that control model output and how to use them effectively.",
        concepts: [
          "temperature/top-p/top-k",
          "system prompts",
          "context window attention",
          "determinism",
        ],
        estimatedMinutes: 40,
      },
      {
        id: "1.4",
        title: "Failure Modes",
        description:
          "Recognize and anticipate the ways LLMs fail so you can design around them.",
        concepts: [
          "hallucination",
          "sycophancy",
          "context degradation",
          "prompt injection",
          "refusals",
        ],
        estimatedMinutes: 35,
      },
    ],
  },
  {
    id: 2,
    title: "Prompt Engineering & System Design",
    description:
      "Master the craft of writing effective prompts and treating them as maintainable software artifacts.",
    color: "accent-green",
    icon: "\u270D\uFE0F",
    modules: [
      {
        id: "2.1",
        title: "Core Techniques",
        description:
          "Learn the foundational prompt engineering techniques that work across all models.",
        concepts: [
          "zero/few/many-shot",
          "CoT",
          "role prompting",
          "structured output",
          "negative prompting",
        ],
        estimatedMinutes: 40,
      },
      {
        id: "2.2",
        title: "Advanced Techniques",
        description:
          "Go beyond basics with sophisticated prompting strategies for complex tasks.",
        concepts: [
          "meta-prompting",
          "chaining",
          "tree of thought",
          "constitutional",
        ],
        estimatedMinutes: 35,
      },
      {
        id: "2.3",
        title: "Prompts as Software",
        description:
          "Treat prompts as first-class software artifacts with versioning, testing, and iteration.",
        concepts: ["version control", "testing", "regression", "libraries"],
        estimatedMinutes: 30,
      },
      {
        id: "2.4",
        title: "Production Considerations",
        description:
          "Handle the realities of deploying prompts in production systems.",
        concepts: ["latency", "token cost", "security", "edge cases"],
        estimatedMinutes: 25,
      },
    ],
  },
  {
    id: 3,
    title: "RAG",
    description:
      "Build retrieval-augmented generation systems that ground LLM responses in your own data.",
    color: "accent-magenta",
    icon: "\uD83D\uDD0D",
    modules: [
      {
        id: "3.1",
        title: "Why RAG Exists",
        description:
          "Understand the problems RAG solves and when it is the right architecture choice.",
        concepts: [
          "knowledge cutoff",
          "hallucination reduction",
          "auditability",
        ],
        estimatedMinutes: 20,
      },
      {
        id: "3.2",
        title: "The Basic Pipeline",
        description:
          "Build a working RAG pipeline from ingestion through generation.",
        concepts: [
          "ingestion",
          "chunking",
          "embeddings",
          "vector DBs",
          "retrieve-then-generate",
        ],
        estimatedMinutes: 45,
      },
      {
        id: "3.3",
        title: "Advanced Retrieval",
        description:
          "Improve retrieval quality with techniques beyond basic similarity search.",
        concepts: [
          "hybrid search",
          "re-ranking",
          "query decomposition",
          "HyDE",
        ],
        estimatedMinutes: 35,
      },
      {
        id: "3.4",
        title: "Handling Complex Documents",
        description:
          "Deal with the messy reality of real-world document types and formats.",
        concepts: [
          "PDFs",
          "multimodal",
          "structured data",
          "metadata",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "3.5",
        title: "Evaluation",
        description:
          "Measure RAG system quality across both retrieval and generation stages.",
        concepts: [
          "retrieval vs generation eval",
          "metrics",
          "RAGAS",
        ],
        estimatedMinutes: 30,
      },
    ],
  },
  {
    id: 4,
    title: "Agents & Agentic Workflows",
    description:
      "Design and build AI agents that can reason, plan, use tools, and collaborate with other agents.",
    color: "accent-amber",
    icon: "\uD83E\uDD16",
    modules: [
      {
        id: "4.1",
        title: "What Agents Are",
        description:
          "Understand the agent paradigm and how it differs from simple prompt-response interactions.",
        concepts: ["agent loop", "ReAct", "tool use", "memory"],
        estimatedMinutes: 30,
      },
      {
        id: "4.2",
        title: "Agent Frameworks",
        description:
          "Survey the major agent frameworks and know when to use one vs building from scratch.",
        concepts: [
          "LangChain",
          "LlamaIndex",
          "CrewAI",
          "when to build from scratch",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "4.3",
        title: "Tool Design",
        description:
          "Design effective tools that agents can use reliably.",
        concepts: [
          "good tool definitions",
          "error handling",
          "MCP",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "4.4",
        title: "Multi-Agent Architecture",
        description:
          "Design systems where multiple agents collaborate to solve complex problems.",
        concepts: [
          "orchestrator-subagent",
          "parallel vs sequential",
          "specialist vs generalist",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "4.5",
        title: "Reliability & Production",
        description:
          "Make agents reliable enough for production use cases.",
        concepts: [
          "planning failures",
          "compounding errors",
          "observability",
        ],
        estimatedMinutes: 30,
      },
    ],
  },
  {
    id: 5,
    title: "Evaluation & Measurement",
    description:
      "Build rigorous evaluation systems that measure AI quality and tie it to business outcomes.",
    color: "accent-violet",
    icon: "\uD83D\uDCCA",
    modules: [
      {
        id: "5.1",
        title: "Why Evaluation is Hard",
        description:
          "Understand the fundamental challenges of evaluating generative AI systems.",
        concepts: [
          "ground truth",
          "distribution shift",
          "Goodhart's Law",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "5.2",
        title: "Evaluation Approaches",
        description:
          "Survey the spectrum of evaluation methods from human judgment to automated metrics.",
        concepts: [
          "human eval",
          "LLM-as-judge",
          "reference-based",
          "behavioral",
        ],
        estimatedMinutes: 35,
      },
      {
        id: "5.3",
        title: "Building Eval Datasets",
        description:
          "Create and maintain evaluation datasets that remain useful over time.",
        concepts: ["sampling", "adversarial", "maintenance"],
        estimatedMinutes: 30,
      },
      {
        id: "5.4",
        title: "Evaluation Infrastructure",
        description:
          "Integrate evaluation into your development and deployment pipelines.",
        concepts: ["CI eval", "regression testing", "A/B testing"],
        estimatedMinutes: 25,
      },
      {
        id: "5.5",
        title: "ROI Measurement",
        description:
          "Connect AI system quality to measurable business impact.",
        concepts: [
          "business outcomes",
          "before/after",
          "proxy metrics",
        ],
        estimatedMinutes: 25,
      },
    ],
  },
  {
    id: 6,
    title: "Fine-tuning & Model Adaptation",
    description:
      "Know when and how to fine-tune models, and manage the operational reality of custom models.",
    color: "#ff6666",
    icon: "\uD83D\uDD27",
    modules: [
      {
        id: "6.1",
        title: "The Decision Tree",
        description:
          "Decide when fine-tuning is the right approach versus prompting or RAG.",
        concepts: ["when to fine-tune vs prompt vs RAG"],
        estimatedMinutes: 25,
      },
      {
        id: "6.2",
        title: "Fine-tuning Methods",
        description:
          "Understand the spectrum of fine-tuning approaches and their trade-offs.",
        concepts: [
          "full",
          "LoRA",
          "QLoRA",
          "prefix tuning",
          "RLHF",
        ],
        estimatedMinutes: 35,
      },
      {
        id: "6.3",
        title: "Training Data",
        description:
          "Prepare high-quality training data that produces reliable fine-tuned models.",
        concepts: [
          "quality",
          "volume",
          "format",
          "contamination",
          "synthetic",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "6.4",
        title: "Evaluation of Fine-tuned Models",
        description:
          "Evaluate fine-tuned models for improvement without regression.",
        concepts: ["comparison", "forgetting", "overfitting"],
        estimatedMinutes: 25,
      },
      {
        id: "6.5",
        title: "Operational Reality",
        description:
          "Manage the ongoing lifecycle of fine-tuned models in production.",
        concepts: [
          "versioning",
          "retraining",
          "cost",
          "when to abandon",
        ],
        estimatedMinutes: 20,
      },
    ],
  },
  {
    id: 7,
    title: "Data Infrastructure & Readiness",
    description:
      "Assess and build the data foundations that AI systems require to succeed.",
    color: "#66ccff",
    icon: "\uD83D\uDDC4\uFE0F",
    modules: [
      {
        id: "7.1",
        title: "Data Readiness Assessment",
        description:
          "Evaluate whether an organization's data is ready for AI use cases.",
        concepts: [
          "questions to ask",
          "data types",
          "coverage gaps",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "7.2",
        title: "Data Quality",
        description:
          "Understand data quality dimensions and how they manifest as AI failures.",
        concepts: [
          "dimensions",
          "manifestation in AI failures",
          "profiling",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "7.3",
        title: "Data Governance",
        description:
          "Navigate the governance requirements for AI training and inference data.",
        concepts: ["PII", "residency", "third-party policies"],
        estimatedMinutes: 25,
      },
      {
        id: "7.4",
        title: "Data Pipeline Design",
        description:
          "Design data pipelines that feed AI systems reliably.",
        concepts: [
          "ETL vs ELT",
          "real-time vs batch",
          "versioning",
          "drift",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "7.5",
        title: "Enterprise Data Landscape",
        description:
          "Navigate common enterprise data systems and architectures.",
        concepts: ["CRM", "ERP", "data mesh vs lake"],
        estimatedMinutes: 20,
      },
    ],
  },
  {
    id: 8,
    title: "Integration, Deployment & Governance",
    description:
      "Ship AI systems to production with proper architecture, security, observability, and compliance.",
    color: "#cc88ff",
    icon: "\uD83C\uDFD7\uFE0F",
    modules: [
      {
        id: "8.1",
        title: "Integration Architecture",
        description:
          "Design the integration layer between AI models and existing systems.",
        concepts: [
          "API gateway",
          "latency",
          "streaming",
          "semantic caching",
          "fallbacks",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "8.2",
        title: "Deployment Patterns",
        description:
          "Choose and implement the right deployment strategy for AI workloads.",
        concepts: [
          "cloud vs self-hosted",
          "edge",
          "blue/green",
          "rollback",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "8.3",
        title: "Observability",
        description:
          "Monitor AI systems in production to catch issues before users do.",
        concepts: ["logging", "tracing", "monitoring", "alerting"],
        estimatedMinutes: 25,
      },
      {
        id: "8.4",
        title: "Security",
        description:
          "Defend AI systems against adversarial attacks and data leakage.",
        concepts: [
          "prompt injection defense",
          "data leakage",
          "model inversion",
        ],
        estimatedMinutes: 30,
      },
      {
        id: "8.5",
        title: "AI Governance Frameworks",
        description:
          "Establish organizational processes for responsible AI deployment.",
        concepts: [
          "approval processes",
          "audits",
          "incident response",
        ],
        estimatedMinutes: 25,
      },
      {
        id: "8.6",
        title: "Compliance Landscape",
        description:
          "Navigate the evolving regulatory environment for AI systems.",
        concepts: [
          "EU AI Act",
          "GDPR",
          "HIPAA",
          "financial regulation",
        ],
        estimatedMinutes: 25,
      },
    ],
  },
];

export const suggestedSequence = [1, 2, 3, 5, 4, 7, 8, 6];

export function getDomain(id: number): Domain | undefined {
  return domains.find((d) => d.id === id);
}

export function getModule(
  domainId: number,
  moduleId: string
): Module | undefined {
  const domain = getDomain(domainId);
  if (!domain) return undefined;
  return domain.modules.find((m) => m.id === moduleId);
}
