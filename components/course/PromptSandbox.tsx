"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PromptSandboxProps {
  systemPrompt?: string;
  placeholder?: string;
  simulateResponse: (input: string) => string;
  className?: string;
}

export default function PromptSandbox({
  systemPrompt,
  placeholder = "Type your prompt here...",
  simulateResponse,
  className = "",
}: PromptSandboxProps) {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [displayedResponse, setDisplayedResponse] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSystemPrompt, setShowSystemPrompt] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Typing animation
  useEffect(() => {
    if (!response || !isTyping) return;

    let index = 0;
    setDisplayedResponse("");

    typingRef.current = setInterval(() => {
      index++;
      setDisplayedResponse(response.slice(0, index));
      if (index >= response.length) {
        setIsTyping(false);
        if (typingRef.current) clearInterval(typingRef.current);
      }
    }, 18);

    return () => {
      if (typingRef.current) clearInterval(typingRef.current);
    };
  }, [response, isTyping]);

  const handleRun = useCallback(() => {
    if (!input.trim()) return;
    const result = simulateResponse(input.trim());
    setResponse(result);
    setIsTyping(true);
    setHasRun(true);
  }, [input, simulateResponse]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleRun();
      }
    },
    [handleRun]
  );

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Terminal-style header */}
      <div className="flex items-center justify-between border-b border-border bg-surface-raised px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <span className="ml-2 text-xs font-medium text-muted">
            Prompt Sandbox
          </span>
        </div>
        {systemPrompt && (
          <button
            onClick={() => setShowSystemPrompt((s) => !s)}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            {showSystemPrompt ? "Hide" : "Show"} System Prompt
          </button>
        )}
      </div>

      {/* System prompt (collapsible) */}
      <AnimatePresence>
        {systemPrompt && showSystemPrompt && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-border"
          >
            <div className="bg-surface-overlay px-4 py-3">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-accent-violet">
                System
              </span>
              <p className="font-mono text-xs leading-relaxed text-muted">
                {systemPrompt}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input area */}
      <div className="relative border-b border-border">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={4}
          className="w-full resize-none bg-background px-4 py-3 font-mono text-sm text-foreground placeholder:text-muted/50 focus:outline-none"
        />
        <div className="absolute bottom-2 right-2 flex items-center gap-2">
          <span className="text-[10px] text-muted/40">
            {navigator?.platform?.includes("Mac") ? "Cmd" : "Ctrl"}+Enter
          </span>
          <button
            onClick={handleRun}
            disabled={!input.trim() || isTyping}
            className="flex items-center gap-1.5 rounded-md bg-accent-cyan px-3 py-1.5 text-xs font-semibold text-background transition-all hover:shadow-[0_0_12px_rgba(0,240,255,0.4)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
          >
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor">
              <path d="M2 1l8 5-8 5V1z" />
            </svg>
            Run
          </button>
        </div>
      </div>

      {/* Response area */}
      <div className="min-h-[100px] px-4 py-3">
        {!hasRun ? (
          <p className="text-xs italic text-muted/40">
            Response will appear here...
          </p>
        ) : (
          <div>
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-widest text-accent-green">
              Response
            </span>
            <div className="font-mono text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {displayedResponse}
              {isTyping && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="inline-block h-4 w-[2px] translate-y-[2px] bg-accent-cyan"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
