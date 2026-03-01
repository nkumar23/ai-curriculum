# AI Transformation Consulting — Self-Directed Curriculum

## Purpose & Context

This curriculum is designed to build fluency across the technical and conceptual domains required to win and deliver AI business transformation engagements with Fortune 500 companies. The focus is business transformation — not solving specific technical problems, but helping large organizations build AI capability systematically.

The curriculum is organized into eight domains, each with learning objectives, concept areas, hands-on exercises, and assessment criteria. Mastery is defined as the ability to (a) explain concepts credibly to a non-technical executive, (b) diagnose problems in real systems, and (c) make defensible architectural and strategic recommendations.

---

## How to Use This Curriculum

Each module should be worked through in sequence within a domain, but domains can be pursued in parallel. For each concept area, the goal is not just comprehension but the ability to apply and critique. Push past surface familiarity into genuine judgment.

Suggested interaction modes for each module:
- **Explain it back** — Have Claude ask you to explain a concept as if to a skeptical executive
- **Case diagnosis** — Work through a realistic scenario where something is failing and diagnose why
- **Decision tree drilling** — Practice making and defending tradeoff decisions
- **Build a thing** — Implement a minimal version of a concept to develop real intuition
- **Red team** — Have Claude argue against your recommendations to stress-test your thinking

---

## Domain 1: LLM Fundamentals & Behavior

### Learning Objectives
- Explain how large language models work at a conceptual level without resorting to magic
- Describe the capability and limitation profiles of major frontier models
- Identify and design around common failure modes

### Concept Areas

**1.1 How Transformers Work (Conceptual)**
- Attention mechanisms and why they matter
- Tokenization — what it is, why it creates edge cases, implications for non-English text and code
- Context windows — what they are, how they degrade, practical implications
- The difference between pretraining, instruction tuning, and RLHF

**1.2 Model Landscape**
- Frontier model comparison: GPT-4o, Claude 3.5/3.7, Gemini, Llama 3, Mistral
- Open vs. closed models — tradeoffs for enterprise deployment
- Multimodal capabilities and when they matter
- How to evaluate a model for a specific use case

**1.3 Model Behavior & Parameters**
- Temperature, top-p, top-k — what they control and when to adjust
- System prompts vs. user prompts vs. assistant turns
- How context window position affects model attention and reliability
- Determinism and reproducibility in production settings

**1.4 Failure Modes**
- Hallucination — taxonomy of types, root causes, design mitigations
- Sycophancy — what it is, why it happens, how to detect and reduce
- Context window degradation — the "lost in the middle" problem
- Prompt injection — what it is and why it's a security concern
- Refusals and over-safety — how to anticipate and work around legitimately

### Exercises
- Compare outputs across three frontier models for the same complex prompt; document behavioral differences
- Design a system where hallucination in a specific domain is structurally caught before it reaches a user
- Construct a prompt injection attack on a simple system you build, then patch it

### Assessment
You should be able to: recommend a model for a given enterprise use case with justification, explain to a CISO why prompt injection is a real threat, and describe three architectural approaches to reducing hallucination risk.

---

## Domain 2: Prompt Engineering & System Design

### Learning Objectives
- Engineer prompts that produce reliable, consistent behavior in production
- Treat prompts as software artifacts with proper versioning and testing
- Design prompt systems that non-technical employees can use consistently

### Concept Areas

**2.1 Core Techniques**
- Zero-shot, few-shot, and many-shot prompting
- Chain-of-thought and its variants (zero-shot CoT, self-consistency)
- Role prompting and persona design
- Structured output generation (JSON, XML, custom schemas)
- Negative prompting — specifying what not to do

**2.2 Advanced Techniques**
- Meta-prompting — using models to generate and improve prompts
- Prompt chaining — decomposing complex tasks into sequential prompts
- Tree of thought for complex reasoning tasks
- Constitutional prompting and self-critique patterns

**2.3 Prompts as Software**
- Version control for prompts
- Prompt testing — what a test suite for prompts looks like
- Prompt regression — detecting when a model update breaks existing prompts
- Building prompt libraries and style guides for organizational use
- When a prompting approach has hit its ceiling

**2.4 Production Considerations**
- Latency implications of prompt design choices
- Token cost optimization without sacrificing quality
- Prompt security — preventing leakage of system prompts
- Handling edge cases and unexpected inputs gracefully

### Exercises
- Build a prompt library for a hypothetical HR use case (policy Q&A) with at least 10 tested prompts
- Take a failing prompt, diagnose why it's failing, and fix it through systematic iteration
- Design a prompt style guide that a non-technical employee could follow to write their own prompts

### Assessment
You should be able to: take a vague business requirement and produce a tested, documented prompt system; explain why a given prompt is unreliable and fix it; estimate token costs for a production deployment.

