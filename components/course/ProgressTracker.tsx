"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { domains } from "@/lib/curriculum";
import {
  getOverallProgress,
  getDomainProgress,
} from "@/lib/progress";
import { domainColors } from "@/components/themes";

export default function ProgressTracker() {
  const [mounted, setMounted] = useState(false);
  const [overall, setOverall] = useState({ completed: 0, total: 39, percent: 0 });
  const [domainStats, setDomainStats] = useState<
    Array<{ id: number; title: string; completed: number; total: number; percent: number }>
  >([]);

  useEffect(() => {
    setMounted(true);
    const ov = getOverallProgress();
    setOverall(ov);
    setDomainStats(
      domains.map((d) => {
        const dp = getDomainProgress(d.id);
        return { id: d.id, title: d.title, ...dp };
      })
    );
  }, []);

  // SVG arc calculations
  const size = 120;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (overall.percent / 100) * circumference;

  if (!mounted) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="h-[120px] w-[120px] mx-auto mb-4 rounded-full bg-surface-raised animate-pulse" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <h3 className="mb-5 text-sm font-semibold uppercase tracking-widest text-muted">
        Course Progress
      </h3>

      {/* Animated ring */}
      <div className="mx-auto mb-6 flex items-center justify-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            className="-rotate-90"
          >
            {/* Background track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth={strokeWidth}
            />
            {/* Progress arc */}
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--accent-cyan)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-2xl font-bold text-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {overall.percent}%
            </motion.span>
            <span className="text-xs text-muted">
              {overall.completed}/{overall.total}
            </span>
          </div>
        </div>
      </div>

      {/* Domain progress bars */}
      <div className="space-y-3">
        {domainStats.map((ds, i) => {
          const color = domainColors[ds.id] ?? "var(--accent-cyan)";
          return (
            <div key={ds.id}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-xs text-muted truncate pr-2">
                  {ds.id}. {ds.title}
                </span>
                <span className="flex-shrink-0 text-xs text-muted">
                  {ds.completed}/{ds.total}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${ds.percent}%` }}
                  transition={{
                    duration: 0.8,
                    ease: "easeOut",
                    delay: 0.3 + i * 0.05,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
