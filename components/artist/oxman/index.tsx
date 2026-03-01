"use client";

import { motion } from "framer-motion";
import { useMemo, useState, useEffect } from "react";

// ---------- Types ----------

type Density = "low" | "med" | "high";

interface VoronoiPatternProps {
  className?: string;
  color?: string;
  density?: Density;
}

interface BioFormProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
}

interface MaterialGradientProps {
  children: React.ReactNode;
  from?: string;
  to?: string;
  className?: string;
}

// ---------- Helpers ----------

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateVoronoiCells(
  width: number,
  height: number,
  count: number,
  seed: number
) {
  const rand = seededRandom(seed);
  const points: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    points.push([rand() * width, rand() * height]);
  }

  // Build irregular polygons around each seed point (approximate Voronoi via offset)
  return points.map(([cx, cy], idx) => {
    const sides = 5 + Math.floor(rand() * 4); // 5-8 sides
    const baseRadius = Math.min(width, height) / (Math.sqrt(count) * 1.1);
    const verts: string[] = [];
    for (let s = 0; s < sides; s++) {
      const angle = (Math.PI * 2 * s) / sides + rand() * 0.6;
      const r = baseRadius * (0.6 + rand() * 0.5);
      verts.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
    }
    return { id: idx, points: verts.join(" "), cx, cy, delay: rand() * 4 };
  });
}

const densityMap: Record<Density, number> = { low: 12, med: 24, high: 44 };

// ---------- VoronoiPattern ----------

export function VoronoiPattern({
  className = "",
  color = "var(--accent-cyan)",
  density = "med",
}: VoronoiPatternProps) {
  const [mounted, setMounted] = useState(false);
  const cells = useMemo(
    () => generateVoronoiCells(400, 400, densityMap[density], 42),
    [density]
  );

  useEffect(() => setMounted(true), []);

  return (
    <svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden
    >
      <defs>
        <filter id="voronoi-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {mounted &&
        cells.map((cell) => (
          <motion.polygon
            key={cell.id}
            points={cell.points}
            fill="none"
            stroke={color}
            strokeWidth={0.6}
            filter="url(#voronoi-glow)"
            initial={{ opacity: 0.15 }}
            animate={{ opacity: [0.15, 0.45, 0.15] }}
            transition={{
              duration: 5 + cell.delay,
              repeat: Infinity,
              ease: "easeInOut",
              delay: cell.delay,
            }}
          />
        ))}
    </svg>
  );
}

// ---------- BioForm ----------

export function BioForm({
  children,
  className = "",
  accentColor = "var(--accent-cyan)",
}: BioFormProps) {
  return (
    <motion.div
      className={`relative rounded-2xl p-px overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Animated gradient border */}
      <motion.div
        className="absolute inset-0 rounded-2xl"
        style={{
          background: `conic-gradient(from 0deg, ${accentColor}, transparent, ${accentColor})`,
          opacity: 0.5,
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      />

      {/* Inner content */}
      <div className="relative rounded-2xl bg-surface p-6 z-10">
        {children}
      </div>
    </motion.div>
  );
}

// ---------- MaterialGradient ----------

export function MaterialGradient({
  children,
  from = "var(--accent-cyan)",
  to = "var(--accent-magenta)",
  className = "",
}: MaterialGradientProps) {
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="absolute inset-0 z-0"
        style={{
          background: `linear-gradient(135deg, ${from}, ${to})`,
          opacity: 0.12,
        }}
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
