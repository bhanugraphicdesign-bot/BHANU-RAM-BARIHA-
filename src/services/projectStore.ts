import type {
  AppSettings,
  AvatarIconKey,
  ChatMessage,
  EngineId,
  ModelOption,
  Project,
  TrashedProject,
  UILanguage,
} from "../types/project.ts";
import { DEFAULT_MODELS_BY_ENGINE, getDefaultModelId } from "../data/engines.ts";
import {
  DEFAULT_HOME_WIDGETS,
  DEFAULT_PLUGINS,
  DEFAULT_SLASH_COMMANDS,
} from "../data/settingsDefaults.ts";

const PROJECTS_KEY = "banaoai_projects_v1";
const SETTINGS_V1_KEY = "banaoai_settings_v1";
const SETTINGS_KEY = "banaoai_settings_v2";
const MODELS_CACHE_KEY = "banaoai_models_cache_v1";
const TRASH_KEY = "banaoai_trash_v1";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export const AVATAR_GRADIENTS = [
  "from-sky-400 via-blue-500 to-indigo-600",
  "from-orange-400 via-amber-500 to-rose-500",
  "from-emerald-400 via-teal-500 to-cyan-600",
  "from-violet-400 via-purple-500 to-indigo-600",
  "from-rose-400 via-pink-500 to-fuchsia-600",
  "from-cyan-400 via-sky-500 to-blue-600",
];

