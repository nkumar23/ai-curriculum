"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback } from "react";

// ---------- Types ----------

interface DenseTextProps {
  children: React.ReactNode;
  className?: string;
}

interface FootnoteProps {
  id: number;
  children: React.ReactNode;
}

interface DualColumnProps {
  main: React.ReactNode;
  aside: React.ReactNode;
  className?: string;
}

interface IntrusionToggleProps {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

// ---------- DenseText ----------

export function DenseText({ children, className = "" }: DenseTextProps) {
  return (
    <div
      className={`font-mono text-sm leading-tight text-muted tracking-tight ${className}`}
    >
      {children}
    </div>
  );
}

// ---------- Footnote ----------

export function Footnote({ id, children }: FootnoteProps) {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  return (
    <span className="inline">
      <button
        onClick={toggle}
        className="inline-flex items-center justify-center text-accent-cyan cursor-pointer align-super text-[0.65em] font-bold leading-none hover:text-accent-magenta transition-colors"
        aria-expanded={open}
        aria-label={`Footnote ${id}`}
      >
        [{id}]
      </button>

      <AnimatePresence>
        {open && (
          <motion.span
            className="inline-block ml-1 px-2 py-1 text-xs bg-surface-raised border border-border rounded text-foreground/80 align-baseline"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.2 }}
            style={{ transformOrigin: "top" }}
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

// ---------- DualColumn ----------

export function DualColumn({ main, aside, className = "" }: DualColumnProps) {
  return (
    <div className={`flex gap-0 ${className}`}>
      {/* Main column */}
      <div className="w-[65%] pr-6">{main}</div>

      {/* Divider */}
      <div className="w-px bg-border shrink-0" />

      {/* Aside column */}
      <div className="w-[35%] pl-6 text-sm text-muted">{aside}</div>
    </div>
  );
}

// ---------- IntrusionToggle ----------

export function IntrusionToggle({
  label,
  children,
  defaultOpen = false,
}: IntrusionToggleProps) {
  const [open, setOpen] = useState(defaultOpen);

  const toggle = useCallback(() => setOpen((prev) => !prev), []);

  return (
    <div className="border-l-2 border-accent-violet/40 pl-4 my-4">
      <button
        onClick={toggle}
        className="flex items-center gap-2 text-xs font-mono text-accent-violet hover:text-accent-violet/80 transition-colors cursor-pointer"
        aria-expanded={open}
      >
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.15 }}
          className="inline-block"
        >
          &#9654;
        </motion.span>
        {label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pt-3 text-sm text-foreground/70">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
