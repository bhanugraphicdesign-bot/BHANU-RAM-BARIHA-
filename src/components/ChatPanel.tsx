import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Code2,
  Eye,
  FileText,
  Mic,
  MicOff,
  Plus,
  Redo2,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Undo2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import type {
  AppSettings,
  ChatAttachment,
  EngineId,
  HomeWidgetId,
  ModelOption,
  Project,
  SlashCommandItem,
  TemplateItem,
  UILanguage,
  UsageState,
} from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { SUGGESTION_CHIPS, TEMPLATE_CATALOG } from "../data/templates.ts";
import { getShortModelLabel } from "../data/engines.ts";
import { generateId } from "../services/projectStore.ts";
import { getWindowUsageMetrics } from "../services/usageStore.ts";
import {
  extractHtmlFromMessage,
  formatRelativeDate,
  formatTime,
} from "../utils/htmlExtractor.ts";
import { getSpeechLangCode } from "../utils/jarvisSpeech.ts";
import { EngineTabs } from "./EngineTabs.tsx";
import { GlassButton, ProjectAvatar } from "./GlassPrimitives.tsx";
import { StemMessageBody } from "./StemRenderer.tsx";

interface SpeechRecognitionEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface ChatPanelProps {
  project: Project;
  allProjects: Project[];
  settings: AppSettings;
  usage: UsageState;
  activeModelOption: ModelOption | undefined;
  inputValue: string;
  attachments: ChatAttachment[];
  onChangeInput: (val: string) => void;
  onAddAttachments: (files: ChatAttachment[]) => void;
  onRemoveAttachment: (id: string) => void;
  onSelectEngine: (engine: EngineId) => void;
  onOpenModelSheet: () => void;
  onSelectProject: (id: string) => void;
  onUseTemplate: (tpl: TemplateItem) => void;
  onSendMessage: (text: string, forceBuild?: boolean) => void;
  onStopStreaming: () => void;
  onRetryMessage: (retryPrompt: string) => void;
  onVoiceUnsupported: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  isStreaming: boolean;
  streamingPhase: "chat" | "building";
  streamingText: string;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onOpenPreview: () => void;
  onOpenCode: () => void;
  hasHtml: boolean;
  language: UILanguage;
  t: TranslationStrings;
}

