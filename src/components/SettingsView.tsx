import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  ArrowLeft,
  Bot,
  ChevronRight,
  Cloud,
  Code2,
  Cpu,
  DownloadCloud,
  Github,
  Globe,
  HardDrive,
  History,
  Info,
  LayoutGrid,
  Mic,
  MonitorSmartphone,
  Palette,
  PawPrint,
  Puzzle,
  Search,
  ShieldCheck,
  Sigma,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Terminal,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import type {
  AppSettings,
  EngineId,
  ModelOption,
  PreviewConsoleEntry,
  Project,
  TrashedProject,
} from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { BANAOAI_VERSION, THEME_PRESETS } from "../data/settingsDefaults.ts";
import {
  formatBytes,
  getStorageStats,
  isEngineReady,
} from "../services/projectStore.ts";
import {
  AppearanceSubPage,
  FilesStorageSubPage,
  HomeScreenSubPage,
  LanguageSubPage,
  PetsSubPage,
  StemDiagramsSubPage,
  ThemesSubPage,
} from "./settings/SettingsSubPagesGeneral.tsx";
import {
  AgentsListSubPage,
  AntigravitySubPage,
  ConnectToPcSubPage,
  ExternalEngineSubPage,
  JarvisSubPage,
  WhereAgentsRunSubPage,
} from "./settings/SettingsSubPagesAgents.tsx";
import {
  AppExportSubPage,
  CheckpointsSubPage,
  ConsoleSubPage,
  CustomPluginsSubPage,
  DiagnosticsSubPage,
  GitHubSubPage,
  SlashCommandsSubPage,
} from "./settings/SettingsSubPagesTools.tsx";
import {
  AboutInfoSubPage,
  BackupsRestoreSubPage,
  DataLossProtectionSubPage,
  TroubleshootSubPage,
  UpdatesSubPage,
} from "./settings/SettingsSubPagesDataApp.tsx";

export type SettingsSubPageId =
  | "themes"
  | "language"
  | "appearance"
  | "pets"
  | "home-screen"
  | "files-storage"
  | "stem-diagrams"
  | "where-agents-run"
  | "connect-pc"
  | "agents"
  | "antigravity"
  | "opencode"
  | "codex"
  | "jarvis"
  | "plugins"
  | "slash-commands"
  | "checkpoints"
  | "console"
  | "github"
  | "app-export"
  | "diagnostics"
  | "backups"
  | "data-loss"
  | "updates"
  | "troubleshoot"
  | "about";

interface SettingsRowDef {
  id: SettingsSubPageId;
  label: string;
  value: string;
  statusDot?: "green" | "grey" | "red";
  icon: React.ReactNode;
  iconBg: string;
  keywords: string;
}

interface SettingsGroupDef {
  id: string;
  title: string;
  rows: SettingsRowDef[];
}

interface SettingsViewProps {
  projects: Project[];
  activeProject: Project | undefined;
  trash: TrashedProject[];
  consoleEntries: PreviewConsoleEntry[];
  settings: AppSettings;
  modelsCatalog: Record<EngineId, ModelOption[]>;
  focusEngineKey: EngineId | null;
  onUpdateSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onRefreshEngineModels: (engine: EngineId) => Promise<void>;
  onRestoreCheckpoint: (projectId: string, checkpointId: string) => void;
  onCreateManualCheckpoint: (projectId: string) => void;
  onClearConsole: () => void;
  onAddTestConsoleLog: () => void;
  onRestoreBackup: (data: {
    projects: Project[];
    settings?: Partial<AppSettings>;
  }) => void;
  onRestoreFromTrash: (projectId: string) => void;
  onDeleteFromTrashPermanently: (projectId: string) => void;
  onEmptyTrash: () => void;
  onResetSettings: () => void;
  onClearChatHistory: () => void;
  onClearCache: () => void;
  onCloseSettings: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  t: TranslationStrings;
}

