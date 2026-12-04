import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type {
  AppSettings,
  ChatAttachment,
  ChatMessage,
  DeviceMode,
  EngineId,
  HtmlVersion,
  ModelOption,
  NavTab,
  PreviewConsoleEntry,
  Project,
  ProjectCheckpoint,
  SidebarFilter,
  TemplateItem,
  ToastItem,
  TrashedProject,
  UsageState,
  WorkspaceTab,
} from "./types/project.ts";
import { TRANSLATIONS } from "./i18n/translations.ts";
import { getDefaultModelId } from "./data/engines.ts";
import {
  clearLocalCache,
  createEmptyProject,
  deriveBuildProjectTitle,
  generateId,
  getApiKeyForEngine,
  getDefaultSettings,
  inferProjectMeta,
  isEngineReady,
  loadModelsCatalog,
  loadProjects,
  loadSettings,
  loadTrash,
  saveModelsCatalog,
  saveProjects,
  saveSettings,
  saveTrash,
} from "./services/projectStore.ts";
import { loadUsage, recordMessageCredit } from "./services/usageStore.ts";
import {
  fetchEngineModelsRequest,
  streamChatCompletion,
} from "./services/chatApi.ts";
import { downloadHtmlFile, extractHtmlFromMessage } from "./utils/htmlExtractor.ts";
import { speakJarvisReply, stopJarvisSpeech } from "./utils/jarvisSpeech.ts";
import {
  GlassSegmentedControl,
  ToastHost,
} from "./components/GlassPrimitives.tsx";
import { AppShell } from "./components/AppShell.tsx";
import { TopNav } from "./components/TopNav.tsx";
import { SideDrawer } from "./components/SideDrawer.tsx";
import { ChatPanel } from "./components/ChatPanel.tsx";
import { PreviewCodePanel } from "./components/PreviewCodePanel.tsx";
import { SelectModelSheet } from "./components/SelectModelSheet.tsx";
import { ProjectsView } from "./components/ProjectsView.tsx";
import { TemplatesView } from "./components/TemplatesView.tsx";
import { SettingsView } from "./components/SettingsView.tsx";
import { UsageView } from "./components/UsageView.tsx";
import { HelpView } from "./components/HelpView.tsx";
import { PetMascot } from "./components/PetMascot.tsx";
import {
  ApiKeyRequiredModal,
  DeleteProjectModal,
  RenameProjectModal,
} from "./components/Modals.tsx";

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [usage, setUsage] = useState<UsageState>(() => loadUsage());
  const [modelsCatalog, setModelsCatalog] = useState<Record<EngineId, ModelOption[]>>(
    () => loadModelsCatalog()
  );
  const [trash, setTrash] = useState<TrashedProject[]>(() =>
    loadTrash(loadSettings().dataProtection.trashRetentionDays)
  );
  const [consoleEntries, setConsoleEntries] = useState<PreviewConsoleEntry[]>([]);

  const [projects, setProjects] = useState<Project[]>(() => {
    const stored = loadProjects();
    if (stored.length > 0) return stored;
    const initSettings = loadSettings();
    const initialEngine = isEngineReady(initSettings, initSettings.defaultEngine)
      ? initSettings.defaultEngine
      : "antigravity";
    const initTranslations = TRANSLATIONS[initSettings.language];
    return [
      createEmptyProject({
        name: initTranslations.newChatTitle,
        hasCustomName: false,
        engine: initialEngine,
        modelId:
          initSettings.defaultModels[initialEngine] ||
          getDefaultModelId(initialEngine),
      }),
    ];
  });

  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    const stored = loadProjects();
    return stored[0]?.id ?? "";
  });

  useEffect(() => {
    if (!projects.some((p) => p.id === activeProjectId) && projects[0]) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId]);

  const [activeNav, setActiveNav] = useState<NavTab>(() => {
    const def = loadSettings().homeScreen.defaultTab;
    return def === "projects" || def === "templates" ? def : "home";
  });
  const [previousNav, setPreviousNav] = useState<NavTab>("home");
  const [sidebarFilter, setSidebarFilter] = useState<SidebarFilter>("all");
  const [mobileWorkspaceTab, setMobileWorkspaceTab] = useState<WorkspaceTab>("chat");
  const [desktopRightMode, setDesktopRightMode] = useState<"preview" | "code">("preview");
  const [showDesktopPreview, setShowDesktopPreview] = useState<boolean>(false);
  const [desktopPanelPercent, setDesktopPanelPercent] = useState<number>(50);
  const [isResizingPanel, setIsResizingPanel] = useState<boolean>(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");

  const splitContainerRef = useRef<HTMLDivElement>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modelSheetOpen, setModelSheetOpen] = useState(false);
  const [isRefreshingModels, setIsRefreshingModels] = useState(false);
  const [missingKeyEngine, setMissingKeyEngine] = useState<EngineId | null>(null);
  const [focusSettingsEngine, setFocusSettingsEngine] = useState<EngineId | null>(null);

  const [inputValue, setInputValue] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [streamingProjectId, setStreamingProjectId] = useState<string | null>(null);
  const [streamingPhase, setStreamingPhase] = useState<"chat" | "building">("chat");
  const [streamingText, setStreamingText] = useState("");
  const [shimmerKey, setShimmerKey] = useState(0);
  const [celebrateNonce, setCelebrateNonce] = useState(0);

  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const abortRef = useRef<AbortController | null>(null);
  const activeProjectIdRef = useRef<string>(activeProjectId);
  activeProjectIdRef.current = activeProjectId;

  const activeNavRef = useRef<NavTab>(activeNav);
  activeNavRef.current = activeNav;

  const t = TRANSLATIONS[settings.language];

  // Resolve light/dark mode (supports light, dark, and auto OS preference)
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const resolvedDark =
    settings.themeMode === "auto"
      ? systemDark
      : settings.themeMode === "dark";

  // Apply all visual themes & appearance attributes live onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.setAttribute("data-theme-preset", settings.themePreset);
    root.setAttribute("data-accent", settings.appearance.accentColor);
    root.setAttribute("data-blur", settings.appearance.glassBlur);
    root.setAttribute("data-depth", settings.appearance.depth3D);
    root.setAttribute("data-font-size", settings.appearance.fontSize);
    root.setAttribute(
      "data-animations",
      settings.appearance.animations ? "on" : "off"
    );
    saveSettings({
      ...settings,
      theme: resolvedDark ? "dark" : "light",
    });
  }, [settings, resolvedDark]);

  // Persist projects, trash, and models catalog
  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    saveTrash(trash);
  }, [trash]);

  useEffect(() => {
    saveModelsCatalog(modelsCatalog);
  }, [modelsCatalog]);

  // Desktop split panel pointer resize handler (clamped 32%–68%, default 50%)
  useEffect(() => {
    if (!isResizingPanel) return;
    const handleMove = (e: PointerEvent) => {
      const container = splitContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;
      const rightWidthPx = rect.right - e.clientX;
      const pct = Math.min(Math.max((rightWidthPx / rect.width) * 100, 32), 68);
      setDesktopPanelPercent(Math.round(pct * 10) / 10);
    };
    const handleUp = () => setIsResizingPanel(false);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [isResizingPanel]);

  // Listen for live Preview iframe console logs
  useEffect(() => {
    const handleMessage = (ev: MessageEvent) => {
      const data = ev.data as {
        source?: string;
        level?: string;
        message?: string;
        timestamp?: number;
      };
      if (!data || data.source !== "banaoai-preview-console") return;
      const level =
        data.level === "error" ||
        data.level === "warn" ||
        data.level === "info"
          ? data.level
          : "log";
      setConsoleEntries((prev) => [
        ...prev.slice(-119),
        {
          id: generateId("log"),
          level,
          message: String(data.message || ""),
          timestamp:
            typeof data.timestamp === "number" ? data.timestamp : Date.now(),
        },
      ]);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Data Loss Protection: warn before leaving with unsaved draft or active build
  useEffect(() => {
    if (!settings.dataProtection.warnBeforeLeave) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (streamingProjectId || inputValue.trim().length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [settings.dataProtection.warnBeforeLeave, streamingProjectId, inputValue]);

  const pushToast = useCallback(
    (message: string, tone: ToastItem["tone"] = "info") => {
      const id = generateId("toast");
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 2800);
    },
    []
  );

  const openSettingsScreen = useCallback(
    (engineFocus: EngineId | null = null) => {
      if (activeNav !== "settings") {
        setPreviousNav(activeNav);
      }
      setFocusSettingsEngine(engineFocus);
      setActiveNav("settings");
    },
    [activeNav]
  );

  const closeSettingsScreen = useCallback(() => {
    setFocusSettingsEngine(null);
    const target =
      previousNav === "settings" ? settings.homeScreen.defaultTab : previousNav;
    setActiveNav(target || "home");
  }, [previousNav, settings.homeScreen.defaultTab]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const activeVersion: HtmlVersion | null = useMemo(() => {
    if (!activeProject || activeProject.currentVersionIndex < 0) return null;
    return activeProject.versions[activeProject.currentVersionIndex] ?? null;
  }, [activeProject]);

  const activeEngineModels = useMemo(() => {
    const eng = activeProject?.engine ?? "antigravity";
    return modelsCatalog[eng] ?? [];
  }, [activeProject?.engine, modelsCatalog]);

  const activeModelOption = useMemo(() => {
    if (!activeProject) return activeEngineModels[0];
    return (
      activeEngineModels.find((m) => m.id === activeProject.modelId) ??
      activeEngineModels[0]
    );
  }, [activeEngineModels, activeProject]);

  useEffect(() => {
    if (activeProject && activeProject.versions.length > 0) {
      setShowDesktopPreview(true);
    } else {
      setShowDesktopPreview(false);
    }
  }, [activeProject?.id]);

  const handleSelectProject = useCallback((id: string) => {
    setActiveProjectId(id);
    setActiveNav("home");
    setMobileWorkspaceTab("chat");
    setPendingAttachments([]);
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, unreadCount: 0 } : p))
    );
  }, []);

  const handleCreateProject = useCallback(
    (initialOverrides?: Partial<Project>) => {
      const defaultEngine = isEngineReady(settings, settings.defaultEngine)
        ? settings.defaultEngine
        : "antigravity";
      const engine = initialOverrides?.engine ?? defaultEngine;
      const modelId =
        initialOverrides?.modelId ??
        settings.defaultModels[engine] ??
        getDefaultModelId(engine);

      const created = createEmptyProject({
        name: initialOverrides?.name || t.newChatTitle,
        hasCustomName: Boolean(initialOverrides?.name),
        engine,
        modelId,
        ...initialOverrides,
      });
      setProjects((prev) => [created, ...prev]);
      setActiveProjectId(created.id);
      setActiveNav("home");
      setMobileWorkspaceTab("chat");
      setShowDesktopPreview(false);
      setInputValue("");
      setPendingAttachments([]);
      pushToast(t.toastCreated, "success");
      return created;
    },
    [pushToast, settings, t.newChatTitle, t.toastCreated]
  );

  const handleRenameProject = useCallback(
    (id: string, nextName: string) => {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === id
            ? { ...p, name: nextName, hasCustomName: true, updatedAt: Date.now() }
            : p
        )
      );
      pushToast(t.toastRenamed, "success");
    },
    [pushToast, t.toastRenamed]
  );

  const handleToggleStar = useCallback(
    (id: string) => {
      let nextStar = false;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          nextStar = !p.starred;
          return { ...p, starred: nextStar };
        })
      );
      pushToast(nextStar ? t.toastStarred : t.toastUnstarred, "info");
    },
    [pushToast, t.toastStarred, t.toastUnstarred]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (target) {
        setTrash((prev) => [{ project: target, deletedAt: Date.now() }, ...prev]);
      }

      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== id);
        if (remaining.length === 0) {
          const fresh = createEmptyProject({
            name: t.newChatTitle,
            hasCustomName: false,
            engine: "antigravity",
            modelId: settings.defaultModels.antigravity,
          });
          setActiveProjectId(fresh.id);
          return [fresh];
        }
        if (activeProjectIdRef.current === id) {
          setActiveProjectId(remaining[0].id);
        }
        return remaining;
      });
      pushToast(t.toastMovedToTrash, "info");
    },
    [
      projects,
      pushToast,
      settings.defaultModels.antigravity,
      t.newChatTitle,
      t.toastMovedToTrash,
    ]
  );

  const handleRequestDeleteProject = useCallback(
    (proj: Project) => {
      if (settings.dataProtection.warnBeforeDelete) {
        setDeleteTarget(proj);
      } else {
        handleDeleteProject(proj.id);
      }
    },
    [handleDeleteProject, settings.dataProtection.warnBeforeDelete]
  );

  const handleSelectEngine = useCallback(
    (engine: EngineId) => {
      if (!activeProject) return;
      if (!isEngineReady(settings, engine)) {
        setMissingKeyEngine(engine);
        return;
      }

      const defaultForEngine =
        settings.defaultModels[engine] || getDefaultModelId(engine);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id
            ? { ...p, engine, modelId: defaultForEngine }
            : p
        )
      );
    },
    [activeProject, settings]
  );

  const handleSelectModelForProject = useCallback(
    (modelId: string) => {
      if (!activeProject) return;
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id ? { ...p, modelId } : p
        )
      );
    },
    [activeProject]
  );

  const handleRefreshEngineModels = useCallback(
    async (engine: EngineId) => {
      const apiKey = getApiKeyForEngine(settings, engine);
      setIsRefreshingModels(true);
      try {
        const refreshed = await fetchEngineModelsRequest(engine, apiKey);
        if (refreshed.length > 0) {
          setModelsCatalog((prev) => ({ ...prev, [engine]: refreshed }));
          pushToast(t.toastModelsRefreshed, "success");
        }
      } catch (err) {
        pushToast(
          err instanceof Error ? err.message : t.toastErrorGeneric,
          "error"
        );
      } finally {
        setIsRefreshingModels(false);
      }
    },
    [pushToast, settings, t.toastErrorGeneric, t.toastModelsRefreshed]
  );

  const handleStopStreaming = useCallback(() => {
    if (!abortRef.current) return;
    abortRef.current.abort();
    abortRef.current = null;
    stopJarvisSpeech();
    setStreamingProjectId(null);
    setStreamingText("");
    pushToast(t.toastStopped, "info");
  }, [pushToast, t.toastStopped]);

  const sendMessageForProject = useCallback(
    async (
      targetProject: Project,
      rawText: string,
      forceBuild = false,
      messageAttachments: ChatAttachment[] = []
    ) => {
      const trimmed = rawText.trim();
      if (!trimmed && messageAttachments.length === 0) return;

      const engine = targetProject.engine;
      if (!isEngineReady(settings, engine)) {
        setMissingKeyEngine(engine);
        return;
      }

      const apiKey = getApiKeyForEngine(settings, engine);
      const modelId = targetProject.modelId || getDefaultModelId(engine);
      const enabledPlugins = settings.plugins
        .filter((p) => p.enabled)
        .map((p) => `${p.name}: ${p.instruction}`);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const userMsg: ChatMessage = {
        id: generateId("msg"),
        role: "user",
        content: trimmed || "Build a website inspired by the attached reference.",
        attachments:
          messageAttachments.length > 0 ? messageAttachments : undefined,
        createdAt: Date.now(),
      };

      const nextMessages = [...targetProject.messages, userMsg];
      const existingHtml =
        targetProject.currentVersionIndex >= 0
          ? targetProject.versions[targetProject.currentVersionIndex]?.html
          : undefined;

      setInputValue("");
      setPendingAttachments([]);
      setStreamingProjectId(targetProject.id);
      setStreamingPhase(existingHtml || forceBuild ? "building" : "chat");
      setStreamingText("");

      setUsage((prev) => recordMessageCredit(prev, engine));

      setProjects((prev) =>
        prev.map((p) =>
          p.id === targetProject.id
            ? {
                ...p,
                messages: nextMessages,
                updatedAt: Date.now(),
              }
            : p
        )
      );

      let accumulated = "";
      let usedModel = modelId;

      try {
        await streamChatCompletion(
          {
            engine,
            modelId,
            apiKey,
            messages: nextMessages
              .filter((m) => !m.isError)
              .map((m) => ({
                role: m.role,
                content: m.content,
                attachments: m.attachments?.map((a) => ({
                  name: a.name,
                  mimeType: a.mimeType,
                  data: a.data,
                  isImage: a.isImage,
                })),
              })),
            currentHtml: existingHtml,
            forceBuild,
            uiLanguage: settings.language,
            temperature:
              engine === "antigravity"
                ? settings.antigravityTemperature
                : undefined,
            enabledPlugins,
          },
          {
            onMeta: (meta) => {
              usedModel = meta.model;
              setStreamingPhase(meta.phase);
            },
            onChunk: (chunk) => {
              accumulated += chunk;
              setStreamingText(accumulated);
            },
            onDone: (info) => {
              usedModel = info.model;
            },
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        const extracted = extractHtmlFromMessage(accumulated);
        const now = Date.now();
        let newVersionId: string | undefined;

        setProjects((prev) =>
          prev.map((p) => {
            if (p.id !== targetProject.id) return p;

            let updatedVersions = p.versions;
            let updatedIndex = p.currentVersionIndex;
            let updatedCheckpoints = p.checkpoints ?? [];

            if (extracted.html) {
              const baseVersions =
                p.currentVersionIndex >= 0
                  ? p.versions.slice(0, p.currentVersionIndex + 1)
                  : [];
              const nextVersion: HtmlVersion = {
                id: generateId("ver"),
                versionNumber: baseVersions.length + 1,
                html: extracted.html,
                summary: extracted.explanation || t.websiteReadyLabel,
                prompt: userMsg.content,
                createdAt: now,
              };
              newVersionId = nextVersion.id;
              updatedVersions = [...baseVersions, nextVersion];
              updatedIndex = updatedVersions.length - 1;

              if (settings.checkpointsEnabled) {
                const autoCp: ProjectCheckpoint = {
                  id: generateId("cp"),
                  versionNumber: nextVersion.versionNumber,
                  label: userMsg.content.slice(0, 48),
                  html: extracted.html,
                  createdAt: now,
                };
                updatedCheckpoints = [...updatedCheckpoints.slice(-19), autoCp];
              }
            }

            const assistantMsg: ChatMessage = {
              id: generateId("msg"),
              role: "assistant",
              content:
                accumulated.trim() ||
                (extracted.html ? t.websiteReadyLabel : t.toastErrorGeneric),
              createdAt: now,
              versionId: newVersionId,
              model: usedModel,
              engine,
            };

            const isViewingThisProject =
              activeProjectIdRef.current === p.id &&
              activeNavRef.current === "home";

            const updatedMessages = [...p.messages, assistantMsg];
            let nextProjectName = p.name;
            let nextHasCustomName = p.hasCustomName;
            let nextIconKey = p.iconKey;
            let nextGradient = p.gradient;

            // Only auto-name the project once the AI actually generates a website/app build
            if (extracted.html && !p.hasCustomName) {
              const builtTitle = deriveBuildProjectTitle(
                extracted.html,
                updatedMessages,
                t.untitledProject
              );
              nextProjectName = builtTitle;
              nextHasCustomName = true;
              const inferred = inferProjectMeta(`${builtTitle} ${userMsg.content}`);
              nextIconKey = inferred.iconKey;
              nextGradient = inferred.gradient;
            }

            return {
              ...p,
              name: nextProjectName,
              hasCustomName: nextHasCustomName,
              iconKey: nextIconKey,
              gradient: nextGradient,
              messages: updatedMessages,
              versions: updatedVersions,
              checkpoints: updatedCheckpoints,
              currentVersionIndex: updatedIndex,
              updatedAt: now,
              unreadCount: isViewingThisProject ? 0 : p.unreadCount + 1,
            };
          })
        );

        if (settings.jarvis.enabled && settings.jarvis.spokenReplies) {
          speakJarvisReply(
            extracted.explanation || t.websiteReadyLabel,
            settings.jarvis.voiceLanguage
          );
        }

        if (extracted.html) {
          setShowDesktopPreview(true);
          setDesktopRightMode("preview");
          setShimmerKey((k) => k + 1);
          setCelebrateNonce((n) => n + 1);
          pushToast(t.toastBuilt, "success");
          if (window.innerWidth < 1200) {
            setMobileWorkspaceTab("preview");
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const errText =
          err instanceof Error && err.message
            ? err.message
            : t.toastErrorGeneric;

        const errorMsg: ChatMessage = {
          id: generateId("msg"),
          role: "assistant",
          content: t.errorHeadline,
          errorDetail: errText,
          createdAt: Date.now(),
          isError: true,
          retryPrompt: userMsg.content,
        };

        setProjects((prev) =>
          prev.map((p) =>
            p.id === targetProject.id
              ? {
                  ...p,
                  messages: [...p.messages, errorMsg],
                  updatedAt: Date.now(),
                }
              : p
          )
        );
        pushToast(t.toastErrorGeneric, "error");
      } finally {
        setStreamingProjectId(null);
        setStreamingText("");
      }
    },
    [
      pushToast,
      settings,
      t.errorHeadline,
      t.toastBuilt,
      t.toastErrorGeneric,
      t.untitledProject,
      t.websiteReadyLabel,
    ]
  );

  const handleSendMessage = useCallback(
    (text: string, forceBuild = false) => {
      if (!activeProject) return;
      void sendMessageForProject(
        activeProject,
        text,
        forceBuild,
        pendingAttachments
      );
    },
    [activeProject, pendingAttachments, sendMessageForProject]
  );

  const handleRetryMessage = useCallback(
    (retryPrompt: string) => {
      if (!activeProject) return;
      const cleanedProject: Project = {
        ...activeProject,
        messages: activeProject.messages.filter(
          (m, idx) => !(idx === activeProject.messages.length - 1 && m.isError)
        ),
      };
      setProjects((prev) =>
        prev.map((p) => (p.id === activeProject.id ? cleanedProject : p))
      );
      void sendMessageForProject(cleanedProject, retryPrompt, false);
    },
    [activeProject, sendMessageForProject]
  );

  const handleUseTemplate = useCallback(
    (tpl: TemplateItem) => {
      const title = settings.language === "hi" ? tpl.titleHi : tpl.titleEn;
      const prompt = settings.language === "hi" ? tpl.promptHi : tpl.promptEn;
      const created = handleCreateProject({
        name: title,
        hasCustomName: true,
        iconKey: tpl.iconKey,
        gradient: tpl.gradient,
      });
      void sendMessageForProject(created, prompt, true);
    },
    [handleCreateProject, sendMessageForProject, settings.language]
  );

  const handleUndo = useCallback(() => {
    if (!activeProject || activeProject.currentVersionIndex <= 0) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, currentVersionIndex: p.currentVersionIndex - 1 }
          : p
      )
    );
    setShimmerKey((k) => k + 1);
    pushToast(t.toastUndo, "info");
  }, [activeProject, pushToast, t.toastUndo]);

  const handleRedo = useCallback(() => {
    if (
      !activeProject ||
      activeProject.currentVersionIndex >= activeProject.versions.length - 1
    )
      return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, currentVersionIndex: p.currentVersionIndex + 1 }
          : p
      )
    );
    setShimmerKey((k) => k + 1);
    pushToast(t.toastRedo, "info");
  }, [activeProject, pushToast, t.toastRedo]);

  const handleDownloadHtml = useCallback(() => {
    if (!activeProject || !activeVersion) return;
    downloadHtmlFile(activeVersion.html, activeProject.name);
    pushToast(t.toastDownloaded, "success");
  }, [activeProject, activeVersion, pushToast, t.toastDownloaded]);

  const handleRestoreCheckpoint = useCallback(
    (projectId: string, checkpointId: string) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const cp = (p.checkpoints ?? []).find((c) => c.id === checkpointId);
          if (!cp) return p;
          const nextVer: HtmlVersion = {
            id: generateId("ver"),
            versionNumber: p.versions.length + 1,
            html: cp.html,
            summary: `Restored checkpoint: ${cp.label}`,
            prompt: cp.label,
            createdAt: Date.now(),
          };
          const nextVersions = [...p.versions, nextVer];
          return {
            ...p,
            versions: nextVersions,
            currentVersionIndex: nextVersions.length - 1,
            updatedAt: Date.now(),
          };
        })
      );
      setActiveProjectId(projectId);
      setShimmerKey((k) => k + 1);
      pushToast(t.toastRestored, "success");
    },
    [pushToast, t.toastRestored]
  );

  const handleCreateManualCheckpoint = useCallback(
    (projectId: string) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.currentVersionIndex < 0) return p;
          const currentVer = p.versions[p.currentVersionIndex];
          if (!currentVer) return p;
          const cp: ProjectCheckpoint = {
            id: generateId("cp"),
            versionNumber: currentVer.versionNumber,
            label: `Manual snapshot (v${currentVer.versionNumber})`,
            html: currentVer.html,
            createdAt: Date.now(),
          };
          return {
            ...p,
            checkpoints: [...(p.checkpoints ?? []), cp],
          };
        })
      );
      pushToast("Checkpoint saved!", "success");
    },
    [pushToast]
  );

  const handleRestoreFromTrash = useCallback(
    (projectId: string) => {
      const found = trash.find((item) => item.project.id === projectId);
      if (!found) return;
      setTrash((prev) => prev.filter((item) => item.project.id !== projectId));
      setProjects((prev) => [found.project, ...prev]);
      setActiveProjectId(found.project.id);
      pushToast(t.toastRestored, "success");
    },
    [pushToast, t.toastRestored, trash]
  );

  const handleRestoreBackup = useCallback(
    (data: { projects: Project[]; settings?: Partial<AppSettings> }) => {
      if (data.projects.length > 0) {
        setProjects(data.projects);
        setActiveProjectId(data.projects[0].id);
      }
      if (data.settings) {
        setSettings((prev) => ({
          ...prev,
          ...data.settings,
          apiKeys: prev.apiKeys,
        }));
      }
    },
    []
  );

  const handleClearCache = useCallback(() => {
    clearLocalCache();
    setModelsCatalog(loadModelsCatalog());
    setConsoleEntries([]);
    pushToast(t.toastCacheCleared, "info");
  }, [pushToast, t.toastCacheCleared]);

  const handleResetSettings = useCallback(() => {
    setSettings((prev) => ({
      ...getDefaultSettings(),
      apiKeys: prev.apiKeys,
      verifiedKeys: prev.verifiedKeys,
    }));
    pushToast(t.toastSettingsReset, "info");
  }, [pushToast, t.toastSettingsReset]);

  const handleClearChatHistory = useCallback(() => {
    setProjects((prev) => prev.map((p) => ({ ...p, messages: [] })));
    pushToast("Chat history cleared", "info");
  }, [pushToast]);

  const isStreamingActive = streamingProjectId === activeProject?.id;
  const totalUnread = projects.reduce((sum, p) => sum + p.unreadCount, 0);
  const isActiveChat = Boolean(
    activeProject &&
      (activeProject.messages.length > 0 ||
        isStreamingActive ||
        Boolean(activeVersion?.html) ||
        mobileWorkspaceTab !== "chat")
  );

  return (
    <MotionConfig
      reducedMotion={settings.appearance.animations ? "user" : "always"}
    >
      <AppShell
        topBar={
          <TopNav
            activeNav={activeNav}
            activeProject={activeProject}
            projects={projects}
            totalUnread={totalUnread}
            onOpenDrawer={() => setDrawerOpen(true)}
            onRenameActive={() => {
              if (activeProject) setRenameTarget(activeProject);
            }}
            onSelectProject={handleSelectProject}
            onNewChat={() => handleCreateProject()}
            onOpenSettings={() => openSettingsScreen(null)}
            t={t}
          />
        }
        petMascot={
          <PetMascot
            enabled={settings.pets.enabled}
            character={settings.pets.character}
            isThinking={Boolean(streamingProjectId)}
            celebrateNonce={celebrateNonce}
            language={settings.language}
          />
        }
        drawer={
          <SideDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            activeNav={activeNav}
            onSelectNav={(tab) => {
              if (tab === "settings") {
                openSettingsScreen(null);
                return;
              }
              setFocusSettingsEngine(null);
              setActiveNav(tab);
              if (tab === "home" && activeProject) {
                setProjects((prev) =>
                  prev.map((p) =>
                    p.id === activeProject.id ? { ...p, unreadCount: 0 } : p
                  )
                );
              }
            }}
            projects={projects}
            activeProjectId={activeProject?.id ?? null}
            filter={sidebarFilter}
            onChangeFilter={setSidebarFilter}
            onSelectProject={handleSelectProject}
            onToggleStar={handleToggleStar}
            onRequestRename={setRenameTarget}
            onRequestDelete={handleRequestDeleteProject}
            t={t}
          />
        }
        bottomSheet={
          activeProject ? (
            <SelectModelSheet
              open={modelSheetOpen}
              onClose={() => setModelSheetOpen(false)}
              engine={activeProject.engine}
              selectedModelId={activeProject.modelId}
              models={activeEngineModels}
              settings={settings}
              usage={usage}
              isRefreshing={isRefreshingModels}
              onSelectModel={handleSelectModelForProject}
              onRefreshModels={() =>
                void handleRefreshEngineModels(activeProject.engine)
              }
              onChangeShownWindow={(shownUsageWindow) =>
                setSettings((prev) => ({ ...prev, shownUsageWindow }))
              }
              onUpdateModelOverride={(modelId, patch) =>
                setSettings((prev) => ({
                  ...prev,
                  modelOverrides: {
                    ...prev.modelOverrides,
                    [modelId]: {
                      ...prev.modelOverrides[modelId],
                      ...patch,
                    },
                  },
                }))
              }
              t={t}
            />
          ) : null
        }
        modals={
          <>
            <ApiKeyRequiredModal
              engine={missingKeyEngine}
              onClose={() => setMissingKeyEngine(null)}
              onAddKey={(engine) => openSettingsScreen(engine)}
              onUseAntigravity={() => handleSelectEngine("antigravity")}
              t={t}
            />
            <RenameProjectModal
              project={renameTarget}
              onClose={() => setRenameTarget(null)}
              onConfirm={handleRenameProject}
              t={t}
            />
            <DeleteProjectModal
              project={deleteTarget}
              onClose={() => setDeleteTarget(null)}
              onConfirm={handleDeleteProject}
              t={t}
            />
          </>
        }
        toasts={<ToastHost toasts={toasts} />}
      >
        {/* Main Home / Chat Builder Screen */}
        {activeNav === "home" && activeProject && (
          <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
            {/* Mobile & Tablet (<1200px) Single-Column Segmented Switch (under top bar) */}
            {isActiveChat && (
              <div className="flex min-[1200px]:hidden items-center justify-center gap-3 shrink-0 px-4 py-2.5 border-b border-white/35 dark:border-white/10">
                <GlassSegmentedControl
                  layoutId="mobile-workspace-pill"
                  value={mobileWorkspaceTab}
                  onChange={setMobileWorkspaceTab}
                  options={[
                    { value: "chat", label: t.tabChat },
                    { value: "preview", label: t.tabPreview },
                    { value: "code", label: t.tabCode },
                  ]}
                />
              </div>
            )}

            {/* Desktop (>=1200px) Split Glass Cards (16px outer margin, 16px gap, Chat min 380px + Preview 50% resizable) / Mobile+Tablet Single Column */}
            <div
              ref={splitContainerRef}
              className={`flex-1 min-h-0 w-full flex overflow-hidden ${
                isActiveChat || showDesktopPreview ? "min-[1200px]:p-4" : ""
              }`}
            >
              {/* Left Column: Chat (always visible on desktop >=1200px; on mobile/tablet visible only when tab === "chat") */}
              <div
                className={`min-w-0 h-full flex-col overflow-hidden ${
                  mobileWorkspaceTab === "chat"
                    ? "flex flex-1"
                    : "hidden min-[1200px]:flex min-[1200px]:flex-1"
                } ${
                  isActiveChat || showDesktopPreview
                    ? "min-[1200px]:min-w-[380px] desktop-glass-card min-[1200px]:rounded-[28px]"
                    : ""
                }`}
              >
                <ChatPanel
                  project={activeProject}
                  allProjects={projects}
                  settings={settings}
                  usage={usage}
                  activeModelOption={activeModelOption}
                  inputValue={inputValue}
                  attachments={pendingAttachments}
                  onChangeInput={setInputValue}
                  onAddAttachments={(files) =>
                    setPendingAttachments((prev) => [...prev, ...files].slice(0, 4))
                  }
                  onRemoveAttachment={(id) =>
                    setPendingAttachments((prev) => prev.filter((a) => a.id !== id))
                  }
                  onSelectEngine={handleSelectEngine}
                  onOpenModelSheet={() => setModelSheetOpen(true)}
                  onSelectProject={handleSelectProject}
                  onUseTemplate={handleUseTemplate}
                  onSendMessage={handleSendMessage}
                  onStopStreaming={handleStopStreaming}
                  onRetryMessage={handleRetryMessage}
                  onVoiceUnsupported={() => pushToast(t.voiceNotSupported, "info")}
                  onToast={pushToast}
                  isStreaming={isStreamingActive}
                  streamingPhase={streamingPhase}
                  streamingText={isStreamingActive ? streamingText : ""}
                  canUndo={activeProject.currentVersionIndex > 0}
                  canRedo={
                    activeProject.currentVersionIndex >= 0 &&
                    activeProject.currentVersionIndex <
                      activeProject.versions.length - 1
                  }
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  onOpenPreview={() => {
                    setShowDesktopPreview(true);
                    setDesktopRightMode("preview");
                    setMobileWorkspaceTab("preview");
                  }}
                  onOpenCode={() => {
                    setShowDesktopPreview(true);
                    setDesktopRightMode("code");
                    setMobileWorkspaceTab("code");
                  }}
                  hasHtml={Boolean(activeVersion?.html)}
                  language={settings.language}
                  t={t}
                />
              </div>

              {/* Desktop (>=1200px) 16px Resize Gutter + Resizable Preview/Code Glass Card (z-20, default 50%) */}
              {showDesktopPreview && (
                <>
                  <div
                    role="separator"
                    aria-orientation="vertical"
                    aria-label="Resize preview panel"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setIsResizingPanel(true);
                    }}
                    className={`hidden min-[1200px]:flex w-4 shrink-0 items-center justify-center cursor-col-resize select-none group z-20 ${
                      isResizingPanel ? "bg-blue-500/10 rounded-full" : ""
                    }`}
                  >
                    <span className="h-14 w-1 rounded-full bg-slate-400/50 dark:bg-white/25 group-hover:bg-blue-500/80 transition-colors" />
                  </div>

                  <div
                    style={{ width: `${desktopPanelPercent}%` }}
                    className={`hidden min-[1200px]:flex shrink-0 min-w-[360px] h-full z-20 ${
                      isResizingPanel ? "pointer-events-none select-none" : ""
                    }`}
                  >
                    <PreviewCodePanel
                      mode={desktopRightMode}
                      onChangeMode={setDesktopRightMode}
                      html={activeVersion?.html ?? null}
                      versionNumber={activeVersion?.versionNumber ?? null}
                      deviceMode={deviceMode}
                      onChangeDeviceMode={setDeviceMode}
                      shimmerKey={shimmerKey}
                      onDownloadHtml={handleDownloadHtml}
                      onCopySuccess={() => pushToast(t.toastCopied, "success")}
                      onRefreshSuccess={() => pushToast(t.toastRefreshed, "info")}
                      t={t}
                    />
                  </div>
                </>
              )}

              {/* Mobile / Tablet (<1200px) Single-Column Preview or Code View */}
              {mobileWorkspaceTab !== "chat" && (
                <div className="min-[1200px]:hidden flex-1 min-w-0 h-full p-3 md:p-4">
                  <PreviewCodePanel
                    mode={mobileWorkspaceTab}
                    onChangeMode={(m) => setMobileWorkspaceTab(m)}
                    html={activeVersion?.html ?? null}
                    versionNumber={activeVersion?.versionNumber ?? null}
                    deviceMode={deviceMode}
                    onChangeDeviceMode={setDeviceMode}
                    shimmerKey={shimmerKey}
                    onDownloadHtml={handleDownloadHtml}
                    onCopySuccess={() => pushToast(t.toastCopied, "success")}
                    onRefreshSuccess={() => pushToast(t.toastRefreshed, "info")}
                    hideModeSwitch
                    t={t}
                  />
                </div>
              )}
            </div>

            {/* Desktop-Only (>=1200px) Floating Right-Edge Panel Arrow (z-20) */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              onClick={() => setShowDesktopPreview((prev) => !prev)}
              aria-label={showDesktopPreview ? t.hidePreview : t.openPreview}
              title={showDesktopPreview ? t.hidePreview : t.openPreview}
              className="hidden min-[1200px]:flex glass-btn-secondary fixed right-4 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
            >
              <span className="relative z-10 text-[#1C1E24] dark:text-[#F2F5FA]">
                {showDesktopPreview ? (
                  <ChevronRight size={19} strokeWidth={2.4} />
                ) : (
                  <ChevronLeft size={19} strokeWidth={2.4} />
                )}
              </span>
            </motion.button>
          </main>
        )}

        {activeNav === "projects" && (
          <ProjectsView
            projects={projects}
            onOpenProject={handleSelectProject}
            onCreateProject={() => handleCreateProject()}
            onToggleStar={handleToggleStar}
            onRequestRename={setRenameTarget}
            onRequestDelete={handleRequestDeleteProject}
            t={t}
          />
        )}

        {activeNav === "templates" && (
          <TemplatesView
            language={settings.language}
            onUseTemplate={handleUseTemplate}
            t={t}
          />
        )}

        {activeNav === "settings" && (
          <SettingsView
            projects={projects}
            activeProject={activeProject}
            trash={trash}
            consoleEntries={consoleEntries}
            settings={settings}
            modelsCatalog={modelsCatalog}
            focusEngineKey={focusSettingsEngine}
            onUpdateSettings={setSettings}
            onRefreshEngineModels={handleRefreshEngineModels}
            onRestoreCheckpoint={handleRestoreCheckpoint}
            onCreateManualCheckpoint={handleCreateManualCheckpoint}
            onClearConsole={() => {
              setConsoleEntries([]);
              pushToast("Preview console cleared", "info");
            }}
            onAddTestConsoleLog={() =>
              setConsoleEntries((prev) => [
                ...prev,
                {
                  id: generateId("log"),
                  level: "info",
                  message: `BHANU RAM BARIHA AI preview bridge active · ${activeProject?.name || "Workspace"}`,
                  timestamp: Date.now(),
                },
              ])
            }
            onRestoreBackup={handleRestoreBackup}
            onRestoreFromTrash={handleRestoreFromTrash}
            onDeleteFromTrashPermanently={(id) => {
              setTrash((prev) => prev.filter((item) => item.project.id !== id));
              pushToast("Deleted permanently", "info");
            }}
            onEmptyTrash={() => {
              setTrash([]);
              pushToast("Trash emptied", "info");
            }}
            onResetSettings={handleResetSettings}
            onClearChatHistory={handleClearChatHistory}
            onClearCache={handleClearCache}
            onCloseSettings={closeSettingsScreen}
            onToast={pushToast}
            t={t}
          />
        )}

        {activeNav === "usage" && (
          <UsageView
            settings={settings}
            usage={usage}
            onChangePlan={(planTier) =>
              setSettings((prev) => ({ ...prev, planTier }))
            }
            onChangeShownWindow={(shownUsageWindow) =>
              setSettings((prev) => ({ ...prev, shownUsageWindow }))
            }
            t={t}
          />
        )}

        {activeNav === "help" && <HelpView language={settings.language} t={t} />}
      </AppShell>
    </MotionConfig>
  );
}
