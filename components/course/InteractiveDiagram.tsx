"use client";

import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DiagramStep {
  id: string;
  label: string;
  description: string;
  highlightElements: string[];
}

interface InteractiveDiagramProps {
  steps: DiagramStep[];
  svgContent: ReactNode;
  className?: string;
}

export default function InteractiveDiagram({
  steps,
  svgContent,
  className = "",
}: InteractiveDiagramProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const step = steps[currentStep];

  return (
    <div
      className={`rounded-xl border border-border bg-surface p-6 ${className}`}
    >
      {/* SVG container with glow styles */}
      <div className="relative mb-6 flex items-center justify-center overflow-hidden rounded-lg bg-background p-4">
        <style>{`
          .diagram-element {
            transition: opacity 0.4s ease, filter 0.4s ease;
            opacity: 0.3;
          }
          .diagram-element.highlighted {
            opacity: 1;
            filter: drop-shadow(0 0 8px var(--accent-cyan)) drop-shadow(0 0 16px rgba(0, 240, 255, 0.3));
          }
          ${step?.highlightElements
            .map(
              (el) =>
                `[data-element="${el}"], #${el}, .${el} { opacity: 1 !important; filter: drop-shadow(0 0 8px var(--accent-cyan)) drop-shadow(0 0 16px rgba(0, 240, 255, 0.3)) !important; }`
            )
            .join("\n")}
        `}</style>
        {svgContent}
      </div>

      {/* Step controls */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent-cyan hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-muted"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
            <path d="M11 2L5 8l6 6" stroke="currentColor" strokeWidth={2} fill="none" />
          </svg>
          Prev
        </button>

        {/* Step dots */}
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentStep
                  ? "w-6 bg-accent-cyan"
                  : "w-2 bg-border hover:bg-muted"
              }`}
            />
          ))}
        </div>

        <button
          onClick={() =>
            setCurrentStep((s) => Math.min(steps.length - 1, s + 1))
          }
          disabled={currentStep === steps.length - 1}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent-cyan hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border disabled:hover:text-muted"
        >
          Next
          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="currentColor">
            <path d="M5 2l6 6-6 6" stroke="currentColor" strokeWidth={2} fill="none" />
          </svg>
        </button>
      </div>

      {/* Step description */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step?.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="rounded-lg border border-border bg-surface-raised px-4 py-3"
        >
          <h4 className="mb-1 text-sm font-semibold text-accent-cyan">
            {step?.label}
          </h4>
          <p className="text-sm leading-relaxed text-muted">
            {step?.description}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
