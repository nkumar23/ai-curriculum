"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { getDomain } from "@/lib/curriculum";
import { domainColors } from "@/components/themes";
import Sidebar from "@/components/course/Sidebar";
import { useSidebar } from "@/components/course/SidebarProvider";
import { getModuleProgress, getDomainProgress, markModuleStarted } from "@/lib/progress";
import { useEffect, useState } from "react";

export default function DomainPage() {
  const params = useParams();
  const domainId = Number(params.id);
  const domain = getDomain(domainId);
  const { isOpen, isMobile } = useSidebar();
  const [mounted, setMounted] = useState(false);
  const [domainProg, setDomainProg] = useState({ completed: 0, total: 0, percent: 0 });

  useEffect(() => {
    setMounted(true);
    setDomainProg(getDomainProgress(domainId));
  }, [domainId]);

  if (!domain) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className={`flex-1 transition-all duration-300 ${isOpen && !isMobile ? "ml-[280px]" : "ml-0"} flex items-center justify-center`}>
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Domain not found</h1>
            <Link href="/" className="text-accent-cyan hover:underline">Back to hub</Link>
          </div>
        </main>
      </div>
    );
  }

  const color = domainColors[domain.id];

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className={`flex-1 transition-all duration-300 ${isOpen && !isMobile ? "ml-[280px]" : "ml-0"}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 pt-16 lg:pt-12">
          {/* Breadcrumb */}
          <div className="mb-8 text-sm text-muted">
            <Link href="/" className="hover:text-foreground transition-colors">Course Hub</Link>
            <span className="mx-2">→</span>
            <span style={{ color }}>{domain.title}</span>
          </div>

          {/* Domain Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="flex items-center gap-4 mb-4">
              <span className="text-4xl">{domain.icon}</span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider" style={{ color }}>
                  Domain {domain.id}
                </span>
                <h1 className="text-3xl font-bold">{domain.title}</h1>
              </div>
            </div>
            <p className="text-muted text-lg max-w-2xl">{domain.description}</p>

            {mounted && (
              <div className="mt-6 flex items-center gap-4">
                <div className="flex-1 max-w-xs h-2 rounded-full bg-surface-overlay overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${domainProg.percent}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <span className="text-sm font-mono" style={{ color }}>
                  {domainProg.completed}/{domainProg.total} modules
                </span>
              </div>
            )}
          </motion.div>

          {/* Module List */}
          <div className="space-y-4">
            {domain.modules.map((module, index) => {
              const moduleKey = module.id;
              const progress = mounted ? getModuleProgress(moduleKey) : null;
              const isCompleted = progress?.completed;
              const isStarted = progress?.started;

              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <Link
                    href={`/domain/${domainId}/${module.id}`}
                    onClick={() => markModuleStarted(moduleKey)}
                  >
                    <div
                      className="group p-6 rounded-xl bg-surface border border-border hover:border-opacity-60 transition-all duration-300 cursor-pointer"
                      style={{ borderColor: isCompleted ? `${color}66` : undefined }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {/* Status indicator */}
                            <div
                              className="w-3 h-3 rounded-full border-2 flex-shrink-0"
                              style={{
                                borderColor: color,
                                background: isCompleted ? color : isStarted ? `${color}44` : "transparent",
                              }}
                            />
                            <span className="text-xs font-mono" style={{ color }}>
                              Module {module.id}
                            </span>
                            <span className="text-xs text-muted">
                              {module.estimatedMinutes} min
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold mb-1 group-hover:text-foreground transition-colors">
                            {module.title}
                          </h3>
                          <p className="text-sm text-muted">{module.description}</p>

                          {/* Concept tags */}
                          <div className="mt-3 flex flex-wrap gap-2">
                            {module.concepts.slice(0, 4).map((concept) => (
                              <span
                                key={concept}
                                className="text-xs px-2 py-0.5 rounded-full bg-surface-overlay text-muted"
                              >
                                {concept}
                              </span>
                            ))}
                            {module.concepts.length > 4 && (
                              <span className="text-xs text-muted">
                                +{module.concepts.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className="text-lg opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                          style={{ color }}
                        >
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