---

## Domain 3: Retrieval Augmented Generation (RAG)

### Learning Objectives
- Design RAG systems that work reliably in production enterprise settings
- Diagnose RAG failures by source (retrieval vs. generation vs. data quality)
- Evaluate retrieval quality independently from generation quality

### Concept Areas

**3.1 Why RAG Exists**
- The knowledge cutoff problem
- Hallucination reduction through grounding
- Avoiding fine-tuning costs for knowledge updates
- Auditability and source attribution

**3.2 The Basic Pipeline**
- Document ingestion and preprocessing
- Chunking strategies — fixed size, semantic, hierarchical, and why chunking decisions matter enormously
- Embedding models — what they are, how to choose, tradeoffs
- Vector databases — conceptual understanding, major options (Pinecone, Weaviate, pgvector, Chroma)
- The retrieve-then-generate flow

**3.3 Advanced Retrieval**
- Hybrid search — combining semantic (vector) and keyword (BM25) retrieval
- Re-ranking — what it is, when it helps, ColBERT and cross-encoder re-rankers
- Query decomposition — breaking complex questions into retrievable sub-questions
- HyDE (Hypothetical Document Embeddings) — generating a hypothetical answer to improve retrieval
- Multi-vector retrieval and parent-child chunking

**3.4 Handling Complex Documents**
- PDFs with tables, charts, and mixed layouts
- Multi-modal RAG — retrieving from images and diagrams
- Structured data alongside unstructured — when to query a database vs. retrieve text
- Document metadata and filtering

**3.5 Evaluation**
- Separating retrieval evaluation from generation evaluation
- Metrics: recall@k, MRR, NDCG for retrieval; faithfulness, relevance, groundedness for generation
- Building eval datasets that reflect production distribution
- RAGAS and similar frameworks

### Exercises
- Build a RAG system over a real document corpus (annual reports, policy documents) and systematically break it, then fix each failure mode
- Compare three chunking strategies on the same corpus and measure retrieval quality differences
- Build an eval dataset and measure your system against it

### Assessment
You should be able to: walk into a client with a failing RAG system and diagnose whether the problem is retrieval, generation, or data quality; specify a RAG architecture for a complex enterprise knowledge base; present retrieval quality metrics to a non-technical stakeholder.

---

## Domain 4: Agents & Agentic Workflows

### Learning Objectives
- Design reliable agents for enterprise use cases
- Understand multi-agent architectures and when they're appropriate
- Build human-in-the-loop systems that don't destroy efficiency gains

### Concept Areas

**4.1 What Agents Are**
- The agent loop — perceive, plan, act, observe
- ReAct (Reasoning + Acting) pattern
- Tool use — how models call external functions
- Memory types — in-context, external, episodic

**4.2 Agent Frameworks**
- LangChain and LangGraph — architecture and tradeoffs
- LlamaIndex agents
- CrewAI and multi-agent coordination
- OpenAI Assistants API
- When to use a framework vs. building from scratch

**4.3 Tool Design**
- What makes a good tool definition
- Error handling and graceful degradation
- Tool selection failure — when agents use the wrong tool
- Model Context Protocol (MCP) — what it is and why it matters for enterprise integration

**4.4 Multi-Agent Architecture**
- When single agent vs. multi-agent
- Orchestrator-subagent patterns
- Parallel vs. sequential agent execution
- Specialist agents vs. generalist agents
- Communication protocols between agents

**4.5 Reliability & Production**
- Planning failures and how to detect them
- Compounding errors in long task chains
- Context accumulation and when to summarize vs. truncate
- Human-in-the-loop checkpoint design
- Agent observability — logging, tracing, debugging

### Exercises
- Build a research agent that can gather, synthesize, and report on a topic using web search and document retrieval
- Deliberately cause common agent failure modes, then design mitigations for each
- Design a multi-agent system for a realistic enterprise workflow (e.g., contract review, onboarding)

### Assessment
You should be able to: specify a production agent architecture for a given enterprise use case; identify the points in an agentic workflow where human review is necessary; explain MCP to an enterprise IT team and describe its integration implications.

---

## Domain 5: Evaluation & Measurement

### Learning Objectives
- Design evaluation frameworks that allow clients to prove ROI
- Build eval infrastructure that client teams can operate ongoing
- Measure AI system behavior across both typical and adversarial inputs

### Concept Areas

**5.1 Why Evaluation is Hard**
- The ground truth problem — when there's no single right answer
- Distribution shift — eval sets that don't reflect production
- Goodhart's Law in AI systems — optimizing metrics at the expense of actual quality
- The difference between capability evaluation and production monitoring

