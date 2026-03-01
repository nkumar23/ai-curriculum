"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback, useMemo } from "react";

// ---------- Types ----------

interface EmpathyCardProps {
  surface: string;
  depth: string;
  className?: string;
}

interface MemoProps {
  to: string;
  from: string;
  subject: string;
  date: string;
  children: React.ReactNode;
  className?: string;
}

interface CorporateSpeakProps {
  children: string;
  className?: string;
}

type ThemeParkVariant = "warning" | "attraction" | "info";

interface ThemeParkSignProps {
  title: string;
  subtitle?: string;
  variant?: ThemeParkVariant;
  className?: string;
}

// ---------- Constants ----------

const BUZZWORDS = new Set([
  "synergy",
  "leverage",
  "paradigm",
  "disrupt",
  "innovate",
  "optimize",
  "scalable",
  "pivot",
  "ecosystem",
  "bandwidth",
  "alignment",
  "stakeholder",
  "deliverable",
  "actionable",
  "holistic",
  "best-in-class",
  "world-class",
  "mission-critical",
  "move the needle",
  "circle back",
  "deep dive",
  "low-hanging fruit",
  "north star",
  "value-add",
  "thought leader",
  "game-changer",
  "bleeding edge",
  "core competency",
  "ROI",
  "KPI",
  "ideate",
  "operationalize",
  "productize",
  "solutioning",
  "net-net",
  "boil the ocean",
]);

const variantStyles: Record<
  ThemeParkVariant,
  { border: string; icon: string; accent: string }
> = {
  warning: {
    border: "border-accent-amber",
    icon: "\u26A0",
    accent: "text-accent-amber",
  },
  attraction: {
    border: "border-accent-magenta",
    icon: "\u2605",
    accent: "text-accent-magenta",
  },
  info: {
    border: "border-accent-cyan",
    icon: "\u2139",
    accent: "text-accent-cyan",
  },
};

// ---------- EmpathyCard ----------

export function EmpathyCard({
  surface,
  depth,
  className = "",
}: EmpathyCardProps) {
  const [flipped, setFlipped] = useState(false);

  const toggle = useCallback(() => setFlipped((prev) => !prev), []);

  return (
    <div
      className={`relative cursor-pointer ${className}`}
      style={{ perspective: "800px" }}
      onClick={toggle}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
      aria-label={flipped ? "Showing real meaning" : "Showing surface text"}
    >
      <motion.div
        className="relative w-full"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front - corporate surface */}
        <div
          className="px-6 py-5 bg-surface-raised border border-border rounded-lg"
          style={{ backfaceVisibility: "hidden" }}
        >
          <p className="text-sm text-foreground/80 font-mono">{surface}</p>
          <span className="block mt-2 text-[0.6rem] text-muted uppercase tracking-widest">
            click to reveal
          </span>
        </div>

        {/* Back - real meaning */}
        <div
          className="absolute inset-0 px-6 py-5 bg-surface-overlay border border-accent-green/30 rounded-lg"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <p className="text-sm text-accent-green">{depth}</p>
        </div>
      </motion.div>
    </div>
  );
}

// ---------- Memo ----------

export function Memo({
  to,
  from,
  subject,
  date,
  children,
  className = "",
}: MemoProps) {
  return (
    <motion.div
      className={`border border-border rounded-lg overflow-hidden bg-surface ${className}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border font-mono text-xs space-y-1 text-muted">
        <div>
          <span className="text-foreground/50 w-20 inline-block">TO:</span>
          <span className="text-foreground/80">{to}</span>
        </div>
        <div>
          <span className="text-foreground/50 w-20 inline-block">FROM:</span>
          <span className="text-foreground/80">{from}</span>
        </div>
        <div>
          <span className="text-foreground/50 w-20 inline-block">RE:</span>
          <span className="text-foreground/80">{subject}</span>
        </div>
        <div>
          <span className="text-foreground/50 w-20 inline-block">DATE:</span>
          <span className="text-foreground/80">{date}</span>
        </div>
      </div>

      {/* Rule */}
      <div className="h-px bg-border" />
      <div className="h-px bg-border mt-0.5" />

      {/* Body */}
      <div className="px-6 py-5 text-sm text-foreground/80 leading-relaxed">
        {children}
      </div>
    </motion.div>
  );
}

// ---------- CorporateSpeak ----------

export function CorporateSpeak({
  children,
  className = "",
}: CorporateSpeakProps) {
  const highlighted = useMemo(() => {
    // Build a regex matching all buzzwords (case-insensitive, word-boundary for multi-word)
    const escaped = Array.from(BUZZWORDS).map((w) =>
      w.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")
    );
    const pattern = new RegExp(`(${escaped.join("|")})`, "gi");

    const parts = children.split(pattern);

    return parts.map((part, i) => {
      if (BUZZWORDS.has(part.toLowerCase())) {
        return (
          <span
            key={i}
            className="text-accent-amber font-semibold underline decoration-accent-amber/40 underline-offset-2"
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  }, [children]);

  return (
    <span className={`text-foreground/80 ${className}`}>{highlighted}</span>
  );
}

// ---------- ThemeParkSign ----------

export function ThemeParkSign({
  title,
  subtitle,
  variant = "attraction",
  className = "",
}: ThemeParkSignProps) {
  const style = variantStyles[variant];

  return (
    <motion.div
      className={`border-2 ${style.border} rounded-lg px-8 py-6 text-center ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* Icon row */}
      <div className={`text-2xl mb-2 ${style.accent}`} aria-hidden>
        {style.icon}
      </div>

      {/* Title */}
      <h3
        className={`text-lg font-bold tracking-widest uppercase ${style.accent}`}
      >
        {title}
      </h3>

      {/* Subtitle */}
      {subtitle && (
        <p className="mt-1 text-xs text-muted tracking-wide">{subtitle}</p>
      )}

      {/* Bottom decorative border */}
      <div className={`mt-4 h-0.5 ${style.border} border-t`} />
    </motion.div>
  );
}