export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function generatePairingCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${String(num).slice(0, 3)}-${String(num).slice(3)}`;
}

export function inferProjectMeta(text: string): {
  iconKey: AvatarIconKey;
  gradient: string;
} {
  const lower = text.toLowerCase();
  if (/restaurant|cafe|food|hotel|dhaba|bakery|pizza|biryani|रेस्टोरेंट|कैफ़े/.test(lower)) {
    return {
      iconKey: lower.includes("cafe") || lower.includes("coffee") ? "coffee" : "utensils",
      gradient: "from-orange-400 via-amber-500 to-rose-500",
    };
  }
  if (/dukaan|shop|store|ecommerce|mart|boutique|दुकान|स्टोर/.test(lower)) {
    return {
      iconKey: "store",
      gradient: "from-sky-400 via-blue-500 to-indigo-600",
    };
  }
  if (/coaching|school|academy|institute|tuition|course|कोचिंग|शिक्षा/.test(lower)) {
    return {
      iconKey: "graduation",
      gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    };
  }
  if (/wedding|shaadi|shadi|invite|marriage|शादी|निमंत्रण/.test(lower)) {
    return {
      iconKey: "heart",
      gradient: "from-rose-400 via-pink-500 to-fuchsia-600",
    };
  }
  if (/portfolio|resume|cv|designer|developer|photographer|पोर्टफोलियो/.test(lower)) {
    return {
      iconKey: "briefcase",
      gradient: "from-violet-400 via-purple-500 to-indigo-600",
    };
  }
  if (/gym|fitness|yoga|workout|जिम|फिटनेस/.test(lower)) {
    return {
      iconKey: "dumbbell",
      gradient: "from-blue-500 via-indigo-500 to-slate-700",
    };
  }
  if (/clinic|hospital|doctor|dental|health|क्लिनिक|डॉक्टर/.test(lower)) {
    return {
      iconKey: "stethoscope",
      gradient: "from-cyan-400 via-sky-500 to-blue-600",
    };
  }
  return {
    iconKey: "sparkles",
    gradient: AVATAR_GRADIENTS[Math.floor(Math.random() * AVATAR_GRADIENTS.length)],
  };
}

export function deriveShortTitle(prompt: string, fallback = "New Website"): string {
  const cleaned = prompt
    .replace(/^\/\w+\s+/i, "")
    .replace(/^(please|build|create|make|ek|mujhe|banao|banana hai|i want to build|i need)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  const words = cleaned.split(" ").slice(0, 4).join(" ");
  const trimmed = words.replace(/[.,!?;:]+$/, "");
  if (!trimmed) return fallback;
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

const GENERIC_HTML_TITLES = new Set([
  "document",
  "home",
  "index",
  "untitled",
  "website",
  "my website",
  "new website",
  "web app",
  "app",
  "page",
]);

const NON_PROJECT_PROMPT_PATTERN =
  /[?؟]|^(hi|hello|hey|namaste|namaskar|नमस्ते|हाय|हेलो|तुम\s*कौन|आप\s*कौन|कौन\s*हो|who\s+are\s+you|who\s+made|what\s+is\s+your|आपकी\s*जानकारी|aapki\s*jankari|just\s+build|build\s+it|सीधा\s*बनाओ|sidha\s*banao|seedha\s*banao|bana\s*do)/i;

/**
 * Generates a short 2–4 word project name ONLY from a real website/app build:
 * prefers the generated HTML <title> tag, otherwise extracts from a non-question build prompt.
 */
export function deriveBuildProjectTitle(
  html: string,
  messages: ChatMessage[],
  fallback = "New Website"
): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1]) {
    const decoded = titleMatch[1]
      .replace(/&amp;/gi, "&")
      .replace(/&mdash;|&ndash;/gi, "-")
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const primarySegment = decoded.split(/\s*[|—–]\s*|\s+-\s+/)[0]?.trim() || "";
    const shortWords = primarySegment
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 4)
      .join(" ")
      .replace(/[.,!?;:]+$/, "");

    if (
      shortWords.length >= 2 &&
      !GENERIC_HTML_TITLES.has(shortWords.toLowerCase())
    ) {
      return shortWords;
    }
  }

  const userMsgs = messages.filter((m) => m.role === "user" && !m.isError);
  for (let i = userMsgs.length - 1; i >= 0; i--) {
    const content = userMsgs[i].content.trim();
    if (!content || NON_PROJECT_PROMPT_PATTERN.test(content)) continue;
    const candidate = deriveShortTitle(content, "");
    if (candidate && candidate.length >= 2) {
      return candidate;
    }
  }

  return fallback;
}

export function createEmptyProject(overrides?: Partial<Project>): Project {
  const now = Date.now();
  const engine: EngineId = overrides?.engine ?? "antigravity";
  return {
    id: generateId("proj"),
    name: overrides?.name || "New Website",
    hasCustomName: overrides?.hasCustomName ?? false,
    iconKey: overrides?.iconKey || "sparkles",
    gradient:
      overrides?.gradient ||
      AVATAR_GRADIENTS[Math.floor(Math.random() * AVATAR_GRADIENTS.length)],
    starred: overrides?.starred ?? false,
    unreadCount: overrides?.unreadCount ?? 0,
    createdAt: now,
    updatedAt: now,
    engine,
    modelId: overrides?.modelId || getDefaultModelId(engine),
    messages: overrides?.messages || [],
    versions: overrides?.versions || [],
    checkpoints: overrides?.checkpoints || [],
    currentVersionIndex: overrides?.currentVersionIndex ?? -1,
  };
}

export function loadProjects(): Project[] {
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Partial<Project> & { id: string; name: string } =>
          Boolean(item && typeof item.id === "string" && typeof item.name === "string")
      )
      .map((item) => {
        const engine: EngineId =
          item.engine === "codex" || item.engine === "opencode"
            ? item.engine
            : "antigravity";
        return {
          id: item.id,
          name: item.name,
          hasCustomName:
            item.hasCustomName ??
            (item.name !== "New Website" &&
              item.name !== "नई वेबसाइट" &&
              item.name !== "New Chat" &&
              item.name !== "नई चैट" &&
              item.name !== "Nayi Chat"),
          iconKey: item.iconKey || "sparkles",
          gradient: item.gradient || AVATAR_GRADIENTS[0],
          starred: Boolean(item.starred),
          unreadCount: typeof item.unreadCount === "number" ? item.unreadCount : 0,
          createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
          updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : Date.now(),
          engine,
          modelId: item.modelId || getDefaultModelId(engine),
          messages: Array.isArray(item.messages) ? item.messages : [],
          versions: Array.isArray(item.versions) ? item.versions : [],
          checkpoints: Array.isArray(item.checkpoints) ? item.checkpoints : [],
          currentVersionIndex:
            typeof item.currentVersionIndex === "number"
              ? item.currentVersionIndex
              : -1,
        };
      });
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]): void {
  try {
    window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function loadTrash(retentionDays = 30): TrashedProject[] {
  try {
    const raw = window.localStorage.getItem(TRASH_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - Math.max(1, retentionDays) * 24 * 60 * 60 * 1000;
    const valid = parsed.filter(
      (item): item is TrashedProject =>
        Boolean(
          item &&
            item.project &&
            typeof item.project.id === "string" &&
            typeof item.deletedAt === "number" &&
            item.deletedAt > cutoff
        )
    );
    if (valid.length !== parsed.length) {
      saveTrash(valid);
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveTrash(items: TrashedProject[]): void {
  try {
    window.localStorage.setItem(TRASH_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

export function getDaysRemainingInTrash(
  deletedAt: number,
  retentionDays = 30
): number {
  const expiresAt = deletedAt + Math.max(1, retentionDays) * 24 * 60 * 60 * 1000;
  const remaining = Math.ceil((expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

export function getDefaultSettings(): AppSettings {
  return {
    theme: "light",
    themeMode: "light",
    themePreset: "liquid-glass",
    language: "en",
    appearance: {
      fontSize: "medium",
      glassBlur: "medium",
      depth3D: "high",
      animations: true,
      accentColor: "blue",
    },
    pets: {
      enabled: false,
      character: "robot",
    },
    homeScreen: {
      order: [...DEFAULT_HOME_WIDGETS],
      visible: {
        greeting: true,
        suggestions: true,
        recentProjects: true,
        templates: false,
        usageMeter: false,
      },
      defaultTab: "home",
    },
    filesStorage: {
      allowedTypes: {
        images: true,
        svg: true,
        code: true,
        text: true,
        json: true,
      },
      maxUploadMb: 4,
    },
    stemDiagrams: true,
    agentRunMode: "cloud",
    connectToPc: {
      enabled: false,
      pairingCode: generatePairingCode(),
    },
    enabledAgents: {
      antigravity: true,
      opencode: true,
      codex: true,
    },
    antigravityTemperature: 0.7,
    jarvis: {
      enabled: false,
      voiceInput: true,
      spokenReplies: true,
      voiceLanguage: "en",
      wakeWord: false,
    },
    plugins: DEFAULT_PLUGINS.map((p) => ({ ...p })),
    slashCommands: DEFAULT_SLASH_COMMANDS.map((c) => ({ ...c })),
    checkpointsEnabled: true,
    pwaExport: {
      appName: "My BHANU RAM BARIHA AI App",
      shortName: "BarihaAI",
      themeColor: "#3B82F6",
      backgroundColor: "#0D162B",
      iconEmoji: "🚀",
      display: "standalone",
    },
    dataProtection: {
      warnBeforeDelete: true,
      warnBeforeLeave: true,
      trashRetentionDays: 30,
    },
    defaultEngine: "antigravity",
    defaultModels: {
      antigravity: getDefaultModelId("antigravity"),
      opencode: getDefaultModelId("opencode"),
      codex: getDefaultModelId("codex"),
    },
    shownUsageWindow: "5h",
    planTier: "free",
    apiKeys: {
      openai: "",
      openrouter: "",
    },
    verifiedKeys: {
      openai: false,
      openrouter: false,
    },
    modelOverrides: {},
  };
}

function parseLanguage(val: unknown): UILanguage {
  if (val === "hi" || val === "hinglish") return val;
  return "en";
}

export function loadSettings(): AppSettings {
  const defaults = getDefaultSettings();
  try {
    const rawV2 = window.localStorage.getItem(SETTINGS_KEY);
    if (!rawV2) {
      // One-time migration from v1 preserving user's API keys, engine defaults, and language
      const rawV1 = window.localStorage.getItem(SETTINGS_V1_KEY);
      if (rawV1) {
        const v1 = JSON.parse(rawV1) as Partial<AppSettings>;
        const migrated: AppSettings = {
          ...defaults,
          language: parseLanguage(v1.language),
          defaultEngine:
            v1.defaultEngine === "codex" || v1.defaultEngine === "opencode"
              ? v1.defaultEngine
              : "antigravity",
          defaultModels: {
            antigravity:
              v1.defaultModels?.antigravity || defaults.defaultModels.antigravity,
            opencode: v1.defaultModels?.opencode || defaults.defaultModels.opencode,
            codex: v1.defaultModels?.codex || defaults.defaultModels.codex,
          },
          shownUsageWindow: v1.shownUsageWindow === "7d" ? "7d" : "5h",
          planTier:
            v1.planTier === "pro" || v1.planTier === "business"
              ? v1.planTier
              : "free",
          apiKeys: {
            openai: typeof v1.apiKeys?.openai === "string" ? v1.apiKeys.openai : "",
            openrouter:
              typeof v1.apiKeys?.openrouter === "string"
                ? v1.apiKeys.openrouter
                : "",
          },
          verifiedKeys: {
            openai: Boolean(v1.verifiedKeys?.openai),
            openrouter: Boolean(v1.verifiedKeys?.openrouter),
          },
          modelOverrides:
            v1.modelOverrides && typeof v1.modelOverrides === "object"
              ? v1.modelOverrides
              : {},
        };
        saveSettings(migrated);
        return migrated;
      }
      return defaults;
    }

    const parsed = JSON.parse(rawV2) as Partial<AppSettings>;
    const defaultEngine: EngineId =
      parsed.defaultEngine === "codex" || parsed.defaultEngine === "opencode"
        ? parsed.defaultEngine
        : "antigravity";

    const themeMode =
      parsed.themeMode === "light" ||
      parsed.themeMode === "dark" ||
      parsed.themeMode === "auto"
        ? parsed.themeMode
        : parsed.theme === "dark"
        ? "dark"
        : "light";

    const validOrder =
      Array.isArray(parsed.homeScreen?.order) &&
      parsed.homeScreen!.order.length === DEFAULT_HOME_WIDGETS.length
        ? parsed.homeScreen!.order
        : defaults.homeScreen.order;

    return {
      ...defaults,
      theme: themeMode === "light" ? "light" : "dark",
      themeMode,
      themePreset: parsed.themePreset || defaults.themePreset,
      language: parseLanguage(parsed.language),
      appearance: {
        ...defaults.appearance,
        ...(parsed.appearance || {}),
      },
      pets: {
        ...defaults.pets,
        ...(parsed.pets || {}),
      },
      homeScreen: {
        order: validOrder,
        visible: {
          ...defaults.homeScreen.visible,
          ...(parsed.homeScreen?.visible || {}),
        },
        defaultTab:
          parsed.homeScreen?.defaultTab === "projects" ||
          parsed.homeScreen?.defaultTab === "templates"
            ? parsed.homeScreen.defaultTab
            : "home",
      },
      filesStorage: {
        allowedTypes: {
          ...defaults.filesStorage.allowedTypes,
          ...(parsed.filesStorage?.allowedTypes || {}),
        },
        maxUploadMb:
          typeof parsed.filesStorage?.maxUploadMb === "number"
            ? Math.min(10, Math.max(1, parsed.filesStorage.maxUploadMb))
            : defaults.filesStorage.maxUploadMb,
      },
      stemDiagrams:
        typeof parsed.stemDiagrams === "boolean"
          ? parsed.stemDiagrams
          : defaults.stemDiagrams,
      agentRunMode: parsed.agentRunMode === "byok" ? "byok" : "cloud",
      connectToPc: {
        enabled: Boolean(parsed.connectToPc?.enabled),
        pairingCode:
          parsed.connectToPc?.pairingCode || defaults.connectToPc.pairingCode,
      },
      enabledAgents: {
        antigravity:
          typeof parsed.enabledAgents?.antigravity === "boolean"
            ? parsed.enabledAgents.antigravity
            : true,
        opencode:
          typeof parsed.enabledAgents?.opencode === "boolean"
            ? parsed.enabledAgents.opencode
            : true,
        codex:
          typeof parsed.enabledAgents?.codex === "boolean"
            ? parsed.enabledAgents.codex
            : true,
      },
      antigravityTemperature:
        typeof parsed.antigravityTemperature === "number"
          ? Math.min(1.5, Math.max(0, parsed.antigravityTemperature))
          : defaults.antigravityTemperature,
      jarvis: {
        ...defaults.jarvis,
        ...(parsed.jarvis || {}),
        voiceLanguage: parseLanguage(parsed.jarvis?.voiceLanguage),
      },
      plugins:
        Array.isArray(parsed.plugins) && parsed.plugins.length > 0
          ? parsed.plugins
          : defaults.plugins,
      slashCommands:
        Array.isArray(parsed.slashCommands) && parsed.slashCommands.length > 0
          ? parsed.slashCommands
          : defaults.slashCommands,
      checkpointsEnabled:
        typeof parsed.checkpointsEnabled === "boolean"
          ? parsed.checkpointsEnabled
          : defaults.checkpointsEnabled,
      pwaExport: {
        ...defaults.pwaExport,
        ...(parsed.pwaExport || {}),
      },
      dataProtection: {
        ...defaults.dataProtection,
        ...(parsed.dataProtection || {}),
      },
      defaultEngine,
      defaultModels: {
        antigravity:
          parsed.defaultModels?.antigravity || defaults.defaultModels.antigravity,
        opencode: parsed.defaultModels?.opencode || defaults.defaultModels.opencode,
        codex: parsed.defaultModels?.codex || defaults.defaultModels.codex,
      },
      shownUsageWindow: parsed.shownUsageWindow === "7d" ? "7d" : "5h",
      planTier:
        parsed.planTier === "pro" || parsed.planTier === "business"
          ? parsed.planTier
          : "free",
      apiKeys: {
        openai: typeof parsed.apiKeys?.openai === "string" ? parsed.apiKeys.openai : "",
        openrouter:
          typeof parsed.apiKeys?.openrouter === "string"
            ? parsed.apiKeys.openrouter
            : "",
      },
      verifiedKeys: {
        openai: Boolean(parsed.verifiedKeys?.openai),
        openrouter: Boolean(parsed.verifiedKeys?.openrouter),
      },
      modelOverrides:
        parsed.modelOverrides && typeof parsed.modelOverrides === "object"
          ? parsed.modelOverrides
          : {},
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors
  }
}

export function loadModelsCatalog(): Record<EngineId, ModelOption[]> {
  try {
    const raw = window.localStorage.getItem(MODELS_CACHE_KEY);
    if (!raw) return { ...DEFAULT_MODELS_BY_ENGINE };
    const parsed = JSON.parse(raw) as Partial<Record<EngineId, ModelOption[]>>;
    return {
      antigravity:
        Array.isArray(parsed.antigravity) && parsed.antigravity.length > 0
          ? parsed.antigravity
          : DEFAULT_MODELS_BY_ENGINE.antigravity,
      opencode:
        Array.isArray(parsed.opencode) && parsed.opencode.length > 0
          ? parsed.opencode.filter(
              (m) =>
                !m.id.toLowerCase().includes("anthropic") &&
                !m.id.toLowerCase().includes("claude")
            )
          : DEFAULT_MODELS_BY_ENGINE.opencode,
      codex:
        Array.isArray(parsed.codex) && parsed.codex.length > 0
          ? parsed.codex
          : DEFAULT_MODELS_BY_ENGINE.codex,
    };
  } catch {
    return { ...DEFAULT_MODELS_BY_ENGINE };
  }
}

export function saveModelsCatalog(catalog: Record<EngineId, ModelOption[]>): void {
  try {
    window.localStorage.setItem(MODELS_CACHE_KEY, JSON.stringify(catalog));
  } catch {
    // Ignore storage write errors
  }
}

export function clearLocalCache(): void {
  try {
    window.localStorage.removeItem(MODELS_CACHE_KEY);
  } catch {
    // Ignore
  }
}

export function getStorageStats(): {
  projectsBytes: number;
  trashBytes: number;
  settingsBytes: number;
  cacheBytes: number;
  totalBytes: number;
} {
  const byteSize = (key: string) => {
    try {
      const val = window.localStorage.getItem(key);
      return val ? new Blob([val]).size : 0;
    } catch {
      return 0;
    }
  };
  const projectsBytes = byteSize(PROJECTS_KEY);
  const trashBytes = byteSize(TRASH_KEY);
  const settingsBytes = byteSize(SETTINGS_KEY);
  const cacheBytes = byteSize(MODELS_CACHE_KEY) + byteSize("banaoai_usage_v1");
  return {
    projectsBytes,
    trashBytes,
    settingsBytes,
    cacheBytes,
    totalBytes: projectsBytes + trashBytes + settingsBytes + cacheBytes,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getApiKeyForEngine(
  settings: AppSettings,
  engine: EngineId
): string | undefined {
  if (engine === "codex") return settings.apiKeys.openai.trim() || undefined;
  if (engine === "opencode") return settings.apiKeys.openrouter.trim() || undefined;
  return undefined;
}

export function isEngineReady(settings: AppSettings, engine: EngineId): boolean {
  if (engine === "antigravity") return true;
  return Boolean(getApiKeyForEngine(settings, engine));
}

export function exportProjectsBackup(
  projects: Project[],
  settings?: AppSettings
): void {
  const payload = {
    app: "BHANU RAM BARIHA AI",
    version: "v1.0.0",
    exportedAt: new Date().toISOString(),
    projectCount: projects.length,
    projects,
    ...(settings
      ? {
          settings: {
            ...settings,
            // Never export raw secret API keys unless intentionally kept locally; mask for safety
            apiKeys: { openai: "", openrouter: "" },
          },
        }
      : {}),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bhanu-ram-bariha-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseBackupFile(rawJson: string): {
  projects: Project[];
  settings?: Partial<AppSettings>;
} {
  const parsed = JSON.parse(rawJson) as {
    app?: string;
    projects?: unknown;
    settings?: Partial<AppSettings>;
  };

  if (!parsed || !Array.isArray(parsed.projects)) {
    throw new Error("Invalid BHANU RAM BARIHA AI backup file: missing projects list.");
  }

  const projects: Project[] = parsed.projects
    .filter(
      (item): item is Partial<Project> & { id: string; name: string } =>
        Boolean(item && typeof item.id === "string" && typeof item.name === "string")
    )
    .map((item) => {
      const engine: EngineId =
        item.engine === "codex" || item.engine === "opencode"
          ? item.engine
          : "antigravity";
      return {
        id: item.id,
        name: item.name,
        hasCustomName: item.hasCustomName ?? true,
        iconKey: item.iconKey || "sparkles",
        gradient: item.gradient || AVATAR_GRADIENTS[0],
        starred: Boolean(item.starred),
        unreadCount: 0,
        createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : Date.now(),
        engine,
        modelId: item.modelId || getDefaultModelId(engine),
        messages: Array.isArray(item.messages) ? item.messages : [],
        versions: Array.isArray(item.versions) ? item.versions : [],
        checkpoints: Array.isArray(item.checkpoints) ? item.checkpoints : [],
        currentVersionIndex:
          typeof item.currentVersionIndex === "number"
            ? item.currentVersionIndex
            : -1,
      };
    });

  return {
    projects,
    settings:
      parsed.settings && typeof parsed.settings === "object"
        ? parsed.settings
        : undefined,
  };
}

export { THIRTY_DAYS_MS };