export function SettingsView({
  projects,
  activeProject,
  trash,
  consoleEntries,
  settings,
  modelsCatalog,
  focusEngineKey,
  onUpdateSettings,
  onRefreshEngineModels,
  onRestoreCheckpoint,
  onCreateManualCheckpoint,
  onClearConsole,
  onAddTestConsoleLog,
  onRestoreBackup,
  onRestoreFromTrash,
  onDeleteFromTrashPermanently,
  onEmptyTrash,
  onResetSettings,
  onClearChatHistory,
  onClearCache,
  onCloseSettings,
  onToast,
  t,
}: SettingsViewProps) {
  const [activeSubPage, setActiveSubPage] = useState<SettingsSubPageId | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (focusEngineKey === "codex" || focusEngineKey === "opencode") {
      setActiveSubPage(focusEngineKey);
    }
  }, [focusEngineKey]);

  const activeThemeName =
    THEME_PRESETS.find((p) => p.id === settings.themePreset)?.name ??
    "Liquid Glass";

  const languageDisplay =
    settings.language === "hi"
      ? "Hindi"
      : settings.language === "hinglish"
      ? "Hinglish"
      : "English";

  const appearanceDisplay =
    settings.themeMode === "auto"
      ? "Auto"
      : settings.themeMode === "dark"
      ? "Dark"
      : "Light";

  const enabledAgentCount = (
    ["antigravity", "opencode", "codex"] as EngineId[]
  ).filter((id) => settings.enabledAgents[id]).length;

  const openCodeReady = isEngineReady(settings, "opencode");
  const codexReady = isEngineReady(settings, "codex");
  const storageStats = getStorageStats();
  const enabledPluginsCount = settings.plugins.filter((p) => p.enabled).length;
  const enabledSlashCount = settings.slashCommands.filter((c) => c.enabled).length;
  const errorLogsCount = consoleEntries.filter((e) => e.level === "error").length;

  const groups: SettingsGroupDef[] = useMemo(
    () => [
      {
        id: "general",
        title: "GENERAL",
        rows: [
          {
            id: "themes",
            label: "Themes",
            value: activeThemeName,
            icon: <Palette size={17} strokeWidth={2.2} />,
            iconBg: "from-violet-400 via-purple-500 to-indigo-600",
            keywords:
              "themes liquid glass nord dracula ocean sunset pure white amoled black color",
          },
          {
            id: "language",
            label: "Language",
            value: languageDisplay,
            icon: <Globe size={17} strokeWidth={2.2} />,
            iconBg: "from-sky-400 via-blue-500 to-indigo-600",
            keywords: "language english hindi hinglish bhasha translation",
          },
          {
            id: "appearance",
            label: "Appearance",
            value: appearanceDisplay,
            icon: <SlidersHorizontal size={17} strokeWidth={2.2} />,
            iconBg: "from-indigo-400 via-blue-500 to-cyan-600",
            keywords:
              "appearance dark light auto font size blur 3d depth animations accent colour",
          },
          {
            id: "pets",
            label: "Pets",
            value: settings.pets.enabled
              ? settings.pets.character === "robot"
                ? "On · Robot"
                : "On · Cat"
              : "Off",
            icon: <PawPrint size={17} strokeWidth={2.2} />,
            iconBg: "from-amber-400 via-orange-500 to-rose-500",
            keywords: "pets mascot robot cat barihabot mochi corner animated",
          },
          {
            id: "home-screen",
            label: "Home screen",
            value:
              settings.homeScreen.defaultTab === "projects"
                ? "Projects"
                : settings.homeScreen.defaultTab === "templates"
                ? "Templates"
                : "Chat",
            icon: <LayoutGrid size={17} strokeWidth={2.2} />,
            iconBg: "from-emerald-400 via-teal-500 to-cyan-600",
            keywords:
              "home screen greeting suggestion chips recent projects templates usage meter reorder",
          },
          {
            id: "files-storage",
            label: "Files & storage",
            value: formatBytes(storageStats.totalBytes),
            icon: <HardDrive size={17} strokeWidth={2.2} />,
            iconBg: "from-slate-400 via-slate-500 to-slate-700",
            keywords: "files storage upload types max size cache localstorage",
          },
          {
            id: "stem-diagrams",
            label: "STEM & diagrams",
            value: settings.stemDiagrams ? "On" : "Off",
            icon: <Sigma size={17} strokeWidth={2.2} />,
            iconBg: "from-fuchsia-400 via-pink-500 to-rose-600",
            keywords: "stem math katex mermaid diagrams charts latex",
          },
        ],
      },
      {
        id: "ai-agents",
        title: "AI AGENTS",
        rows: [
          {
            id: "where-agents-run",
            label: "Where agents run",
            value:
              settings.agentRunMode === "byok"
                ? "Own API keys"
                : "BHANU RAM BARIHA AI Cloud",
            icon: <Cloud size={17} strokeWidth={2.2} />,
            iconBg: "from-sky-400 via-cyan-500 to-blue-600",
            keywords: "where agents run cloud api keys server local",
          },
          {
            id: "connect-pc",
            label: "Connect to PC",
            value: settings.connectToPc.enabled ? "On" : "Off",
            icon: <MonitorSmartphone size={17} strokeWidth={2.2} />,
            iconBg: "from-teal-400 via-emerald-500 to-green-600",
            keywords: "connect pc desktop qr code pairing link browser sync",
          },
          {
            id: "agents",
            label: "Agents",
            value: `${enabledAgentCount} agents`,
            icon: <Bot size={17} strokeWidth={2.2} />,
            iconBg: "from-blue-400 via-indigo-500 to-violet-600",
            keywords: "agents antigravity opencode codex enable disable default",
          },
          {
            id: "antigravity",
            label: "Antigravity",
            value: "Ready",
            statusDot: "green",
            icon: <Sparkles size={17} strokeWidth={2.2} />,
            iconBg: "from-blue-400 via-blue-500 to-indigo-600",
            keywords: "antigravity gemini google model temperature ready",
          },
          {
            id: "opencode",
            label: "OpenCode",
            value: openCodeReady ? "Ready" : "Not set",
            statusDot: openCodeReady ? "green" : "grey",
            icon: <Code2 size={17} strokeWidth={2.2} />,
            iconBg: "from-emerald-400 via-green-500 to-teal-600",
            keywords: "opencode openrouter api key deepseek qwen llama models",
          },
          {
            id: "codex",
            label: "Codex",
            value: codexReady ? "Ready" : "Not set",
            statusDot: codexReady ? "green" : "grey",
            icon: <Cpu size={17} strokeWidth={2.2} />,
            iconBg: "from-cyan-400 via-sky-500 to-blue-600",
            keywords: "codex openai gpt api key models",
          },
          {
            id: "jarvis",
            label: "Jarvis (voice assistant)",
            value: settings.jarvis.enabled ? "On" : "Off",
            icon: <Mic size={17} strokeWidth={2.2} />,
            iconBg: "from-rose-400 via-pink-500 to-purple-600",
            keywords:
              "jarvis voice assistant speech hindi english wake word hey bhanu ram bariha ai",
          },
        ],
      },
      {
        id: "building-tools",
        title: "BUILDING TOOLS",
        rows: [
          {
            id: "plugins",
            label: "Custom Plugins",
            value: `${enabledPluginsCount} active`,
            icon: <Puzzle size={17} strokeWidth={2.2} />,
            iconBg: "from-orange-400 via-amber-500 to-yellow-600",
            keywords:
              "custom plugins blocks whatsapp razorpay google maps contact form gallery",
          },
          {
            id: "slash-commands",
            label: "Slash Commands",
            value: `${enabledSlashCount} commands`,
            icon: <Zap size={17} strokeWidth={2.2} />,
            iconBg: "from-yellow-400 via-amber-500 to-orange-600",
            keywords:
              "slash commands /website /app /landing /store /fix /mobile /seo /dark",
          },
          {
            id: "checkpoints",
            label: "Project checkpoints",
            value: settings.checkpointsEnabled ? "On" : "Off",
            icon: <History size={17} strokeWidth={2.2} />,
            iconBg: "from-indigo-400 via-violet-500 to-purple-600",
            keywords: "project checkpoints restore point history undo auto-save",
          },
          {
            id: "console",
            label: "Console",
            value:
              errorLogsCount > 0
                ? `${errorLogsCount} errors`
                : `${consoleEntries.length} logs`,
            statusDot: errorLogsCount > 0 ? "red" : undefined,
            icon: <Terminal size={17} strokeWidth={2.2} />,
            iconBg: "from-slate-600 via-slate-700 to-slate-900",
            keywords: "console terminal logs errors warnings preview iframe",
          },
          {
            id: "github",
            label: "GitHub",
            value: "Signed out",
            icon: <Github size={17} strokeWidth={2.2} />,
            iconBg: "from-zinc-600 via-zinc-700 to-zinc-900",
            keywords: "github git repository zip export push pages",
          },
          {
            id: "app-export",
            label: "App export",
            value: "PWA",
            icon: <Smartphone size={17} strokeWidth={2.2} />,
            iconBg: "from-emerald-400 via-teal-500 to-blue-600",
            keywords: "app export pwa android apk installable splash icon manifest",
          },
          {
            id: "diagnostics",
            label: "Diagnostics & Performance",
            value: "Ready",
            statusDot: "green",
            icon: <Activity size={17} strokeWidth={2.2} />,
            iconBg: "from-cyan-400 via-teal-500 to-emerald-600",
            keywords: "diagnostics performance api status latency test ping speed",
          },
        ],
      },
      {
        id: "data-safety",
        title: "DATA AND SAFETY",
        rows: [
          {
            id: "backups",
            label: "Backups & Restore",
            value: `${projects.length} projects`,
            icon: <DownloadCloud size={17} strokeWidth={2.2} />,
            iconBg: "from-blue-400 via-sky-500 to-cyan-600",
            keywords: "backups restore json zip download import export",
          },
          {
            id: "data-loss",
            label: "Data Loss Protection",
            value: trash.length > 0 ? `Trash · ${trash.length}` : "On",
            icon: <ShieldCheck size={17} strokeWidth={2.2} />,
            iconBg: "from-emerald-400 via-green-500 to-emerald-700",
            keywords:
              "data loss protection warn delete unsaved trash 30 days recovery",
          },
        ],
      },
      {
        id: "app",
        title: "APP",
        rows: [
          {
            id: "updates",
            label: "Updates",
            value: BANAOAI_VERSION,
            icon: <Sparkles size={17} strokeWidth={2.2} />,
            iconBg: "from-violet-400 via-fuchsia-500 to-pink-600",
            keywords: "updates version whats new changelog release notes",
          },
          {
            id: "troubleshoot",
            label: "Troubleshoot",
            value: "Tools",
            icon: <Wrench size={17} strokeWidth={2.2} />,
            iconBg: "from-rose-400 via-red-500 to-orange-600",
            keywords: "troubleshoot reset clear chat history cache report problem",
          },
          {
            id: "about",
            label: "About & Info",
            value: `BHANU RAM BARIHA AI ${BANAOAI_VERSION}`,
            icon: <Info size={17} strokeWidth={2.2} />,
            iconBg: "from-sky-400 via-blue-500 to-indigo-600",
            keywords: "about info bhanu ram bariha ai version terms privacy policy contact",
          },
        ],
      },
    ],
    [
      activeThemeName,
      languageDisplay,
      appearanceDisplay,
      settings,
      storageStats.totalBytes,
      enabledAgentCount,
      openCodeReady,
      codexReady,
      enabledPluginsCount,
      enabledSlashCount,
      errorLogsCount,
      consoleEntries.length,
      projects.length,
      trash.length,
    ]
  );

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => ({
        ...group,
        rows: group.rows.filter(
          (row) =>
            row.label.toLowerCase().includes(q) ||
            row.value.toLowerCase().includes(q) ||
            row.keywords.includes(q) ||
            group.title.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.rows.length > 0);
  }, [groups, searchQuery]);

  const activeRowMeta = useMemo(() => {
    if (!activeSubPage) return null;
    for (const g of groups) {
      const found = g.rows.find((r) => r.id === activeSubPage);
      if (found) return found;
    }
    return null;
  }, [activeSubPage, groups]);

  const renderSubPage = () => {
    const generalProps = {
      settings,
      onUpdateSettings,
      onClearCache,
      onToast,
    };
    const agentsProps = {
      settings,
      modelsCatalog,
      onUpdateSettings,
      onRefreshEngineModels,
      onToast,
    };
    const toolsProps = {
      settings,
      projects,
      activeProject,
      consoleEntries,
      onUpdateSettings,
      onRestoreCheckpoint,
      onCreateManualCheckpoint,
      onClearConsole,
      onAddTestConsoleLog,
      onToast,
    };
    const dataAppProps = {
      settings,
      projects,
      trash,
      onUpdateSettings,
      onRestoreBackup,
      onRestoreFromTrash,
      onDeleteFromTrashPermanently,
      onEmptyTrash,
      onResetSettings,
      onClearChatHistory,
      onClearCache,
      onToast,
    };

    switch (activeSubPage) {
      case "themes":
        return <ThemesSubPage {...generalProps} />;
      case "language":
        return <LanguageSubPage {...generalProps} />;
      case "appearance":
        return <AppearanceSubPage {...generalProps} />;
      case "pets":
        return <PetsSubPage {...generalProps} />;
      case "home-screen":
        return <HomeScreenSubPage {...generalProps} />;
      case "files-storage":
        return <FilesStorageSubPage {...generalProps} />;
      case "stem-diagrams":
        return <StemDiagramsSubPage {...generalProps} />;
      case "where-agents-run":
        return <WhereAgentsRunSubPage {...agentsProps} />;
      case "connect-pc":
        return <ConnectToPcSubPage {...agentsProps} />;
      case "agents":
        return <AgentsListSubPage {...agentsProps} />;
      case "antigravity":
        return <AntigravitySubPage {...agentsProps} />;
      case "opencode":
        return <ExternalEngineSubPage {...agentsProps} engine="opencode" />;
      case "codex":
        return <ExternalEngineSubPage {...agentsProps} engine="codex" />;
      case "jarvis":
        return <JarvisSubPage {...agentsProps} />;
      case "plugins":
        return <CustomPluginsSubPage {...toolsProps} />;
      case "slash-commands":
        return <SlashCommandsSubPage {...toolsProps} />;
      case "checkpoints":
        return <CheckpointsSubPage {...toolsProps} />;
      case "console":
        return <ConsoleSubPage {...toolsProps} />;
      case "github":
        return <GitHubSubPage {...toolsProps} />;
      case "app-export":
        return <AppExportSubPage {...toolsProps} />;
      case "diagnostics":
        return <DiagnosticsSubPage {...toolsProps} />;
      case "backups":
        return <BackupsRestoreSubPage {...dataAppProps} />;
      case "data-loss":
        return <DataLossProtectionSubPage {...dataAppProps} />;
      case "updates":
        return <UpdatesSubPage {...dataAppProps} />;
      case "troubleshoot":
        return <TroubleshootSubPage {...dataAppProps} />;
      case "about":
        return <AboutInfoSubPage {...dataAppProps} />;
      default:
        return null;
    }
  };

  return (
    <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
      {/* Full-page Settings Header: Back Arrow | Title | Blue Done Button */}
      <div className="shrink-0 px-3 sm:px-6 py-2.5 border-b border-white/40 dark:border-white/10">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2.5">
          <motion.button
            type="button"
            whileHover={{ y: -1.5 }}
            whileTap={{ y: 1.5, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            onClick={() => {
              if (activeSubPage) {
                setActiveSubPage(null);
              } else {
                onCloseSettings();
              }
            }}
            aria-label={activeSubPage ? "Back to Settings" : "Back to Home"}
            className="glass-btn-secondary h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
          >
            <ArrowLeft size={15} strokeWidth={2.3} className="relative z-10" />
            <span className="relative z-10 hidden sm:inline">
              {activeSubPage ? "Settings" : t.back}
            </span>
          </motion.button>

          <h1 className="text-[16px] sm:text-[18px] font-bold tracking-tight text-[#1C1C1E] dark:text-white truncate text-center flex-1 min-w-0">
            {activeRowMeta ? activeRowMeta.label : t.settingsPageTitle}
          </h1>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            onClick={onCloseSettings}
            className="rounded-full px-3 py-1.5 text-[14px] font-bold text-blue-600 dark:text-sky-400 hover:bg-blue-500/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
          >
            {t.done}
          </motion.button>
        </div>
      </div>

      {/* Scrollable Full-Page Body */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-3.5 sm:px-6 py-4 pb-10">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            {!activeSubPage ? (
              <motion.div
                key="settings-main-list"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="space-y-5"
              >
                {/* Recessed 3D Glass Search Bar */}
                <div className="glass-recessed rounded-full px-4 py-2.5 flex items-center gap-2.5 focus-within:ring-2 focus-within:ring-blue-400/70 transition-shadow">
                  <Search
                    size={16}
                    className="text-slate-500 dark:text-slate-400 shrink-0"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchSettingsPlaceholder}
                    aria-label={t.searchSettingsPlaceholder}
                    className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1C1C1E] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="h-5 w-5 rounded-full bg-slate-400/30 hover:bg-slate-400/50 flex items-center justify-center text-slate-600 dark:text-slate-200 cursor-pointer shrink-0"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Grouped Raised 3D Glass Settings Cards in Exact Order: General, AI Agents, Building Tools, Data and Safety, App */}
                {filteredGroups.length === 0 ? (
                  <div className="glass-raised rounded-[28px] p-8 text-center">
                    <p className="relative z-10 text-base font-bold text-[#1C1E24] dark:text-[#F2F5FA]">
                      No matching settings
                    </p>
                    <p className="relative z-10 text-xs text-[#647087] dark:text-slate-400 mt-1">
                      Try searching for themes, Jarvis, plugins, GitHub, or backup.
                    </p>
                  </div>
                ) : (
                  filteredGroups.map((group) => (
                    <section key={group.id} className="space-y-2">
                      <h2 className="px-3 text-[11.5px] font-bold tracking-[0.08em] text-[#4B5568] dark:text-slate-400">
                        {group.title}
                      </h2>

                      <div className="glass-raised rounded-[28px] divide-y divide-slate-300/45 dark:divide-white/10 overflow-hidden">
                        {group.rows.map((row) => (
                          <button
                            key={row.id}
                            type="button"
                            onClick={() => setActiveSubPage(row.id)}
                            className="relative z-10 w-full px-3.5 sm:px-4 py-3.5 flex items-center justify-between gap-2.5 text-left hover:bg-white/45 dark:hover:bg-white/[0.06] active:bg-white/60 dark:active:bg-white/10 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500/70"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <span
                                className={`icon-3d-squircle h-9 w-9 rounded-[11px] bg-gradient-to-br ${row.iconBg} flex items-center justify-center text-white shrink-0`}
                              >
                                <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
                                  {row.icon}
                                </span>
                              </span>
                              <span className="text-[14px] sm:text-[14.5px] font-bold text-[#1C1E24] dark:text-[#F2F5FA] truncate">
                                {row.label}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                              {row.statusDot && (
                                <span
                                  aria-hidden="true"
                                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                                    row.statusDot === "green"
                                      ? "bg-gradient-to-b from-emerald-300 to-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.85)]"
                                      : row.statusDot === "red"
                                      ? "bg-gradient-to-b from-red-300 to-red-600 shadow-[0_0_8px_rgba(239,68,68,0.85)]"
                                      : "bg-slate-400/80 dark:bg-slate-500"
                                  }`}
                                />
                              )}
                              <span className="text-[12.5px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 max-w-[100px] sm:max-w-[140px] truncate tabular-nums">
                                {row.value}
                              </span>
                              <ChevronRight
                                size={15}
                                className="text-slate-400 dark:text-slate-500 shrink-0"
                              />
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`subpage-${activeSubPage}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="w-full min-w-0"
              >
                {renderSubPage()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
