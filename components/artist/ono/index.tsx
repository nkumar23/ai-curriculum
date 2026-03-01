"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback } from "react";

// ---------- Types ----------

interface InstructionPieceProps {
  instruction: string;
  subtext?: string;
  className?: string;
}

interface ParticipationPromptProps {
  prompt: string;
  children: React.ReactNode;
  className?: string;
}

interface ReflectionSpaceProps {
  text?: string;
  className?: string;
}

// ---------- InstructionPiece ----------

export function InstructionPiece({
  instruction,
  subtext,
  className = "",
}: InstructionPieceProps) {
  return (
    <motion.div
      className={`flex flex-col items-center justify-center text-center px-8 py-16 border border-border/40 rounded-lg ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      <p className="text-lg text-foreground tracking-wide leading-relaxed">
        {instruction}
      </p>
      {subtext && (
        <motion.p
          className="mt-4 text-sm text-muted italic"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          {subtext}
        </motion.p>
      )}
    </motion.div>
  );
}

// ---------- ParticipationPrompt ----------

export function ParticipationPrompt({
  prompt,
  children,
  className = "",
}: ParticipationPromptProps) {
  const [revealed, setRevealed] = useState(false);

  const reveal = useCallback(() => setRevealed(true), []);

  return (
    <div className={`flex flex-col items-center gap-6 py-10 ${className}`}>
      <motion.button
        onClick={reveal}
        className="text-center text-foreground/70 text-sm tracking-widest uppercase cursor-pointer hover:text-accent-green transition-colors"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        aria-expanded={revealed}
      >
        {prompt}
      </motion.button>

      <AnimatePresence>
        {revealed && (
          <motion.div
            className="w-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- ReflectionSpace ----------

export function ReflectionSpace({
  text,
  className = "",
}: ReflectionSpaceProps) {
  return (
    <motion.div
      className={`flex items-center justify-center py-28 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.4, ease: "easeOut" }}
      role="separator"
      aria-label="Reflection pause"
    >
      {text && (
        <p className="text-sm text-muted/60 italic tracking-wide text-center max-w-md">
          {text}
        </p>
      )}
    </motion.div>
  );
}
