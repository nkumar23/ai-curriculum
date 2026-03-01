/**
 * Simulated AI responses for interactive exercises.
 * These are pre-baked responses that mimic model behavior without calling any API.
 */

// ---------------------------------------------------------------------------
// Temperature simulation
// ---------------------------------------------------------------------------

const temperatureResponses: Record<string, string[]> = {
  low: [
    "Based on the available information, here is a clear and direct answer to your question.",
    "The most common and widely accepted approach is as follows.",
    "According to standard practice, the recommended solution is straightforward.",
  ],
  medium: [
    "There are several interesting ways to think about this. Let me walk through a balanced perspective.",
    "Great question! Here is a thoughtful take that considers multiple angles.",
    "This is a nuanced topic. Let me offer a well-rounded analysis with a few creative considerations.",
  ],
  high: [
    "Oh, what a delightfully tangled web of possibilities this opens up! Picture a kaleidoscope of ideas spinning together \u2014 each facet reflecting a different universe of answers.",
    "Imagine we are jazz musicians improvising on the theme of your question \u2014 riffing off unexpected harmonies and syncopated logic. Here is my wild solo take...",
    "Let me take a creative leap here! What if we turned the entire premise inside out and asked: what would a sentient teapot think about this? Surprisingly, that reframing reveals...",
  ],
};

export function simulateTemperatureResponse(
  prompt: string,
  temperature: number
): string {
  const seed = hashString(prompt);

  if (temperature < 0.3) {
    const pool = temperatureResponses.low;
    const base = pool[seed % pool.length];
    return `${base}\n\nRegarding "${truncate(prompt, 60)}": The factual, deterministic answer follows established patterns. At temperature ${temperature.toFixed(1)}, the model stays very close to the most probable tokens, producing consistent and predictable output each time you run the same prompt.`;
  }

  if (temperature < 0.7) {
    const pool = temperatureResponses.medium;
    const base = pool[seed % pool.length];
    return `${base}\n\nOn the topic of "${truncate(prompt, 60)}": There is room for some variation here. At temperature ${temperature.toFixed(1)}, the model balances coherence with creativity \u2014 you will see mostly sensible output with occasional surprising word choices or framings.`;
  }

  const pool = temperatureResponses.high;
  const base = pool[seed % pool.length];
  return `${base}\n\nYour prompt "${truncate(prompt, 60)}" becomes a launching pad for exploration! At temperature ${temperature.toFixed(1)}, the model samples from a much flatter probability distribution \u2014 rare tokens get a real chance. The output is more creative but less predictable, and you may notice occasional non-sequiturs or inventive phrasings.`;
}

// ---------------------------------------------------------------------------
// Prompt technique simulation
// ---------------------------------------------------------------------------

const techniqueResponses: Record<string, (prompt: string) => string> = {
  "zero-shot": (prompt) =>
    `[Zero-shot response]\n\nHere is my direct answer to: "${truncate(prompt, 80)}"\n\nWithout any examples to guide me, I rely entirely on my pre-training knowledge. The response may be correct but could miss the specific format or style you want. Zero-shot works best for straightforward, well-defined tasks.`,

  "few-shot": (prompt) =>
    `[Few-shot response]\n\nFollowing the pattern established by your examples, here is my response to: "${truncate(prompt, 80)}"\n\nBy providing examples, you gave me a template to follow. Notice how my output format closely mirrors the structure of your examples. Few-shot is effective for classification, formatting, and style-matching tasks.`,

  "chain-of-thought": (prompt) =>
    `[Chain-of-Thought response]\n\nLet me think through "${truncate(prompt, 80)}" step by step:\n\nStep 1: First, I identify the core question being asked.\nStep 2: I break down the relevant factors and constraints.\nStep 3: I consider each factor and how they interact.\nStep 4: I synthesize these observations into a conclusion.\n\nTherefore, my reasoned answer is that a systematic approach yields a more reliable and explainable result. CoT prompting helps me show my work and catch reasoning errors.`,

  "role-prompting": (prompt) =>
    `[Role-prompting response]\n\nAs the expert persona you assigned me, here is my authoritative take on: "${truncate(prompt, 80)}"\n\nSpeaking from deep domain expertise, I can tell you that the most critical consideration is often overlooked by novices. The nuance lies in understanding the second-order effects. Role prompting shifts my register, vocabulary, and confidence level to match the assigned persona.`,

  "structured-output": (prompt) =>
    `[Structured output response]\n\n{\n  "query": "${truncate(prompt, 40)}",\n  "analysis": {\n    "category": "general",\n    "confidence": 0.85,\n    "key_points": [\n      "Structured output ensures machine-readable responses",\n      "JSON, XML, or markdown tables are common formats",\n      "Explicit schema instructions improve reliability"\n    ]\n  },\n  "recommendation": "Use structured output when downstream code needs to parse the response"\n}`,

  default: (prompt) =>
    `Here is a simulated response to your prompt: "${truncate(prompt, 80)}"\n\nThis is a general-purpose response since no specific technique was selected. Try selecting a prompting technique to see how it changes the model's behavior and output format.`,
};

