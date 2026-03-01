"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Choice {
  label: string;
  nextStep: string;
  feedback: string;
}

interface ScenarioStep {
  id: string;
  text: string;
  choices: Choice[];
}

interface Scenario {
  title: string;
  intro: string;
  steps: ScenarioStep[];
}

interface ScenarioSimProps {
  scenario: Scenario;
  className?: string;
}

export default function ScenarioSim({
  scenario,
  className = "",
}: ScenarioSimProps) {
  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<Choice | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const currentStep = currentStepId
    ? scenario.steps.find((s) => s.id === currentStepId)
    : null;

  const totalSteps = scenario.steps.length;
  const currentStepIndex = currentStepId
    ? scenario.steps.findIndex((s) => s.id === currentStepId)
    : -1;

  const handleStart = useCallback(() => {
    const first = scenario.steps[0];
    if (first) {
      setCurrentStepId(first.id);
      setHistory([first.id]);
    }
  }, [scenario.steps]);

  const handleChoice = useCallback((choice: Choice) => {
    setSelectedChoice(choice);
    setShowFeedback(true);
  }, []);

  const handleContinue = useCallback(() => {
    if (!selectedChoice) return;
    const nextStep = scenario.steps.find(
      (s) => s.id === selectedChoice.nextStep
    );
    if (nextStep) {
      setCurrentStepId(nextStep.id);
      setHistory((prev) => [...prev, nextStep.id]);
      setSelectedChoice(null);
      setShowFeedback(false);
    } else {
      // No next step means we've reached the end
      setIsComplete(true);
      setShowFeedback(false);
    }
  }, [selectedChoice, scenario.steps]);

  const handleRestart = useCallback(() => {
    setCurrentStepId(null);
    setSelectedChoice(null);
    setShowFeedback(false);
    setHistory([]);
    setIsComplete(false);
  }, []);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header with memo styling */}
      <div className="border-b border-border bg-surface-raised px-5 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent-amber">
              Scenario
            </span>
            <span className="text-xs text-muted">/</span>
            <span className="text-sm font-semibold text-foreground">
              {scenario.title}
            </span>
          </div>
          {currentStepId && (
            <button
              onClick={handleRestart}
              className="text-xs text-muted transition-colors hover:text-foreground"
            >
              Restart
            </button>
          )}
        </div>
      </div>

      {/* Progress indicator */}
      {currentStepId && !isComplete && (
        <div className="border-b border-border px-5 py-2">
          <div className="flex items-center gap-2">
            {scenario.steps.map((step, i) => (
              <div
                key={step.id}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i <= currentStepIndex
                    ? "bg-accent-amber"
                    : "bg-border"
                }`}
              />
            ))}
          </div>
          <span className="mt-1 block text-[10px] text-muted">
            Step {currentStepIndex + 1} of {totalSteps}
          </span>
        </div>
      )}

      {/* Content */}
      <div className="p-5">
        <AnimatePresence mode="wait">
          {/* Intro screen */}
          {!currentStepId && !isComplete && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <p className="mb-5 text-sm leading-relaxed text-muted">
                {scenario.intro}
              </p>
              <button
                onClick={handleStart}
                className="rounded-lg bg-accent-amber px-4 py-2 text-sm font-semibold text-background transition-all hover:shadow-[0_0_16px_rgba(255,170,0,0.3)]"
              >
                Begin Scenario
              </button>
            </motion.div>
          )}

          {/* Active step */}
          {currentStep && !isComplete && (
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <p className="mb-5 text-sm leading-relaxed text-foreground">
                {currentStep.text}
              </p>

              {/* Choices */}
              {!showFeedback && (
                <div className="space-y-2">
                  {currentStep.choices.map((choice, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      onClick={() => handleChoice(choice)}
                      className="group w-full rounded-lg border border-border bg-surface-raised px-4 py-3 text-left text-sm text-foreground transition-all hover:border-accent-amber hover:shadow-[0_0_8px_rgba(255,170,0,0.15)]"
                    >
                      <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full border border-muted text-[10px] font-bold text-muted transition-colors group-hover:border-accent-amber group-hover:text-accent-amber">
                        {String.fromCharCode(65 + i)}
                      </span>
                      {choice.label}
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Feedback */}
              {showFeedback && selectedChoice && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-4 rounded-lg border border-accent-amber/30 bg-[rgba(255,170,0,0.05)] px-4 py-3">
                    <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-accent-amber">
                      Feedback
                    </span>
                    <p className="text-sm leading-relaxed text-foreground">
                      {selectedChoice.feedback}
                    </p>
                  </div>
                  <button
                    onClick={handleContinue}
                    className="rounded-lg border border-accent-amber px-4 py-2 text-sm font-medium text-accent-amber transition-all hover:bg-accent-amber hover:text-background"
                  >
                    Continue
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Completion */}
          {isComplete && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <div className="mb-3 text-3xl">
                <svg
                  className="mx-auto h-12 w-12 text-accent-green"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 12l3 3 5-5" />
                </svg>
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                Scenario Complete
              </h3>
              {selectedChoice && (
                <div className="mb-4 rounded-lg border border-accent-green/30 bg-[rgba(0,255,136,0.05)] px-4 py-3 text-left">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-accent-green">
                    Final Feedback
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">
                    {selectedChoice.feedback}
                  </p>
                </div>
              )}
              <button
                onClick={handleRestart}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-accent-cyan hover:text-foreground"
              >
                Start Over
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
