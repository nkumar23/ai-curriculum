"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { getDomain, getModule, domains } from "@/lib/curriculum";
import Sidebar from "@/components/course/Sidebar";
import ModuleHeader from "@/components/course/ModuleHeader";
import { useSidebar } from "@/components/course/SidebarProvider";
import { markModuleStarted, markModuleCompleted } from "@/lib/progress";
import { domainColors } from "@/components/themes";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Domain 1 module content
import { Module11Content } from "@/content/domain-1/module-1-1";
import { Module12Content } from "@/content/domain-1/module-1-2";
import { Module13Content } from "@/content/domain-1/module-1-3";
import { Module14Content } from "@/content/domain-1/module-1-4";

// Domain 2 module content
import { Module21Content } from "@/content/domain-2/module-2-1";
import { Module22Content } from "@/content/domain-2/module-2-2";
import { Module23Content } from "@/content/domain-2/module-2-3";
import { Module24Content } from "@/content/domain-2/module-2-4";

// Domain 3 module content
import { Module31Content } from "@/content/domain-3/module-3-1";

function getModuleContent(domainId: number, moduleId: string) {
  const key = `${domainId}-${moduleId}`;
  const contentMap: Record<string, React.ComponentType> = {
    "1-1.1": Module11Content,
    "1-1.2": Module12Content,
    "1-1.3": Module13Content,
    "1-1.4": Module14Content,
    "2-2.1": Module21Content,
    "2-2.2": Module22Content,
    "2-2.3": Module23Content,
    "2-2.4": Module24Content,
    "3-3.1": Module31Content,
  };
  return contentMap[key] || null;
}

export default function ModulePage() {
  const params = useParams();
  const domainId = Number(params.id);
  const moduleId = params.module as string;
  const domain = getDomain(domainId);
  const module = domain ? getModule(domainId, moduleId) : undefined;
  const { isOpen, isMobile } = useSidebar();
  const [mounted, setMounted] = useState(false);

  const moduleKey = moduleId;

  useEffect(() => {
    setMounted(true);
    markModuleStarted(moduleKey);
  }, [moduleKey]);

  if (!domain || !module) {
    return (
      <div className="flex min-h-screen">
        <Sidebar />
        <main className={`flex-1 transition-all duration-300 ${isOpen && !isMobile ? "ml-[280px]" : "ml-0"} flex items-center justify-center`}>
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Module not found</h1>
            <Link href="/" className="text-accent-cyan hover:underline">Back to hub</Link>
          </div>
        </main>
      </div>
    );
  }

  const color = domainColors[domain.id];
  const ContentComponent = getModuleContent(domainId, moduleId);

  // Find prev/next modules
  const moduleIndex = domain.modules.findIndex((m) => m.id === moduleId);
  const prevModule = moduleIndex > 0 ? domain.modules[moduleIndex - 1] : null;
  const nextModule = moduleIndex < domain.modules.length - 1 ? domain.modules[moduleIndex + 1] : null;
  const nextDomain = !nextModule ? domains.find((d) => d.id === domainId + 1) : null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className={`flex-1 transition-all duration-300 ${isOpen && !isMobile ? "ml-[280px]" : "ml-0"}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 pt-16 lg:pt-12">
          {/* Breadcrumb */}
          <div className="mb-8 text-sm text-muted">
            <Link href="/" className="hover:text-foreground transition-colors">Hub</Link>
            <span className="mx-2">→</span>
            <Link href={`/domain/${domainId}`} className="hover:text-foreground transition-colors">
              {domain.title}
            </Link>
            <span className="mx-2">→</span>
            <span style={{ color }}>Module {module.id}</span>
          </div>

          <ModuleHeader
            domainId={domainId}
            moduleId={module.id}
            title={module.title}
            description={module.description}
            estimatedMinutes={module.estimatedMinutes}
            concepts={module.concepts}
          />

          {/* Module Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mt-12"
          >
            {ContentComponent ? (
              <ContentComponent />
            ) : (
              <div className="text-center py-20 text-muted">
                <div className="text-4xl mb-4">🚧</div>
                <h3 className="text-xl font-semibold mb-2">Content Coming Soon</h3>
                <p className="text-sm">
                  This module is part of a future phase. Domain 1 is fully built as the template.
                </p>
              </div>
            )}
          </motion.div>

          {/* Mark Complete + Navigation */}
          <div className="mt-16 pt-8 border-t border-border">
            {mounted && (
              <button
                onClick={() => markModuleCompleted(moduleKey)}
                className="mb-8 px-6 py-3 rounded-lg font-medium transition-all duration-300 border"
                style={{
                  borderColor: `${color}66`,
                  color,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${color}22`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                Mark as Complete ✓
              </button>
            )}

            <div className="flex items-center justify-between">
              {prevModule ? (
                <Link
                  href={`/domain/${domainId}/${prevModule.id}`}
                  className="text-sm text-muted hover:text-foreground transition-colors"
                >
                  ← {prevModule.title}
                </Link>
              ) : (
                <Link href={`/domain/${domainId}`} className="text-sm text-muted hover:text-foreground transition-colors">
                  ← Back to {domain.title}
                </Link>
              )}
              {nextModule ? (
                <Link
                  href={`/domain/${domainId}/${nextModule.id}`}
                  className="text-sm font-medium transition-colors"
                  style={{ color }}
                >
                  {nextModule.title} →
                </Link>
              ) : nextDomain ? (
                <Link
                  href={`/domain/${nextDomain.id}`}
                  className="text-sm font-medium transition-colors"
                  style={{ color: domainColors[nextDomain.id] }}
                >
                  Next Domain: {nextDomain.title} →
                </Link>
              ) : (
                <span className="text-sm text-muted">Final module 🎉</span>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