export function ChatPanel({
  project,
  allProjects,
  settings,
  usage,
  activeModelOption,
  inputValue,
  attachments,
  onChangeInput,
  onAddAttachments,
  onRemoveAttachment,
  onSelectEngine,
  onOpenModelSheet,
  onSelectProject,
  onUseTemplate,
  onSendMessage,
  onStopStreaming,
  onRetryMessage,
  onVoiceUnsupported,
  onToast,
  isStreaming,
  streamingPhase,
  streamingText,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenPreview,
  onOpenCode,
  hasHtml,
  language,
  t,
}: ChatPanelProps) {
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [slashIndex, setSlashIndex] = useState(0);

  const isHomeView = project.messages.length === 0 && !isStreaming;

  useEffect(() => {
    if (!isHomeView) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [isHomeView, project.messages.length, streamingText, isStreaming]);

  // Keep chat scrolled to latest message when mobile on-screen keyboard opens
  useEffect(() => {
    if (isHomeView) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const handleKeyboardResize = () => {
      window.requestAnimationFrame(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
      });
    };
    vv.addEventListener("resize", handleKeyboardResize);
    return () => vv.removeEventListener("resize", handleKeyboardResize);
  }, [isHomeView]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Slash commands popup matching
  const slashQuery = useMemo(() => {
    if (!inputValue.startsWith("/")) return null;
    if (inputValue.includes(" ")) return null;
    return inputValue.toLowerCase();
  }, [inputValue]);

  const matchingSlashCommands = useMemo(() => {
    if (slashQuery === null) return [];
    return settings.slashCommands.filter(
      (c) =>
        c.enabled &&
        (c.command.toLowerCase().startsWith(slashQuery) ||
          c.label.toLowerCase().includes(slashQuery.slice(1)))
    );
  }, [settings.slashCommands, slashQuery]);

  useEffect(() => {
    setSlashIndex(0);
  }, [slashQuery]);

  const applySlashCommand = (cmd: SlashCommandItem) => {
    onChangeInput(cmd.promptTemplate);
    inputRef.current?.focus();
  };

  // Optional Jarvis passive wake word ("Hey BHANU RAM BARIHA AI") listener
  useEffect(() => {
    if (!settings.jarvis.enabled || !settings.jarvis.wakeWord || isListening) {
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    let active = true;
    const wakeRec = new SpeechRec();
    wakeRec.lang = getSpeechLangCode(settings.jarvis.voiceLanguage);
    wakeRec.continuous = true;
    wakeRec.interimResults = true;

    wakeRec.onresult = (event) => {
      if (!active) return;
      let latest = "";
      for (let i = 0; i < event.results.length; i++) {
        latest += ` ${event.results[i]?.[0]?.transcript ?? ""}`;
      }
      const lower = latest.toLowerCase();
      if (/hey\s+(bhanu\s+ram\s+)?bariha\s*ai|he\s+(bhanu\s+ram\s+)?bariha\s*ai/i.test(lower)) {
        const afterWake = lower
          .replace(/.*hey\s+(bhanu\s+ram\s+)?bariha\s*ai/i, "")
          .trim();
        onToast("Jarvis heard 'Hey BHANU RAM BARIHA AI'!", "info");
        if (afterWake.length > 3) {
          onChangeInput(afterWake);
        }
        inputRef.current?.focus();
      }
    };

    wakeRec.onerror = () => {
      // Quietly stop if microphone permission isn't granted yet
    };

    try {
      wakeRec.start();
    } catch {
      // Browser may require gesture
    }

    return () => {
      active = false;
      try {
        wakeRec.stop();
      } catch {
        // ignore
      }
    };
  }, [
    settings.jarvis.enabled,
    settings.jarvis.wakeWord,
    settings.jarvis.voiceLanguage,
    isListening,
    onChangeInput,
    onToast,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isStreaming) {
      onStopStreaming();
      return;
    }
    if (matchingSlashCommands.length > 0) {
      applySlashCommand(
        matchingSlashCommands[slashIndex] ?? matchingSlashCommands[0]
      );
      return;
    }
    const trimmed = inputValue.trim();
    if (!trimmed && attachments.length === 0) return;
    onSendMessage(trimmed, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (matchingSlashCommands.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashIndex((i) => (i + 1) % matchingSlashCommands.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashIndex(
          (i) =>
            (i - 1 + matchingSlashCommands.length) % matchingSlashCommands.length
        );
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        onChangeInput("");
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        applySlashCommand(
          matchingSlashCommands[slashIndex] ?? matchingSlashCommands[0]
        );
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isStreaming) return;
      const trimmed = inputValue.trim();
      if (!trimmed && attachments.length === 0) return;
      onSendMessage(trimmed, false);
    }
  };

  const allowedAcceptAttr = useMemo(() => {
    const types = settings.filesStorage.allowedTypes;
    const list: string[] = [];
    if (types.images) list.push("image/png,image/jpeg,image/webp,image/gif");
    if (types.svg) list.push(".svg,image/svg+xml");
    if (types.code) list.push(".html,.css,.js,.ts");
    if (types.text) list.push(".txt,.md");
    if (types.json) list.push(".json");
    return list.join(",") || "image/*";
  }, [settings.filesStorage.allowedTypes]);

  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const maxBytes = settings.filesStorage.maxUploadMb * 1024 * 1024;
    const loaded: ChatAttachment[] = [];
    let skippedLarge = false;

    for (const file of Array.from(fileList).slice(0, 4)) {
      if (file.size > maxBytes) {
        skippedLarge = true;
        continue;
      }
      const isImage = file.type.startsWith("image/");
      if (isImage) {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const res = String(reader.result || "");
            const idx = res.indexOf(",");
            resolve(idx >= 0 ? res.slice(idx + 1) : res);
          };
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
        if (base64) {
          loaded.push({
            id: generateId("att"),
            name: file.name,
            mimeType: file.type || "image/png",
            data: base64,
            isImage: true,
          });
        }
      } else {
        const text = await file.text().catch(() => "");
        if (text) {
          loaded.push({
            id: generateId("att"),
            name: file.name,
            mimeType: file.type || "text/plain",
            data: text.slice(0, 12000),
            isImage: false,
          });
        }
      }
    }

    if (skippedLarge) {
      onToast(
        `Skipped file larger than ${settings.filesStorage.maxUploadMb} MB limit.`,
        "error"
      );
    }
    if (loaded.length > 0) {
      onAddAttachments(loaded);
    }
    e.target.value = "";
  };

  const toggleVoiceTyping = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      onVoiceUnsupported();
      return;
    }

    const recognition = new SpeechRec();
    const speechLang = settings.jarvis.enabled
      ? settings.jarvis.voiceLanguage
      : language;
    recognition.lang = getSpeechLangCode(speechLang);
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i]?.[0]?.transcript ?? "";
      }
      if (transcript.trim()) {
        onChangeInput(
          inputValue.trim()
            ? `${inputValue.trim()} ${transcript.trim()}`
            : transcript.trim()
        );
        inputRef.current?.focus();
      }
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const showJustBuildShortcut =
    !isStreaming &&
    !hasHtml &&
    project.messages.length > 0 &&
    project.messages.some((m) => m.role === "assistant" && !m.isError);

  const streamingExtracted = streamingText
    ? extractHtmlFromMessage(streamingText)
    : null;

  const activeUsage = getWindowUsageMetrics(
    usage,
    settings.planTier,
    settings.shownUsageWindow
  );
  const usage5h = getWindowUsageMetrics(usage, settings.planTier, "5h");
  const usage7d = getWindowUsageMetrics(usage, settings.planTier, "7d");

  const modelChipLabel = getShortModelLabel(
    activeModelOption,
    settings.modelOverrides[project.modelId]?.customName
  );

  const recentProjectsList = useMemo(
    () => [...allProjects].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8),
    [allProjects]
  );

  const renderHomeWidget = (widgetId: HomeWidgetId) => {
    if (!settings.homeScreen.visible[widgetId]) return null;

    if (widgetId === "greeting") {
      return (
        <div key="greeting" className="w-full text-center">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="text-[28px] md:text-[34px] min-[1200px]:text-[40px] font-bold tracking-tight text-[#1C1E24] dark:text-[#F2F5FA] text-balance leading-[1.16]"
          >
            {t.greetingHeading}
          </motion.h1>
          <p className="text-[14px] md:text-[15px] text-[#4B5568] dark:text-slate-300 mt-2 max-w-lg mx-auto leading-relaxed font-medium">
            {t.emptyChatSubtitle}
          </p>
        </div>
      );
    }

    if (widgetId === "suggestions") {
      return (
        <div
          key="suggestions"
          className="w-full grid grid-cols-2 md:grid-cols-3 min-[1200px]:flex min-[1200px]:flex-wrap min-[1200px]:items-center min-[1200px]:justify-center gap-2.5 md:gap-3"
        >
          {SUGGESTION_CHIPS.map((chip, idx) => (
            <motion.button
              key={chip.id}
              type="button"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 30,
                delay: idx * 0.03,
              }}
              onClick={() => onSendMessage(chip.prompt, false)}
              className="glass-btn-secondary rounded-full min-h-[48px] min-[1200px]:h-[52px] px-3.5 md:px-4 py-2 text-[13px] min-[1200px]:text-[14px] font-bold text-[#1C1E24] dark:text-[#F2F5FA] inline-flex items-center justify-start md:justify-center gap-2.5 w-full min-[1200px]:w-auto odd:last:col-span-2 md:odd:last:col-span-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
            >
              <ProjectAvatar
                iconKey={chip.iconKey}
                gradient={chip.gradient}
                size="sm"
              />
              <span className="relative z-10 text-left leading-snug whitespace-normal min-[1200px]:whitespace-nowrap">
                {language === "hi" ? chip.labelHi : chip.labelEn}
              </span>
            </motion.button>
          ))}
        </div>
      );
    }

    if (widgetId === "recentProjects") {
      if (recentProjectsList.length === 0) return null;
      return (
        <div key="recentProjects" className="w-full min-w-0 space-y-2.5">
          <p className="text-[12.5px] font-bold text-[#4B5568] dark:text-slate-300 px-1">
            {t.filterRecent} {t.navProjects}
          </p>
          <div className="w-full overflow-x-auto no-scrollbar glass-scroll pb-2 -mx-1 px-1">
            <div className="flex items-stretch gap-3 w-max">
              {recentProjectsList.map((p) => (
                <motion.button
                  key={p.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={() => onSelectProject(p.id)}
                  className="glass-raised shrink-0 w-[204px] md:w-[224px] rounded-[28px] p-3.5 flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
                >
                  <ProjectAvatar
                    iconKey={p.iconKey}
                    gradient={p.gradient}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 relative z-10">
                    <p className="text-[13.5px] font-bold text-[#1C1E24] dark:text-[#F2F5FA] truncate">
                      {!p.hasCustomName && p.versions.length === 0
                        ? t.newChatTitle
                        : p.name}
                    </p>
                    <p className="text-[11.5px] text-[#647087] dark:text-slate-400 truncate tabular-nums">
                      {p.versions.length > 0
                        ? `v${p.versions.length}`
                        : t.noVersionsYet}{" "}
                      · {formatRelativeDate(p.updatedAt)}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (widgetId === "templates") {
      return (
        <div key="templates" className="w-full min-w-0 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
            {t.templatesPageTitle}
          </p>
          <div className="w-full overflow-x-auto glass-scroll pb-1.5">
            <div className="flex items-stretch gap-2.5 w-max">
              {TEMPLATE_CATALOG.slice(0, 4).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="glass-raised shrink-0 w-[210px] rounded-[20px] p-3 text-left space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <ProjectAvatar
                      iconKey={tpl.iconKey}
                      gradient={tpl.gradient}
                      size="sm"
                    />
                    <p className="text-xs font-semibold text-[#1C1C1E] dark:text-white truncate">
                      {language === "hi" ? tpl.titleHi : tpl.titleEn}
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {language === "hi" ? tpl.subtitleHi : tpl.subtitleEn}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (widgetId === "usageMeter") {
      return (
        <div
          key="usageMeter"
          className="w-full max-w-md mx-auto glass-raised rounded-2xl p-3.5 grid grid-cols-2 gap-3 text-left"
        >
          {[
            { label: "5h credits", m: usage5h },
            { label: "7d credits", m: usage7d },
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {item.label}
                </span>
                <span
                  className={`font-bold tabular-nums ${item.m.textColorClass}`}
                >
                  {item.m.percentLeft}%
                </span>
              </div>
              <div className="glass-recessed h-2 rounded-full overflow-hidden p-0.5">
                <div
                  style={{ width: `${item.m.percentLeft}%` }}
                  className={`h-full rounded-full ${item.m.barColorClass}`}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <section className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
      {/* Compact Undo/Redo Sub-Bar (Engine tabs are hidden once the first message is sent for maximum chat room) */}
      {!isHomeView && project.versions.length > 1 && (
        <div className="shrink-0 px-4 py-2 border-b border-white/40 dark:border-white/10 flex items-center justify-end gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={!canUndo || isStreaming}
              onClick={onUndo}
            >
              <Undo2 size={13} />
              <span>{t.undo}</span>
            </GlassButton>
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={!canRedo || isStreaming}
              onClick={onRedo}
            >
              <Redo2 size={13} />
              <span>{t.redo}</span>
            </GlassButton>
          </div>
        </div>
      )}

      {/* Main Scrollable Viewport: Either Centered Home Screen (~45% vertical) OR Chat Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-4 md:px-6 py-3 pb-5">
        {isHomeView ? (
          <div className="min-h-full w-full flex flex-col items-center">
            {/* Weighted spacer places content block slightly above vertical center (~45%) */}
            <div className="flex-[0.82] min-h-2" />
            <div className="w-full md:max-w-[640px] min-[1200px]:max-w-[760px] flex flex-col items-center gap-5 md:gap-6">
              {/* 1. Engine Tabs Pill: Antigravity | OpenCode | Codex */}
              <EngineTabs
                activeEngine={project.engine}
                settings={settings}
                onSelectEngine={onSelectEngine}
                onOpenModelSheet={onOpenModelSheet}
              />

              {/* 2–4. Greeting, Sub-text, Suggestion Chips, Recent Projects Row */}
              {settings.homeScreen.order.map((wId) => renderHomeWidget(wId))}
            </div>
            <div className="flex-1 min-h-4" />
          </div>
        ) : (
          <div className="w-full max-w-[760px] mx-auto min-w-0 space-y-4 pt-1">
            <AnimatePresence initial={false}>
              {project.messages.map((msg) => {
                const isUser = msg.role === "user";
                const parsed = isUser
                  ? {
                      explanation: msg.content,
                      html: null,
                      isStreamingCode: false,
                    }
                  : extractHtmlFromMessage(msg.content);

                const linkedVersion = msg.versionId
                  ? project.versions.find((v) => v.id === msg.versionId)
                  : undefined;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, scale: 0.95, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className={`w-full min-w-0 flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 mb-1.5 px-1 tabular-nums max-w-full ${
                        isUser ? "flex-row-reverse" : ""
                      }`}
                    >
                      {!isUser && (
                        <span
                          aria-hidden="true"
                          className="brand-logo-badge h-5 w-5 rounded-[6px] inline-flex items-center justify-center shrink-0 text-white"
                        >
                          <Sparkles
                            size={11}
                            strokeWidth={2.3}
                            className="relative z-10"
                          />
                        </span>
                      )}
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {isUser ? t.you : "BHANU RAM BARIHA AI"}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatTime(msg.createdAt)}</span>
                    </div>

                    {msg.isError ? (
                      <div className="chat-bubble-ai max-w-[85%] min-[1200px]:max-w-[70%] min-w-0 rounded-[20px] rounded-tl-[6px] px-4 py-3 border-red-300/60 dark:border-red-500/35 [overflow-wrap:anywhere]">
                        <p className="text-[14px] font-semibold text-red-700 dark:text-red-300">
                          {t.errorHeadline}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed [overflow-wrap:anywhere]">
                          {msg.errorDetail || msg.content}
                        </p>
                        {msg.retryPrompt && (
                          <div className="mt-3">
                            <GlassButton
                              variant="primary"
                              size="sm"
                              onClick={() => onRetryMessage(msg.retryPrompt!)}
                            >
                              <RotateCcw size={13} />
                              <span>{t.retry}</span>
                            </GlassButton>
                          </div>
                        )}
                      </div>
                    ) : isUser ? (
                      <div className="chat-bubble-user max-w-[85%] min-[1200px]:max-w-[70%] min-w-0 rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[14px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] space-y-2">
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2 relative z-10">
                            {msg.attachments.map((att) =>
                              att.isImage ? (
                                <img
                                  key={att.id}
                                  src={`data:${att.mimeType};base64,${att.data}`}
                                  alt={att.name}
                                  className="h-14 w-14 rounded-xl object-cover ring-1 ring-white/60 shadow-sm"
                                />
                              ) : (
                                <span
                                  key={att.id}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium text-white"
                                >
                                  <FileText size={12} />
                                  <span className="max-w-[130px] truncate">
                                    {att.name}
                                  </span>
                                </span>
                              )
                            )}
                          </div>
                        )}
                        {msg.content && (
                          <span className="relative z-10 block [overflow-wrap:anywhere]">
                            {msg.content}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="chat-bubble-ai max-w-[85%] min-[1200px]:max-w-[70%] min-w-0 rounded-[20px] rounded-tl-[6px] px-4 py-3 text-[14px] leading-relaxed [overflow-wrap:anywhere]">
                        {parsed.explanation && (
                          <StemMessageBody
                            text={parsed.explanation}
                            enabled={settings.stemDiagrams}
                          />
                        )}

                        {linkedVersion && (
                          <div className="mt-3 pt-3 border-t border-slate-300/45 dark:border-white/12 flex flex-wrap items-center justify-between gap-2.5">
                            <div>
                              <p className="text-[13px] font-semibold text-[#1C1C1E] dark:text-white">
                                {t.websiteReadyLabel}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                                {t.versionLabel} {linkedVersion.versionNumber}
                              </p>
                            </div>
                            <div className="flex items-center flex-wrap gap-2">
                              <GlassButton
                                variant="primary"
                                size="sm"
                                onClick={onOpenPreview}
                              >
                                <Eye size={13} />
                                <span>{t.openPreview}</span>
                              </GlassButton>
                              <GlassButton
                                variant="secondary"
                                size="sm"
                                onClick={onOpenCode}
                              >
                                <Code2 size={13} />
                                <span>{t.viewCode}</span>
                              </GlassButton>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Active Streaming Response */}
            <AnimatePresence>
              {isStreaming && (
                <motion.div
                  key="streaming-bubble"
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="w-full min-w-0 flex flex-col items-start"
                >
                  <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 mb-1.5 px-1 max-w-full">
                    <span
                      aria-hidden="true"
                      className="brand-logo-badge h-5 w-5 rounded-[6px] inline-flex items-center justify-center shrink-0 text-white"
                    >
                      <Sparkles
                        size={11}
                        strokeWidth={2.3}
                        className="relative z-10"
                      />
                    </span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                      BHANU RAM BARIHA AI
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {streamingPhase === "building"
                        ? t.buildingCodeStatus
                        : t.thinkingStatus}
                    </span>
                  </div>

                  {!streamingText ? (
                    <div className="chat-bubble-ai rounded-full px-4 py-3 inline-flex items-center gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                          transition={{
                            duration: 0.72,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: dot * 0.14,
                          }}
                          className="h-2 w-2 rounded-full bg-gradient-to-b from-sky-300 to-blue-600"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="chat-bubble-ai max-w-[85%] min-[1200px]:max-w-[70%] min-w-0 rounded-[20px] rounded-tl-[6px] px-4 py-3 text-[14px] leading-relaxed [overflow-wrap:anywhere]">
                      {streamingExtracted?.explanation && (
                        <StemMessageBody
                          text={streamingExtracted.explanation}
                          enabled={settings.stemDiagrams}
                        />
                      )}

                      {(streamingExtracted?.isStreamingCode ||
                        streamingPhase === "building") && (
                        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-sky-300">
                          <span className="inline-flex items-center gap-1">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                animate={{ y: [0, -3, 0] }}
                                transition={{
                                  duration: 0.68,
                                  repeat: Infinity,
                                  delay: dot * 0.12,
                                }}
                                className="h-1.5 w-1.5 rounded-full bg-blue-500 dark:bg-sky-400"
                              />
                            ))}
                          </span>
                          <span>{t.buildingCodeStatus}</span>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={scrollEndRef} className="h-2" />
          </div>
        )}
      </div>

      {/* Bottom Docked / Floating Liquid Glass Input Bar (12px mobile edge margin, 24px desktop bottom float on Home) */}
      <div
        className={`relative shrink-0 w-full px-3 md:px-4 pt-2 ${
          isHomeView
            ? "pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[1200px]:pb-6"
            : "pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[1200px]:pb-4 border-t border-white/30 dark:border-white/10"
        }`}
      >
        <div className="relative w-full md:max-w-[640px] min-[1200px]:max-w-[760px] mx-auto flex flex-col">
          {/* Slash Commands Pop-up Menu */}
          <AnimatePresence>
            {matchingSlashCommands.length > 0 && !isStreaming && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="glass-raised absolute bottom-full inset-x-0 mb-2 rounded-[28px] p-2.5 z-20 max-h-[220px] overflow-y-auto glass-scroll"
              >
                <div className="relative z-10 px-2.5 py-1 text-[11px] font-bold tracking-wider text-[#4B5568] dark:text-slate-400 flex items-center gap-1.5">
                  <Zap size={12} className="text-amber-500" />
                  <span>Slash Commands</span>
                </div>
                <div className="relative z-10 space-y-1">
                  {matchingSlashCommands.map((cmd, idx) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => applySlashCommand(cmd)}
                      className={`w-full rounded-2xl px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        idx === slashIndex
                          ? "glass-segment-active text-[#101A30] dark:text-white"
                          : "hover:bg-white/45 dark:hover:bg-white/10 text-[#1C1E24] dark:text-slate-200"
                      }`}
                    >
                      <div className="min-w-0 truncate relative z-10">
                        <span className="font-mono text-xs font-bold">
                          {cmd.command}
                        </span>
                        <span className="text-xs ml-2 opacity-85">
                          {cmd.description}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Just Build shortcut: sits right-aligned 12px above the input bar, never overlapping messages */}
          {showJustBuildShortcut && (
            <div className="flex items-center justify-end mb-3">
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  onSendMessage(
                    language === "hi"
                      ? "सीधा बनाओ (sensible defaults के साथ)"
                      : "Just build it with sensible defaults",
                    true
                  )
                }
              >
                <Wand2 size={14} />
                <span>{t.justBuild}</span>
              </GlassButton>
            </div>
          )}

          {/* Voice listening indicator */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-3 py-1 mb-2 text-xs font-bold text-blue-700 dark:text-sky-300"
              >
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                <span>{t.voiceListening}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Attached Images / Files Preview Strip */}
          <AnimatePresence>
            {attachments.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center flex-wrap gap-2 px-1 mb-2"
              >
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="glass-raised rounded-2xl p-1.5 pr-2 inline-flex items-center gap-1.5 max-w-full"
                  >
                    {att.isImage ? (
                      <img
                        src={`data:${att.mimeType};base64,${att.data}`}
                        alt={att.name}
                        className="relative z-10 h-8 w-8 rounded-lg object-cover ring-1 ring-white/60 shrink-0"
                      />
                    ) : (
                      <span className="relative z-10 h-8 w-8 rounded-lg bg-blue-500/15 text-blue-600 dark:text-sky-300 flex items-center justify-center shrink-0">
                        <FileText size={14} />
                      </span>
                    )}
                    <span className="relative z-10 text-xs font-bold text-[#1C1E24] dark:text-white max-w-[110px] truncate">
                      {att.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveAttachment(att.id)}
                      aria-label={`Remove ${att.name}`}
                      className="relative z-10 h-5 w-5 rounded-full hover:bg-slate-400/25 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={allowedAcceptAttr}
            onChange={handleFileSelection}
            className="hidden"
          />

          {/* 28px Radius, 64px Tall Liquid Glass Input Capsule — Order: + attach, text field, mic, model name + usage %, Send/Stop */}
          <form
            onSubmit={handleSubmit}
            className="glass-input-bar rounded-[28px] min-h-[64px] px-2.5 py-2 flex flex-wrap md:flex-nowrap items-center gap-2 focus-within:ring-2 focus-within:ring-blue-400/60"
          >
            {/* Row 1 on mobile / Left group on tablet+desktop: + attach & text field */}
            <div className="relative z-10 flex items-center gap-2 flex-1 min-w-0 basis-full md:basis-auto">
              {/* 1. + Attach */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={isStreaming}
                aria-label={t.attachFileTooltip}
                title={t.attachFileTooltip}
                className="glass-btn-secondary h-11 w-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45"
              >
                <Plus size={18} strokeWidth={2.4} className="relative z-10" />
              </motion.button>

              {/* 2. Text Field */}
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => onChangeInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (!isHomeView) {
                    window.setTimeout(() => {
                      scrollEndRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "end",
                      });
                    }, 180);
                  }
                }}
                disabled={isStreaming}
                placeholder={t.inputPlaceholder}
                aria-label={t.inputPlaceholder}
                className="flex-1 min-w-0 bg-transparent text-[15px] font-medium text-[#1C1E24] dark:text-[#F2F5FA] placeholder:text-[#647087] dark:placeholder:text-slate-400 focus:outline-none py-2 px-1"
              />
            </div>

            {/* Row 2 on mobile / Right group on tablet+desktop: mic, model name + usage %, Send/Stop */}
            <div className="relative z-10 flex items-center justify-between md:justify-end gap-2 w-full md:w-auto shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                {/* 3. Mic */}
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={toggleVoiceTyping}
                  disabled={isStreaming}
                  aria-label="Voice typing"
                  title={
                    settings.jarvis.enabled
                      ? "Jarvis Voice Assistant"
                      : "Voice typing (Hindi / English)"
                  }
                  className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-45 ${
                    isListening ? "glass-btn-danger" : "glass-btn-secondary"
                  }`}
                >
                  {isListening ? (
                    <MicOff size={16} className="relative z-10" />
                  ) : (
                    <Mic size={16} className="relative z-10" />
                  )}
                </motion.button>

                {/* 4. Model Name with Usage % */}
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  onClick={onOpenModelSheet}
                  className="glass-btn-secondary h-11 rounded-full px-3.5 text-[12.5px] font-bold inline-flex items-center gap-1.5 max-w-[180px] md:max-w-[200px] min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
                >
                  <span className="relative z-10 truncate text-[#1C1E24] dark:text-[#F2F5FA]">
                    {modelChipLabel}
                  </span>
                  <span aria-hidden="true" className="relative z-10 opacity-45 shrink-0">
                    ·
                  </span>
                  <span
                    className={`relative z-10 font-bold tabular-nums shrink-0 ${activeUsage.textColorClass}`}
                  >
                    {activeUsage.percentLeft}%
                  </span>
                  <ChevronDown
                    size={13}
                    className="relative z-10 text-[#4B5568] dark:text-slate-300 shrink-0"
                  />
                </motion.button>
              </div>

              {/* 5. Send / Stop */}
              {isStreaming ? (
                <GlassButton
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={onStopStreaming}
                  className="!h-11"
                >
                  <Square size={12} fill="currentColor" />
                  <span>{t.stop}</span>
                </GlassButton>
              ) : (
                <GlassButton
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!inputValue.trim() && attachments.length === 0}
                  className="!h-11"
                >
                  <Send size={14} strokeWidth={2.3} />
                  <span>{t.send}</span>
                </GlassButton>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
