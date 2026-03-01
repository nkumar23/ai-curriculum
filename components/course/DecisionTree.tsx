"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TreeOption {
  label: string;
  next?: string;
  result?: string;
}

interface TreeNode {
  id: string;
  question: string;
  options: TreeOption[];
}

interface DecisionTreeProps {
  tree: TreeNode[];
  className?: string;
}

interface BreadcrumbEntry {
  nodeId: string;
  question: string;
  chosenLabel: string;
}

export default function DecisionTree({
  tree,
  className = "",
}: DecisionTreeProps) {
  const [currentNodeId, setCurrentNodeId] = useState(tree[0]?.id ?? "");
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbEntry[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const currentNode = tree.find((n) => n.id === currentNodeId);

  const handleOption = useCallback(
    (option: TreeOption) => {
      if (!currentNode) return;

      setBreadcrumbs((prev) => [
        ...prev,
        {
          nodeId: currentNode.id,
          question: currentNode.question,
          chosenLabel: option.label,
        },
      ]);

      if (option.result) {
        setResult(option.result);
      } else if (option.next) {
        setCurrentNodeId(option.next);
      }
    },
    [currentNode]
  );

  const handleRestart = useCallback(() => {
    setCurrentNodeId(tree[0]?.id ?? "");
    setBreadcrumbs([]);
    setResult(null);
  }, [tree]);

  const handleJumpTo = useCallback(
    (index: number) => {
      const entry = breadcrumbs[index];
      if (!entry) return;
      setCurrentNodeId(entry.nodeId);
      setBreadcrumbs((prev) => prev.slice(0, index));
      setResult(null);
    },
    [breadcrumbs]
  );

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-surface ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-surface-raised px-5 py-3">
        <h3 className="text-sm font-semibold text-foreground">Decision Tree</h3>
        {breadcrumbs.length > 0 && (
          <button
            onClick={handleRestart}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            Start Over
          </button>
        )}
      </div>

      {/* Breadcrumb trail */}
      {breadcrumbs.length > 0 && (
        <div className="border-b border-border px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1 text-xs">
            {breadcrumbs.map((bc, i) => (
              <span key={i} className="flex items-center gap-1">
                <button
                  onClick={() => handleJumpTo(i)}
                  className="rounded px-1.5 py-0.5 text-accent-cyan transition-colors hover:bg-surface-raised"
                >
                  {bc.chosenLabel}
                </button>
                {i < breadcrumbs.length - 1 && (
                  <svg
                    className="h-3 w-3 text-muted/40"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path d="M4.5 2.5l3.5 3.5-3.5 3.5" />
                  </svg>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-5">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-lg border border-accent-green/30 bg-[rgba(0,255,136,0.05)] p-5">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-accent-green">
                  Recommendation
                </span>
                <p className="text-sm leading-relaxed text-foreground">
                  {result}
                </p>
              </div>
              <button
                onClick={handleRestart}
                className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted transition-colors hover:border-accent-cyan hover:text-foreground"
              >
                Start Over
              </button>
            </motion.div>
          ) : currentNode ? (
            <motion.div
              key={currentNode.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              <h4 className="mb-4 text-base font-semibold text-foreground">
                {currentNode.question}
              </h4>
              <div className="space-y-2">
                {currentNode.options.map((option, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    onClick={() => handleOption(option)}
                    className="group flex w-full items-center gap-3 rounded-lg border border-border bg-surface-raised px-4 py-3 text-left text-sm text-foreground transition-all hover:border-accent-cyan hover:shadow-[0_0_8px_rgba(0,240,255,0.15)]"
                  >
                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-muted text-[10px] font-bold text-muted transition-colors group-hover:border-accent-cyan group-hover:text-accent-cyan">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {option.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
