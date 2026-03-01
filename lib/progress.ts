export interface ModuleProgress {
  started: boolean;
  completed: boolean;
  lastVisited: string;
  sectionsCompleted: string[];
}

export interface CourseProgress {
  modules: Record<string, ModuleProgress>;
  lastActive: string;
}

const STORAGE_KEY = "ai-curriculum-progress";

function isClient(): boolean {
  return typeof window !== "undefined";
}

function getDefaultModuleProgress(): ModuleProgress {
  return {
    started: false,
    completed: false,
    lastVisited: "",
    sectionsCompleted: [],
  };
}

function getDefaultProgress(): CourseProgress {
  return {
    modules: {},
    lastActive: new Date().toISOString(),
  };
}

function readProgress(): CourseProgress {
  if (!isClient()) return getDefaultProgress();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    return JSON.parse(raw) as CourseProgress;
  } catch {
    return getDefaultProgress();
  }
}

function writeProgress(progress: CourseProgress): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // localStorage may be full or unavailable
  }
}

export function getProgress(): CourseProgress {
  return readProgress();
}

export function markModuleStarted(moduleKey: string): void {
  const progress = readProgress();
  if (!progress.modules[moduleKey]) {
    progress.modules[moduleKey] = getDefaultModuleProgress();
  }
  progress.modules[moduleKey].started = true;
  progress.modules[moduleKey].lastVisited = new Date().toISOString();
  progress.lastActive = new Date().toISOString();
  writeProgress(progress);
}

export function markModuleCompleted(moduleKey: string): void {
  const progress = readProgress();
  if (!progress.modules[moduleKey]) {
    progress.modules[moduleKey] = getDefaultModuleProgress();
  }
  progress.modules[moduleKey].started = true;
  progress.modules[moduleKey].completed = true;
  progress.modules[moduleKey].lastVisited = new Date().toISOString();
  progress.lastActive = new Date().toISOString();
  writeProgress(progress);
}

export function markSectionCompleted(
  moduleKey: string,
  sectionId: string
): void {
  const progress = readProgress();
  if (!progress.modules[moduleKey]) {
    progress.modules[moduleKey] = getDefaultModuleProgress();
  }
  const mod = progress.modules[moduleKey];
  if (!mod.sectionsCompleted.includes(sectionId)) {
    mod.sectionsCompleted.push(sectionId);
  }
  mod.started = true;
  mod.lastVisited = new Date().toISOString();
  progress.lastActive = new Date().toISOString();
  writeProgress(progress);
}

export function getModuleProgress(moduleKey: string): ModuleProgress {
  const progress = readProgress();
  return progress.modules[moduleKey] ?? getDefaultModuleProgress();
}

export function getDomainProgress(domainId: number): {
  completed: number;
  total: number;
  percent: number;
} {
  // Import domains inline to avoid circular dependency issues at module level
  // We rely on the curriculum data to know how many modules exist per domain
  const progress = readProgress();
  const prefix = `${domainId}.`;

  // Count total modules for this domain from progress keys and known structure
  // We need to check all possible module keys for this domain
  const domainModuleKeys = Object.keys(progress.modules).filter((key) =>
    key.startsWith(prefix)
  );

  // Get total from curriculum data
  let total = 0;
  try {
    // Dynamic import would be async; instead we count based on known domain sizes
    const domainSizes: Record<number, number> = {
      1: 4,
      2: 4,
      3: 5,
      4: 5,
      5: 5,
      6: 5,
      7: 5,
      8: 6,
    };
    total = domainSizes[domainId] ?? 0;
  } catch {
    total = domainModuleKeys.length;
  }

  const completed = domainModuleKeys.filter(
    (key) => progress.modules[key]?.completed
  ).length;

  return {
    completed,
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function getOverallProgress(): {
  completed: number;
  total: number;
  percent: number;
} {
  const totalModules = 39; // sum of all modules across all 8 domains
  const progress = readProgress();
  const completed = Object.values(progress.modules).filter(
    (m) => m.completed
  ).length;

  return {
    completed,
    total: totalModules,
    percent: Math.round((completed / totalModules) * 100),
  };
}

export function resetProgress(): void {
  if (!isClient()) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // localStorage may be unavailable
  }
}
