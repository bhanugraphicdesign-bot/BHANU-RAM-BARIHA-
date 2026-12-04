import type { EngineId, PlanTier, UsageState, UsageWindow } from "../types/project.ts";

const USAGE_KEY = "banaoai_usage_v1";
const FIVE_HOURS_MS = 5 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const PLAN_LIMITS: Record<
  PlanTier,
  { label: string; limit5h: number; limit7d: number; subtitle: string }
> = {
  free: {
    label: "Free",
    limit5h: 35,
    limit7d: 150,
    subtitle: "35 msgs / 5h · 150 msgs / 7d",
  },
  pro: {
    label: "Pro",
    limit5h: 150,
    limit7d: 750,
    subtitle: "150 msgs / 5h · 750 msgs / 7d",
  },
  business: {
    label: "Business",
    limit5h: 500,
    limit7d: 2500,
    subtitle: "500 msgs / 5h · 2,500 msgs / 7d",
  },
};

function createFreshUsage(now = Date.now()): UsageState {
  return {
    window5hStart: now,
    used5h: 0,
    window7dStart: now,
    used7d: 0,
    totalByEngine: {
      antigravity: 0,
      opencode: 0,
      codex: 0,
    },
  };
}

export function normalizeUsageWindows(state: UsageState, now = Date.now()): UsageState {
  let next = { ...state };
  if (now - next.window5hStart >= FIVE_HOURS_MS) {
    next.window5hStart = now;
    next.used5h = 0;
  }
  if (now - next.window7dStart >= SEVEN_DAYS_MS) {
    next.window7dStart = now;
    next.used7d = 0;
  }
  return next;
}

export function loadUsage(): UsageState {
  try {
    const raw = window.localStorage.getItem(USAGE_KEY);
    if (!raw) return createFreshUsage();
    const parsed = JSON.parse(raw) as Partial<UsageState>;
    const base = createFreshUsage();
    const merged: UsageState = {
      window5hStart:
        typeof parsed.window5hStart === "number"
          ? parsed.window5hStart
          : base.window5hStart,
      used5h: typeof parsed.used5h === "number" ? parsed.used5h : 0,
      window7dStart:
        typeof parsed.window7dStart === "number"
          ? parsed.window7dStart
          : base.window7dStart,
      used7d: typeof parsed.used7d === "number" ? parsed.used7d : 0,
      totalByEngine: {
        antigravity: parsed.totalByEngine?.antigravity ?? 0,
        opencode: parsed.totalByEngine?.opencode ?? 0,
        codex: parsed.totalByEngine?.codex ?? 0,
      },
    };
    return normalizeUsageWindows(merged);
  } catch {
    return createFreshUsage();
  }
}

export function saveUsage(state: UsageState): void {
  try {
    window.localStorage.setItem(USAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordMessageCredit(state: UsageState, engine: EngineId): UsageState {
  const normalized = normalizeUsageWindows(state);
  const next: UsageState = {
    ...normalized,
    used5h: normalized.used5h + 1,
    used7d: normalized.used7d + 1,
    totalByEngine: {
      ...normalized.totalByEngine,
      [engine]: (normalized.totalByEngine[engine] ?? 0) + 1,
    },
  };
  saveUsage(next);
  return next;
}

export interface WindowUsageMetrics {
  window: UsageWindow;
  used: number;
  limit: number;
  percentLeft: number;
  resetLabel: string;
  barColorClass: string;
  textColorClass: string;
}

function formatDuration(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalMin = Math.ceil(clamped / 60000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${Math.max(1, mins)}m`;
}

export function getWindowUsageMetrics(
  state: UsageState,
  planTier: PlanTier,
  windowType: UsageWindow,
  now = Date.now()
): WindowUsageMetrics {
  const normalized = normalizeUsageWindows(state, now);
  const plan = PLAN_LIMITS[planTier];
  const is5h = windowType === "5h";
  const limit = is5h ? plan.limit5h : plan.limit7d;
  const used = is5h ? normalized.used5h : normalized.used7d;
  const start = is5h ? normalized.window5hStart : normalized.window7dStart;
  const duration = is5h ? FIVE_HOURS_MS : SEVEN_DAYS_MS;

  const remaining = Math.max(0, limit - used);
  const percentLeft = Math.max(0, Math.min(100, Math.round((remaining / limit) * 100)));
  const remainingMs = Math.max(0, start + duration - now);

  let barColorClass = "bg-gradient-to-r from-emerald-400 to-green-500";
  let textColorClass = "text-emerald-700 dark:text-emerald-300";

  if (percentLeft < 10) {
    barColorClass = "bg-gradient-to-r from-red-500 to-rose-600";
    textColorClass = "text-red-600 dark:text-red-400";
  } else if (percentLeft < 30) {
    barColorClass = "bg-gradient-to-r from-amber-400 to-orange-500";
    textColorClass = "text-orange-600 dark:text-orange-300";
  }

  return {
    window: windowType,
    used,
    limit,
    percentLeft,
    resetLabel: formatDuration(remainingMs),
    barColorClass,
    textColorClass,
  };
}
