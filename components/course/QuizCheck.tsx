"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface QuizCheckProps {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  className?: string;
}

export default function QuizCheck({
  question,
  options,
  correctIndex,
  explanation,
  className = "",
}: QuizCheckProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isCorrect = selectedIndex === correctIndex;

  const handleSelect = useCallback(
    (index: number) => {
      if (submitted) return;
      setSelectedIndex(index);
      setSubmitted(true);
    },
    [submitted]
  );

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header */}
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <div className="flex items-center gap-2">
          <svg
            className="h-4 w-4 text-accent-violet"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <circle cx="8" cy="8" r="6.5" />
            <path d="M6 6.5a2 2 0 1 1 2 2v1" />
            <circle cx="8" cy="12" r="0.5" fill="currentColor" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-widest text-muted">
            Knowledge Check
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* Question */}
        <h4 className="mb-4 text-sm font-semibold leading-relaxed text-foreground">
          {question}
        </h4>

        {/* Options */}
        <div className="space-y-2">
          {options.map((option, i) => {
            let borderColor = "border-border";
            let bgColor = "bg-surface-raised";
            let textColor = "text-foreground";
            let badgeStyle = "border-muted text-muted";

            if (submitted) {
              if (i === correctIndex) {
                borderColor = "border-accent-green/50";
                bgColor = "bg-[rgba(0,255,136,0.05)]";
                badgeStyle = "border-accent-green text-accent-green";
              } else if (i === selectedIndex && !isCorrect) {
                borderColor = "border-[#ff5555]/50";
                bgColor = "bg-[rgba(255,85,85,0.05)]";
                textColor = "text-[#ff5555]";
                badgeStyle = "border-[#ff5555] text-[#ff5555]";
              } else {
                bgColor = "bg-surface-raised/50";
                textColor = "text-muted/50";
                badgeStyle = "border-muted/30 text-muted/30";
              }
            }

            return (
              <motion.button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={submitted}
                whileHover={!submitted ? { scale: 1.01 } : undefined}
                whileTap={!submitted ? { scale: 0.99 } : undefined}
                className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all ${borderColor} ${bgColor} ${textColor} ${
                  submitted
                    ? "cursor-default"
                    : "cursor-pointer hover:border-accent-violet"
                }`}
              >
                <span
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-colors ${badgeStyle}`}
                >
                  {submitted && i === correctIndex ? (
                    <svg
                      className="h-3 w-3"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path d="M2 6l3 3 5-5" />
                    </svg>
                  ) : submitted && i === selectedIndex && !isCorrect ? (
                    <svg
                      className="h-3 w-3"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path d="M3 3l6 6M9 3l-6 6" />
                    </svg>
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </span>
                {option}
              </motion.button>
            );
          })}
        </div>

        {/* Explanation */}
        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="overflow-hidden"
            >
              <div
                className={`mt-4 rounded-lg border px-4 py-3 ${
                  isCorrect
                    ? "border-accent-green/30 bg-[rgba(0,255,136,0.05)]"
                    : "border-[#ff5555]/30 bg-[rgba(255,85,85,0.05)]"
                }`}
              >
                <span
                  className={`mb-1 block text-[10px] font-bold uppercase tracking-widest ${
                    isCorrect ? "text-accent-green" : "text-[#ff5555]"
                  }`}
                >
                  {isCorrect ? "Correct" : "Not quite"}
                </span>
                <p className="text-sm leading-relaxed text-foreground">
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
