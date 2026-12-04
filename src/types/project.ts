export type UILanguage = "en" | "hi" | "hinglish";
export type ThemeMode = "light" | "dark" | "auto";
export type ThemePreset =
  | "liquid-glass"
  | "nord"
  | "dracula"
  | "ocean"
  | "sunset"
  | "pure-white"
  | "amoled";
export type FontSizeLevel = "small" | "medium" | "large";
export type GlassBlurLevel = "low" | "medium" | "high";
export type DepthLevel = "low" | "medium" | "high";
export type AccentColorId =
  | "blue"
  | "indigo"
  | "violet"
  | "emerald"
  | "rose"
  | "amber"
  | "cyan";
export type PetCharacter = "robot" | "cat";
export type HomeWidgetId =
  | "greeting"
  | "suggestions"
  | "recentProjects"
  | "templates"
  | "usageMeter";
export type HomeDefaultTab = "home" | "projects" | "templates";
export type AgentRunMode = "cloud" | "byok";
export type EngineId = "antigravity" | "opencode" | "codex";
export type UsageWindow = "5h" | "7d";
export type PlanTier = "free" | "pro" | "business";
export type NavTab = "home" | "projects" | "templates" | "settings" | "usage" | "help";
export type SidebarFilter = "all" | "recent" | "starred";
export type WorkspaceTab = "chat" | "preview" | "code";
export type DeviceMode = "desktop" | "tablet" | "mobile";

export type AvatarIconKey =
  | "sparkles"
  | "utensils"
  | "store"
  | "briefcase"
  | "graduation"
  | "heart"
  | "dumbbell"
  | "coffee"
  | "stethoscope"
  | "globe";

export interface ModelOption {
  id: string;
  name: string;
  description: string;
  engine: EngineId;
  recommended?: boolean;
}

export interface ModelOverride {
  customName?: string;
  hidden?: boolean;
}

export interface ChatAttachment {
  id: string;
  name: string;
  mimeType: string;
  /** base64 string for images, UTF-8 text for code/text files */
  data: string;
  isImage: boolean;
}

export interface HtmlVersion {
  id: string;
  versionNumber: number;
  html: string;
  summary: string;
  prompt: string;
  createdAt: number;
}

export interface ProjectCheckpoint {
  id: string;
  versionNumber: number;
  label: string;
  html: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  versionId?: string;
  model?: string;
  engine?: EngineId;
  attachments?: ChatAttachment[];
  isError?: boolean;
  errorDetail?: string;
  retryPrompt?: string;
}

export interface Project {
  id: string;
  name: string;
  hasCustomName?: boolean;
  iconKey: AvatarIconKey;
  gradient: string;
  starred: boolean;
  unreadCount: number;
  createdAt: number;
  updatedAt: number;
  engine: EngineId;
  modelId: string;
  messages: ChatMessage[];
  versions: HtmlVersion[];
  checkpoints?: ProjectCheckpoint[];
  currentVersionIndex: number; // -1 when no HTML generated yet
}

export interface TrashedProject {
  project: Project;
  deletedAt: number;
}

export interface PreviewConsoleEntry {
  id: string;
  level: "log" | "info" | "warn" | "error";
  message: string;
  timestamp: number;
  projectName?: string;
}

export interface CustomPluginItem {
  id: string;
  name: string;
  description: string;
  instruction: string;
  enabled: boolean;
  builtIn?: boolean;
}

export interface SlashCommandItem {
  id: string;
  command: string;
  label: string;
  description: string;
  promptTemplate: string;
  enabled: boolean;
}

export interface PwaExportConfig {
  appName: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  iconEmoji: string;
  display: "standalone" | "fullscreen";
}

export interface AppSettings {
  theme: "light" | "dark"; // Resolved or legacy alias kept synced
  themeMode: ThemeMode;
  themePreset: ThemePreset;
  language: UILanguage;
  appearance: {
    fontSize: FontSizeLevel;
    glassBlur: GlassBlurLevel;
    depth3D: DepthLevel;
    animations: boolean;
    accentColor: AccentColorId;
  };
  pets: {
    enabled: boolean;
    character: PetCharacter;
  };
  homeScreen: {
    order: HomeWidgetId[];
    visible: Record<HomeWidgetId, boolean>;
    defaultTab: HomeDefaultTab;
  };
  filesStorage: {
    allowedTypes: {
      images: boolean;
      svg: boolean;
      code: boolean;
      text: boolean;
      json: boolean;
    };
    maxUploadMb: number;
  };
  stemDiagrams: boolean;
  agentRunMode: AgentRunMode;
  connectToPc: {
    enabled: boolean;
    pairingCode: string;
  };
  enabledAgents: Record<EngineId, boolean>;
  antigravityTemperature: number;
  jarvis: {
    enabled: boolean;
    voiceInput: boolean;
    spokenReplies: boolean;
    voiceLanguage: UILanguage;
    wakeWord: boolean;
  };
  plugins: CustomPluginItem[];
  slashCommands: SlashCommandItem[];
  checkpointsEnabled: boolean;
  pwaExport: PwaExportConfig;
  dataProtection: {
    warnBeforeDelete: boolean;
    warnBeforeLeave: boolean;
    trashRetentionDays: number;
  };
  defaultEngine: EngineId;
  defaultModels: Record<EngineId, string>;
  shownUsageWindow: UsageWindow;
  planTier: PlanTier;
  apiKeys: {
    openai: string;
    openrouter: string;
  };
  verifiedKeys: {
    openai: boolean;
    openrouter: boolean;
  };
  modelOverrides: Record<string, ModelOverride>;
}

export interface UsageState {
  window5hStart: number;
  used5h: number;
  window7dStart: number;
  used7d: number;
  totalByEngine: Record<EngineId, number>;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: "info" | "success" | "error";
}

export interface TemplateItem {
  id: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  categoryEn: string;
  categoryHi: string;
  promptEn: string;
  promptHi: string;
  iconKey: AvatarIconKey;
  gradient: string;
  isApp?: boolean;
}
