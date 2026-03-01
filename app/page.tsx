"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { domains, suggestedSequence } from "@/lib/curriculum";
import { domainColors } from "@/components/themes";
import Sidebar from "@/components/course/Sidebar";
import ProgressTracker from "@/components/course/ProgressTracker";
import { useSidebar } from "@/components/course/SidebarProvider";
import { getDomainProgress } from "@/lib/progress";
import { useEffect, useState } from "react";

export default function CoursePage() {
  const { isOpen, isMobile } = useSidebar();
  const [mounted, setMounted] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<number, { completed: number; total: number; percent: number }>>({});

  useEffect(() => {
    setMounted(true);
    const map: typeof progressMap = {};
    domains.forEach((d) => {
      map[d.id] = getDomainProgress(d.id);
    });
    setProgressMap(map);
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className={`flex-1 transition-all duration-300 ${isOpen && !isMobile ? "ml-[280px]" : "ml-0"}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 pt-16 lg:pt-12">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h1 className="text-4xl font-bold mb-4 tracking-tight">
              AI Transformation Consulting
            </h1>
            <p className="text-lg text-muted max-w-2xl leading-relaxed">
              Build fluency across the technical and conceptual domains required to win and deliver
              AI business transformation engagements. Eight domains, forty+ concept areas, all interactive.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-muted">
              <span className="px-3 py-1 rounded-full border border-border">8 Domains</span>
              <span className="px-3 py-1 rounded-full border border-border">40+ Modules</span>
              <span className="px-3 py-1 rounded-full border border-border">No API Keys Required</span>
            </div>
          </motion.div>

          {/* Progress Overview */}
          {mounted && <ProgressTracker />}

          {/* Suggested Sequence Note */}
          <div className="mb-8 p-4 rounded-lg bg-surface-raised border border-border">
            <p className="text-sm text-muted">
              <span className="text-accent-amber font-medium">Suggested sequence: </span>
              {suggestedSequence.map((id, i) => {
                const d = domains.find((d) => d.id === id);
                return (
                  <span key={id}>
                    {d?.icon} D{id}
                    {i < suggestedSequence.length - 1 && " → "}
                  </span>
                );
              })}
            </p>
          </div>

          {/* Domain Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {domains.map((domain, index) => {
              const progress = progressMap[domain.id];
              const color = domainColors[domain.id];
              return (
                <motion.div
                  key={domain.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                >
                  <Link href={`/domain/${domain.id}`}>
                    <div
                      className="group relative p-6 rounded-xl bg-surface border border-border hover:border-opacity-60 transition-all duration-300 cursor-pointer overflow-hidden"
                      style={{ borderColor: `${color}33` }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = `${color}88`;
                        e.currentTarget.style.boxShadow = `0 0 30px ${color}15`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = `${color}33`;
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      {/* Organic accent line */}
                      <div
                        className="absolute top-0 left-0 right-0 h-[2px] opacity-40 group-hover:opacity-80 transition-opacity"
                        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
                      />

                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{domain.icon}</span>
                          <div>
                            <span className="text-xs font-mono uppercase tracking-wider" style={{ color }}>
                              Domain {domain.id}
                            </span>
                            <h2 className="text-lg font-semibold">{domain.title}</h2>
                          </div>
                        </div>
                        {mounted && progress && (
                          <span
                            className="text-xs font-mono px-2 py-1 rounded-full border"
                            style={{ color, borderColor: `${color}44` }}
                          >
                            {progress.percent}%
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-muted mb-4 line-clamp-2">{domain.description}</p>

                      <div className="flex items-center justify-between text-xs text-muted">
                        <span>{domain.modules.length} modules</span>
                        <span className="group-hover:translate-x-1 transition-transform" style={{ color }}>
                          →
                        </span>
                      </div>

                      {/* Progress bar */}
                      {mounted && progress && progress.percent > 0 && (
                        <div className="mt-3 h-1 rounded-full bg-surface-overlay overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${progress.percent}%`, background: color }}
                          />
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Footer note */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-16 text-center text-sm text-muted italic"
          >
            The goal is judgment, not encyclopedic knowledge. &quot;I can make a defensible decision,
            explain my reasoning, and know when to bring in a specialist.&quot;
          </motion.p>
        </div>
      </main>
    </div>
  );
}