**5.2 Evaluation Approaches**
- Human evaluation — gold standard, but expensive and slow
- LLM-as-judge — using a model to evaluate another model's outputs
- Reference-based metrics — BLEU, ROUGE, and their limitations
- Task-specific metrics — accuracy, F1, exact match, and when each applies
- Behavioral testing — edge cases, adversarial inputs, demographic parity

**5.3 Building Eval Datasets**
- What makes a good eval dataset
- Sampling strategies — ensuring production distribution
- Adversarial example construction
- Maintaining and updating eval sets over time
- Red-teaming as evaluation

**5.4 Evaluation Infrastructure**
- Continuous evaluation pipelines
- Regression testing on model or prompt updates
- A/B testing AI systems
- Statistical significance — when a result is real vs. noise

**5.5 ROI Measurement**
- Connecting AI system metrics to business outcomes
- Before/after measurement design
- Proxy metrics when direct measurement is hard
- Building the measurement framework before the system, not after

### Exercises
- Build a complete eval framework for a customer support AI system, from dataset construction to ongoing monitoring
- Design a before/after measurement framework for an AI automation that replaces a manual process
- Use LLM-as-judge to evaluate a RAG system's outputs and validate the judge's reliability

### Assessment
You should be able to: walk a client through building an eval framework before a project starts; present eval results to a non-technical executive in terms of business impact; detect when a model update has regressed system performance.

---

## Domain 6: Fine-tuning & Model Adaptation

### Learning Objectives
- Know when fine-tuning is and isn't the right answer
- Understand what makes training data high quality
- Anticipate the operational reality of maintaining fine-tuned models

### Concept Areas

**6.1 The Decision Tree**
- When prompting is sufficient vs. when you need fine-tuning
- Fine-tuning vs. RAG — how to choose
- Fine-tuning vs. a larger/better base model
- Cost and time implications of fine-tuning

**6.2 Fine-tuning Methods**
- Full fine-tuning — when it's appropriate, resource requirements
- Parameter-efficient methods — LoRA, QLoRA, prefix tuning
- Instruction tuning vs. domain adaptation vs. behavior shaping
- RLHF and RLAIF at a conceptual level

**6.3 Training Data**
- What makes training data high quality
- Data volume requirements — more is not always better
- Format and structure of fine-tuning datasets
- Data contamination and leakage risks
- Synthetic data generation for fine-tuning

**6.4 Evaluation of Fine-tuned Models**
- Comparing fine-tuned vs. base model performance
- Catastrophic forgetting — what it is and how to detect it
- Overfitting in fine-tuning
- Held-out test set design

**6.5 Operational Reality**
- Model versioning and deployment
- Retraining cadence as base models update
- Cost of maintaining a fine-tuned model over time
- When to abandon a fine-tuned approach

### Exercises
- Work through the decision tree for three different enterprise use cases and justify whether fine-tuning is warranted
- Construct a high-quality fine-tuning dataset for a specific task (e.g., extracting structured information from contracts)
- Evaluate a fine-tuned model for catastrophic forgetting on general tasks

### Assessment
You should be able to: advise a client on whether fine-tuning is the right approach with specific justification; specify the data requirements for a fine-tuning project; explain the ongoing operational cost of a fine-tuned model to a procurement team.

---

## Domain 7: Data Infrastructure & Readiness

### Learning Objectives
- Conduct a genuine data readiness assessment for an enterprise AI engagement
- Identify data quality and governance issues that will cause AI systems to fail
- Design data pipelines that are AI-ready

### Concept Areas

**7.1 Data Readiness Assessment**
- What questions to ask to assess data readiness
- Structured vs. unstructured vs. behavioral data — how each type requires different preparation
- Data coverage gaps and their downstream effects on model behavior
- The difference between data that exists and data that's AI-accessible

**7.2 Data Quality**
- Dimensions of data quality — completeness, accuracy, consistency, timeliness
- How data quality problems manifest in AI system failures
- Data profiling and quality measurement
- Data cleaning approaches and their tradeoffs

**7.3 Data Governance**
- PII identification and handling in AI pipelines
- Data residency requirements and model choice constraints
- Third-party model data policies (what OpenAI, Anthropic, Google do with your data)
- Internal data governance frameworks for AI

**7.4 Data Pipeline Design**
- ETL vs. ELT for AI use cases
- Real-time vs. batch data for AI systems
- Data versioning — ensuring reproducibility
- Monitoring data drift over time

**7.5 Enterprise Data Landscape**
- Common enterprise data sources — CRM, ERP, data warehouse, document stores
- Integration patterns for pulling data into AI systems
- The role of a data mesh vs. centralized data lake for AI

