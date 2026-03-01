"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Stage {
  id: string;
  label: string;
  description: string;
  icon: string;
}

interface PipelineDiagramProps {
  stages: Stage[];
  animationSpeed?: number;
  className?: string;
}

export default function PipelineDiagram({
  stages,
  animationSpeed = 2,
  className = "",
}: PipelineDiagramProps) {
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const [particleKey, setParticleKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Restart particle animation on a loop
  useEffect(() => {
    const interval = setInterval(() => {
      setParticleKey((k) => k + 1);
    }, animationSpeed * 1000 + 500);
    return () => clearInterval(interval);
  }, [animationSpeed]);

  const activeStageData = stages.find((s) => s.id === activeStage);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Pipeline visualization */}
      <div
        ref={containerRef}
        className="overflow-x-auto p-6"
      >
        <div className="flex items-center gap-0 min-w-max">
          {stages.map((stage, i) => {
            const isActive = activeStage === stage.id;
            return (
              <div key={stage.id} className="flex items-center">
                {/* Stage card */}
                <motion.button
                  onClick={() =>
                    setActiveStage((prev) =>
                      prev === stage.id ? null : stage.id
                    )
                  }
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className={`relative flex flex-col items-center gap-2 rounded-xl border px-5 py-4 transition-all ${
                    isActive
                      ? "border-accent-cyan bg-surface-raised shadow-[0_0_20px_rgba(0,240,255,0.2)]"
                      : "border-border bg-surface-raised hover:border-muted"
                  }`}
                  style={{ minWidth: 100 }}
                >
                  {/* Pulse animation for active stage */}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-xl border border-accent-cyan"
                      animate={{ opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}

                  <span className="text-xl">{stage.icon}</span>
                  <span
                    className={`text-xs font-medium text-center leading-tight ${
                      isActive ? "text-accent-cyan" : "text-foreground"
                    }`}
                  >
                    {stage.label}
                  </span>
                </motion.button>

                {/* Arrow connector with animated particle */}
                {i < stages.length - 1 && (
                  <div className="relative flex items-center" style={{ width: 56 }}>
                    {/* Static arrow line */}
                    <div className="h-[2px] w-full bg-border" />
                    <svg
                      className="absolute -right-1 h-3 w-3 text-border"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                    >
                      <path d="M2 1l8 5-8 5V1z" />
                    </svg>

                    {/* Animated particle */}
                    <motion.div
                      key={`particle-${i}-${particleKey}`}
                      className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent-cyan"
                      style={{
                        boxShadow:
                          "0 0 6px rgba(0, 240, 255, 0.8), 0 0 12px rgba(0, 240, 255, 0.4)",
                      }}
                      initial={{ left: 0, opacity: 0 }}
                      animate={{
                        left: [0, 48],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: animationSpeed * 0.3,
                        delay: i * (animationSpeed / stages.length),
                        ease: "easeInOut",
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Description panel */}
      <AnimatePresence>
        {activeStageData && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="px-6 py-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{activeStageData.icon}</span>
                <h4 className="text-sm font-semibold text-accent-cyan">
                  {activeStageData.label}
                </h4>
              </div>
              <p className="text-sm leading-relaxed text-muted">
                {activeStageData.description}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
