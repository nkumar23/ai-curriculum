"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { domains } from "@/lib/curriculum";
import { getModuleProgress } from "@/lib/progress";
import { domainColors } from "@/components/themes";
import { useSidebar } from "./SidebarProvider";

interface SidebarProps {
  currentDomain?: number;
  currentModule?: string;
}

export default function Sidebar({ currentDomain, currentModule }: SidebarProps) {
  const pathname = usePathname();
  const { isOpen, isMobile, close, toggle } = useSidebar();
  const [expandedDomains, setExpandedDomains] = useState<Set<number>>(() => {
    const initial = new Set<number>();
    if (currentDomain) initial.add(currentDomain);
    return initial;
  });

  const toggleDomain = useCallback((id: number) => {
    setExpandedDomains((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleLinkClick = useCallback(() => {
    if (isMobile) close();
  }, [isMobile, close]);

  return (
    <>
      {/* Hamburger toggle — always visible when sidebar is closed, positioned top-left */}
      <button
        onClick={toggle}
        className={`fixed top-4 left-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-raised transition-all hover:border-accent-cyan ${
          isOpen && !isMobile ? "lg:hidden" : ""
        } ${isOpen && isMobile ? "hidden" : ""}`}
        aria-label="Toggle navigation"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" className="text-muted">
          <rect y="2" width="18" height="2" rx="1" />
          <rect y="8" width="18" height="2" rx="1" />
          <rect y="14" width="18" height="2" rx="1" />
        </svg>
      </button>

      {/* Backdrop overlay on mobile */}
      <AnimatePresence>
        {isOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={close}
          />
        )}
      </AnimatePresence>

      {/* Sidebar nav */}
      <nav
        className={`fixed left-0 top-0 z-50 flex h-screen w-[280px] flex-col border-r border-border bg-surface transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <Link href="/" className="block" onClick={handleLinkClick}>
            <h2 className="text-sm font-semibold uppercase tracking-widest text-muted">
              AI Curriculum
            </h2>
          </Link>
          {/* Close button inside sidebar on mobile */}
          {isMobile && (
            <button
              onClick={close}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-raised hover:text-foreground"
              aria-label="Close navigation"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          )}
        </div>

        {/* Domain/module list */}
        <div className="flex-1 overflow-y-auto py-2">
          {domains.map((domain) => {
            const isExpanded = expandedDomains.has(domain.id);
            const isDomainActive =
              currentDomain === domain.id ||
              pathname === `/domain/${domain.id}`;
            const color = domainColors[domain.id] ?? "var(--accent-cyan)";

            return (
              <div key={domain.id} className="mb-1">
                <button
                  onClick={() => toggleDomain(domain.id)}
                  className={`group flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors hover:bg-surface-raised ${
                    isDomainActive ? "bg-surface-raised" : ""
                  }`}
                >
                  <span
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded text-xs font-bold"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`,
                      color: color,
                    }}
                  >
                    {domain.id}
                  </span>
                  <span
                    className={`flex-1 text-sm font-medium transition-colors ${
                      isDomainActive ? "text-foreground" : "text-muted group-hover:text-foreground"
                    }`}
                  >
                    {domain.title}
                  </span>
                  <motion.svg
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="h-4 w-4 flex-shrink-0 text-muted"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                      clipRule="evenodd"
                    />
                  </motion.svg>
                </button>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="py-1">
                        {domain.modules.map((mod) => {
                          const moduleProgress = getModuleProgress(mod.id);
                          const isModuleActive =
                            currentModule === mod.id ||
                            pathname === `/domain/${domain.id}/${mod.id}`;

                          return (
                            <Link
                              key={mod.id}
                              href={`/domain/${domain.id}/${mod.id}`}
                              onClick={handleLinkClick}
                              className={`group flex items-center gap-3 px-5 py-2 pl-9 transition-colors hover:bg-surface-raised ${
                                isModuleActive ? "bg-surface-raised" : ""
                              }`}
                            >
                              <span
                                className={`flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border transition-colors ${
                                  moduleProgress.completed
                                    ? "border-transparent"
                                    : moduleProgress.started
                                    ? "border-current"
                                    : "border-muted"
                                }`}
                                style={
                                  moduleProgress.completed
                                    ? { backgroundColor: color }
                                    : moduleProgress.started
                                    ? { color: color }
                                    : undefined
                                }
                              >
                                {moduleProgress.completed && (
                                  <svg
                                    className="h-2.5 w-2.5 text-background"
                                    viewBox="0 0 12 12"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2.5}
                                  >
                                    <path d="M2 6l3 3 5-5" />
                                  </svg>
                                )}
                                {moduleProgress.started && !moduleProgress.completed && (
                                  <span
                                    className="block h-1.5 w-1.5 rounded-full"
                                    style={{ backgroundColor: color }}
                                  />
                                )}
                              </span>

                              <span
                                className={`flex-1 text-xs transition-colors ${
                                  isModuleActive
                                    ? "font-medium text-foreground"
                                    : "text-muted group-hover:text-foreground"
                                }`}
                                style={isModuleActive ? { color } : undefined}
                              >
                                {mod.id} {mod.title}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </nav>
    </>
  );
}