### Exercises
- Conduct a mock data readiness assessment for a hypothetical retail company wanting to build an AI customer service system
- Design a data governance policy for an enterprise AI deployment that handles PII
- Map a realistic enterprise data landscape and identify which sources are AI-ready vs. need remediation

### Assessment
You should be able to: conduct a 90-minute data readiness discovery session with a client's data team; identify the top three data risks in a proposed AI deployment; explain data residency constraints to a non-technical executive.

---

## Domain 8: Integration, Deployment & Governance

### Learning Objectives
- Specify production AI architectures credibly without building them yourself
- Design AI governance frameworks that are operationally executable
- Understand security threat models specific to AI systems

### Concept Areas

**8.1 Integration Architecture**
- API gateway patterns for AI services
- Latency and cost implications of synchronous vs. asynchronous AI calls
- Streaming responses — when and how
- Semantic caching — how it works and why it dramatically reduces costs
- Fallback and retry logic for AI service failures
- Webhook patterns for AI-triggered workflows

**8.2 Deployment Patterns**
- Cloud AI services vs. self-hosted models
- Edge deployment for latency-sensitive applications
- Blue/green and canary deployment for AI systems
- Rollback strategies when a model update causes regression

**8.3 Observability**
- What to log in an AI system — inputs, outputs, latency, token usage, errors
- Tracing in multi-step AI workflows
- Monitoring for production drift — when real-world inputs diverge from eval distribution
- Alerting thresholds for AI system health

**8.4 Security**
- Prompt injection — attack patterns and defenses
- Data leakage through model outputs
- Model inversion and membership inference at a conceptual level
- Secure system prompt design
- Third-party AI service security considerations

**8.5 AI Governance Frameworks**
- Use case approval processes — how organizations decide what AI can and can't do
- Model audit procedures — how to review model behavior at scale
- Incident response for AI failures — what happens when a model behaves badly
- Keeping governance lightweight enough to not kill innovation

**8.6 Compliance Landscape**
- EU AI Act — tiers of risk, obligations for high-risk AI
- GDPR implications for AI systems processing personal data
- HIPAA considerations for AI in healthcare
- Financial services AI regulation (SR 11-7, model risk management)
- How to scope a compliance conversation without being a lawyer

### Exercises
- Specify a complete production architecture for an enterprise AI application, including caching, fallback, observability, and security layers
- Design an AI governance framework for a mid-size financial services firm, including the use case approval process and incident response plan
- Red-team a simple AI system for security vulnerabilities and document findings in a format suitable for a CISO

### Assessment
You should be able to: present a production AI architecture to an enterprise engineering team and answer their technical questions; facilitate a governance framework design session with legal, compliance, and business stakeholders; scope a compliance risk assessment for a proposed AI deployment.

---

## Capstone Projects

These projects integrate multiple domains and simulate real engagement contexts.

**Capstone 1: Discovery & Readiness Report**
Simulate a discovery engagement with a hypothetical Fortune 500 company in an industry of your choice. Conduct a mock data readiness assessment, identify the top three AI transformation opportunities, and produce a written readiness report with recommendations. The report should be written for a C-suite audience.

**Capstone 2: Architecture Specification**
Take one of the opportunities identified in Capstone 1 and produce a full architecture specification: RAG or agent design, data pipeline, evaluation framework, integration approach, and governance requirements. Present it as if to a mixed technical/non-technical stakeholder group.

**Capstone 3: Failure Diagnosis**
Given a detailed description of a failing enterprise AI system, diagnose the root cause, propose a remediation plan, and estimate the effort and timeline to fix it. Practice the diagnostic conversation with Claude playing a skeptical technical lead at the client.

---

## Suggested Sequence

For someone with technical fluency but gaps in the AI-specific areas, a suggested sequence:

1. Domain 1 (LLM Fundamentals) — foundation for everything else
2. Domain 2 (Prompt Engineering) — immediately applicable, builds intuition fast
3. Domain 3 (RAG) — highest enterprise demand right now
4. Domain 5 (Evaluation) — learn this earlier than feels necessary; it changes how you build everything
5. Domain 4 (Agents) — moving fast, high upside
6. Domain 7 (Data) — often the real problem underneath the AI problem
7. Domain 8 (Integration & Governance) — needed to close enterprise deals
8. Domain 6 (Fine-tuning) — understand it well enough to make the decision; you don't need to do it yourself

---

## A Note on Depth vs. Breadth

The goal across all domains is judgment, not encyclopedic knowledge. For each concept area, the right level of mastery is: "I can make a defensible decision, explain my reasoning, know what I don't know, and know when to bring in a specialist." The consultant who pretends to know everything loses credibility with sophisticated clients. The consultant who has genuine judgment and intellectual honesty about the edges of their knowledge wins trust.
