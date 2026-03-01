"use client";

import { motion } from "framer-motion";
import { domainColors, domainColorClasses } from "@/components/themes";

interface ModuleHeaderProps {
  domainId: number;
  moduleId: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  concepts: string[];
}

export default function ModuleHeader({
  domainId,
  moduleId,
  title,
  description,
  estimatedMinutes,
  concepts,
}: ModuleHeaderProps) {
  const color = domainColors[domainId] ?? "var(--accent-cyan)";
  const classes = domainColorClasses[domainId] ?? domainColorClasses[1];

  return (
    <motion.header
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mb-8"
    >
      {/* Domain badge */}
      <div className="mb-3 flex items-center gap-3">
        <span
          className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`,
            color: color,
          }}
        >
          Module {moduleId}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <circle cx="8" cy="8" r="6.5" />
            <path d="M8 4.5V8l2.5 1.5" />
          </svg>
          ~{estimatedMinutes} min
        </span>
      </div>

      {/* Title */}
      <h1 className="mb-3 text-3xl font-bold tracking-tight text-foreground">
        {title}
      </h1>

      {/* Description */}
      <p className="mb-5 max-w-2xl text-base leading-relaxed text-muted">
        {description}
      </p>

      {/* Concept tags */}
      <div className="flex flex-wrap gap-2">
        {concepts.map((concept) => (
          <motion.span
            key={concept}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center rounded-md border border-border bg-surface-raised px-2.5 py-1 text-xs text-muted"
          >
            {concept}
          </motion.span>
        ))}
      </div>

      {/* Divider line with accent color */}
      <div
        className="mt-6 h-px w-full"
        style={{
          background: `linear-gradient(to right, ${color}, transparent)`,
        }}
      />
    </motion.header>
  );
}