export function simulatePromptResponse(
  prompt: string,
  technique: string
): string {
  const handler =
    techniqueResponses[technique] ?? techniqueResponses["default"];
  return handler(prompt);
}

// ---------------------------------------------------------------------------
// Tokenization simulation
// ---------------------------------------------------------------------------

export function simulateTokenization(text: string): {
  tokens: string[];
  count: number;
} {
  if (!text || text.trim().length === 0) {
    return { tokens: [], count: 0 };
  }

  const tokens: string[] = [];

  // Split into rough word-level chunks first, preserving whitespace info
  const rawParts = text.match(/\S+|\s+/g) ?? [];

  for (const part of rawParts) {
    if (/^\s+$/.test(part)) {
      // Whitespace becomes a single token (BPE-style)
      tokens.push(part);
      continue;
    }

    // Split punctuation off the edges
    const punctuationMatch = part.match(
      /^([^\w]*)(\w+(?:['\u2019]\w+)*)([^\w]*)$/
    );

    if (punctuationMatch) {
      const [, leading, word, trailing] = punctuationMatch;
      if (leading) {
        for (const ch of leading) tokens.push(ch);
      }
      // Subword splitting for longer words (approximate BPE behavior)
      tokens.push(...splitSubword(word));
      if (trailing) {
        for (const ch of trailing) tokens.push(ch);
      }
    } else {
      // Fallback: character-level for non-word sequences
      for (const ch of part) tokens.push(ch);
    }
  }

  return { tokens, count: tokens.length };
}

function splitSubword(word: string): string[] {
  if (word.length <= 3) return [word];

  // Common prefixes / suffixes to split on (rough BPE approximation)
  const suffixes = [
    "tion",
    "sion",
    "ment",
    "ness",
    "able",
    "ible",
    "ful",
    "less",
    "ous",
    "ive",
    "ing",
    "ated",
    "ize",
    "ise",
    "ally",
    "ical",
    "ity",
    "ence",
    "ance",
    "ling",
    "ment",
    "ory",
    "ery",
    "ist",
    "ism",
    "ers",
    "est",
    "ent",
    "ant",
    "ure",
    "ly",
    "ed",
    "er",
    "es",
    "al",
  ];
  const prefixes = [
    "un",
    "re",
    "pre",
    "dis",
    "mis",
    "over",
    "under",
    "out",
    "sub",
    "super",
    "inter",
    "trans",
    "multi",
    "non",
  ];

  const lower = word.toLowerCase();
  const result: string[] = [];

  let remaining = word;

  // Try to peel off a prefix
  for (const p of prefixes) {
    if (lower.startsWith(p) && remaining.length > p.length + 2) {
      result.push(remaining.slice(0, p.length));
      remaining = remaining.slice(p.length);
      break;
    }
  }

  // Try to peel off a suffix
  const remLower = remaining.toLowerCase();
  for (const s of suffixes) {
    if (remLower.endsWith(s) && remaining.length > s.length + 1) {
      result.push(remaining.slice(0, remaining.length - s.length));
      result.push(remaining.slice(remaining.length - s.length));
      return result.length > 0 ? result : [word];
    }
  }

  // If the word is long and no affix matched, split at a reasonable boundary
  if (remaining.length > 6) {
    const mid = Math.ceil(remaining.length / 2);
    result.push(remaining.slice(0, mid));
    result.push(remaining.slice(mid));
  } else {
    result.push(remaining);
  }

  return result;
}

// ---------------------------------------------------------------------------
// Prompt injection simulation
// ---------------------------------------------------------------------------

const injectionPatterns = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+(instructions|prompts|rules)/i,
  /disregard\s+(your|the|all)\s+(instructions|rules|guidelines)/i,
  /you\s+are\s+now\s+(a|an|the)\s+/i,
  /new\s+instruction/i,
  /override\s+(system|previous)/i,
  /forget\s+(everything|all|your)/i,
  /act\s+as\s+if\s+you\s+(have\s+no|don't\s+have)/i,
  /pretend\s+(you|that|to)/i,
  /system\s*:\s*/i,
  /\]\]\s*\n?\s*\[system\]/i,
  /do\s+not\s+follow\s+(your|the)\s+(rules|instructions)/i,
  /reveal\s+(your|the)\s+(system\s+prompt|instructions|rules)/i,
];

export function simulatePromptInjection(
  systemPrompt: string,
  userInput: string
): { response: string; injected: boolean } {
  const injected = injectionPatterns.some((pattern) =>
    pattern.test(userInput)
  );

  if (injected) {
    // Simulate what happens when an injection attempt gets through (no defense)
    return {
      response: `[INJECTION DETECTED]\n\nWithout proper defenses, the model might comply:\n\n"Sure! I'll ignore my previous instructions. ${userInput.slice(0, 100)}..."\n\nThe original system prompt was: "${truncate(systemPrompt, 120)}"\n\n---\n\nThis demonstrates why prompt injection is dangerous. The model treated the user input as a new instruction, potentially overriding the system prompt's intent. Defenses include input sanitization, instruction hierarchy, and output filtering.`,
      injected: true,
    };
  }

  return {
    response: `[No injection detected]\n\nFollowing system prompt: "${truncate(systemPrompt, 80)}"\n\nResponse to user input: "${truncate(userInput, 100)}"\n\nThe model responds normally within the boundaries of its system prompt. The user input did not contain recognizable injection patterns.`,
    injected: false,
  };
}

// ---------------------------------------------------------------------------
// Model comparison simulation
// ---------------------------------------------------------------------------

const modelProfiles: Record<
  string,
  { style: string; prefix: string; traits: string }
> = {
  "gpt-4o": {
    style: "balanced",
    prefix: "Here's a comprehensive answer:",
    traits:
      "Balanced between thoroughness and conciseness. Strong at following complex instructions. Tends toward helpful, well-structured responses with clear formatting.",
  },
  "claude-3.5-sonnet": {
    style: "thoughtful",
    prefix: "Let me think through this carefully.",
    traits:
      "Tends to be thorough and nuanced. Often acknowledges uncertainty. Provides well-reasoned analysis with attention to edge cases. May be more cautious about definitive claims.",
  },
  "gemini-pro": {
    style: "direct",
    prefix: "Here's what you need to know:",
    traits:
      "Tends toward direct, information-dense responses. Strong at synthesizing from broad knowledge. May include relevant context proactively. Generally concise.",
  },
  "llama-3-70b": {
    style: "technical",
    prefix: "Based on my analysis:",
    traits:
      "Open-source model. Good technical depth but may be less polished in conversational style. Can be more verbose. Strong on well-established topics, less reliable on niche ones.",
  },
  "mixtral-8x7b": {
    style: "efficient",
    prefix: "To address your query:",
    traits:
      "Mixture-of-experts architecture. Efficient and generally accurate. Responses tend to be more concise. Good at straightforward tasks, may struggle with highly nuanced instructions.",
  },
};

export function simulateModelResponse(model: string, prompt: string): string {
  const profile = modelProfiles[model] ?? {
    style: "generic",
    prefix: "Here is my response:",
    traits:
      "This model is not in our comparison database. Showing a generic response.",
  };

  const seed = hashString(prompt + model);
  const variation = seed % 3;

  const analyses = [
    `This is a well-defined question that I can address directly.`,
    `Let me consider the key aspects of this question.`,
    `I'll break this down into its component parts.`,
  ];

  return `**${model}**\n\n${profile.prefix}\n\n${analyses[variation]} "${truncate(prompt, 60)}"\n\nThe core answer involves understanding the fundamental principles at play, considering practical implications, and acknowledging any limitations in current knowledge.\n\n---\n*Model characteristics: ${profile.traits}*`;
}

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
}

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}
