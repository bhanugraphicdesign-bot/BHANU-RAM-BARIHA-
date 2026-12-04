import React from "react";
import { Reorder } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  AccentColorId,
  AppSettings,
  DepthLevel,
  FontSizeLevel,
  GlassBlurLevel,
  HomeDefaultTab,
  HomeWidgetId,
  ThemeMode,
  UILanguage,
} from "../../types/project.ts";
import { ACCENT_COLORS, THEME_PRESETS } from "../../data/settingsDefaults.ts";
import { formatBytes, getStorageStats } from "../../services/projectStore.ts";
import {
  GlassButton,
  GlassSegmentedControl,
  GlassToggle,
  Tilt3D,
} from "../GlassPrimitives.tsx";
import { StemMessageBody } from "../StemRenderer.tsx";

interface GeneralSubPageProps {
  settings: AppSettings;
  onUpdateSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onClearCache: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export function ThemesSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: GeneralSubPageProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
        Choose a live theme preset. Every surface, orb gradient, and glass reflection updates immediately across BHANU RAM BARIHA AI.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {THEME_PRESETS.map((preset) => {
          const active = settings.themePreset === preset.id;
          return (
            <Tilt3D key={preset.id} maxTilt={6} roundedClass="rounded-[24px]">
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings((prev) => ({
                    ...prev,
                    themePreset: preset.id,
                    themeMode:
                      preset.id === "pure-white"
                        ? "light"
                        : preset.id === "amoled" ||
                          preset.id === "dracula" ||
                          preset.id === "nord" ||
                          preset.id === "ocean" ||
                          preset.id === "sunset"
                        ? "dark"
                        : prev.themeMode,
                    theme:
                      preset.id === "pure-white"
                        ? "light"
                        : preset.id === "liquid-glass"
                        ? prev.theme
                        : "dark",
                  }));
                  onToast(`${preset.name} theme applied`, "success");
                }}
                className={`w-full text-left rounded-[24px] p-3.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 ${
                  active
                    ? "glass-raised ring-2 ring-blue-500/80 dark:ring-sky-400/80"
                    : "glass-surface hover:bg-white/60 dark:hover:bg-white/10"
                }`}
              >
                {/* Live Mini Window Preview */}
                <div
                  style={{ background: preset.previewBg }}
                  className="relative h-28 rounded-[16px] overflow-hidden p-3 border border-white/20 shadow-inner"
                >
                  <div
                    style={{ background: preset.previewOrbA }}
                    className="absolute -top-6 -left-6 h-20 w-20 rounded-full opacity-45 blur-xl"
                  />
                  <div
                    style={{ background: preset.previewOrbB }}
                    className="absolute -bottom-6 -right-6 h-20 w-20 rounded-full opacity-40 blur-xl"
                  />

                  <div className="relative z-10 h-full flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span
                        style={{ background: preset.previewCard, color: preset.previewText }}
                        className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-white/25 backdrop-blur-md"
                      >
                        BHANU RAM BARIHA AI
                      </span>
                      <span
                        style={{ background: preset.previewAccent }}
                        className="h-3.5 w-8 rounded-full shadow-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div
                        style={{ background: preset.previewCard }}
                        className="h-5 w-3/4 rounded-lg border border-white/20 backdrop-blur-md"
                      />
                      <div className="flex justify-end">
                        <div
                          style={{ background: preset.previewAccent }}
                          className="h-5 w-1/2 rounded-lg opacity-90"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Label & Active check */}
                <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white truncate">
                      {preset.name}
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {preset.subtitle}
                    </p>
                  </div>
                  {active && (
                    <span className="h-6 w-6 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-md">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </div>
              </button>
            </Tilt3D>
          );
        })}
      </div>
    </div>
  );
}

export function LanguageSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: GeneralSubPageProps) {
  const options: {
    id: UILanguage;
    title: string;
    native: string;
    desc: string;
  }[] = [
    {
      id: "en",
      title: "English",
      native: "English (Global)",
      desc: "Standard English labels, headings, and tooltips across the entire interface.",
    },
    {
      id: "hi",
      title: "Hindi",
      native: "हिन्दी (Devanagari)",
      desc: "संपूर्ण इंटरफ़ेस, बटन, मेनू और चैट सुझाव शुद्ध हिन्दी में।",
    },
    {
      id: "hinglish",
      title: "Hinglish",
      native: "Hinglish (Roman Hindi)",
      desc: "Everyday Indian Hinglish interface — e.g. 'Nayi Chat', 'Sidha Banao', 'Kya banana hai?'.",
    },
  ];

  return (
    <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10 overflow-hidden">
      {options.map((opt) => {
        const active = settings.language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              onUpdateSettings((prev) => ({ ...prev, language: opt.id }));
              onToast(`Interface language set to ${opt.title}`, "success");
            }}
            className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/40 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[14.5px] font-semibold text-[#1C1C1E] dark:text-white">
                  {opt.title}
                </p>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  · {opt.native}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {opt.desc}
              </p>
            </div>
            <span
              className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 transition-all ${
                active
                  ? "bg-blue-500 text-white shadow-[0_4px_12px_rgba(59,130,246,0.55)]"
                  : "glass-recessed"
              }`}
            >
              {active && <Check size={13} strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AppearanceSubPage({
  settings,
  onUpdateSettings,
}: GeneralSubPageProps) {
  const { appearance } = settings;

  const updateAppearance = (
    patch: Partial<AppSettings["appearance"]>
  ) => {
    onUpdateSettings((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {/* Theme Mode: Light / Dark / Auto */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Color Mode
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Auto follows your device system preference live.
            </p>
          </div>
          <GlassSegmentedControl<ThemeMode>
            layoutId="appearance-mode-seg"
            value={settings.themeMode}
            onChange={(themeMode) =>
              onUpdateSettings((prev) => ({ ...prev, themeMode }))
            }
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "auto", label: "Auto" },
            ]}
          />
        </div>

        {/* Font Size */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Font Size
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Scales text legibility across chats, menus, and settings.
            </p>
          </div>
          <GlassSegmentedControl<FontSizeLevel>
            layoutId="appearance-font-seg"
            value={appearance.fontSize}
            onChange={(fontSize) => updateAppearance({ fontSize })}
            options={[
              { value: "small", label: "Small" },
              { value: "medium", label: "Medium" },
              { value: "large", label: "Large" },
            ]}
          />
        </div>

        {/* Glass Blur Strength */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Glass Blur Strength
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust backdrop frost intensity over the ambient color orbs.
            </p>
          </div>
          <GlassSegmentedControl<GlassBlurLevel>
            layoutId="appearance-blur-seg"
            value={appearance.glassBlur}
            onChange={(glassBlur) => updateAppearance({ glassBlur })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
        </div>

        {/* 3D Depth Level */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              3D Depth Level
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Controls glass shadow elevation, bevel thickness, and 3D card tilt.
            </p>
          </div>
          <GlassSegmentedControl<DepthLevel>
            layoutId="appearance-depth-seg"
            value={appearance.depth3D}
            onChange={(depth3D) => updateAppearance({ depth3D })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
        </div>

        {/* Animations On/Off */}
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Spring Pop-up Animations
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Toggle floating orbs, shimmer sweeps, and spring motion.
            </p>
          </div>
          <GlassToggle
            checked={appearance.animations}
            onChange={(animations) => updateAppearance({ animations })}
            label={appearance.animations ? "On" : "Off"}
          />
        </div>

        {/* Accent Color */}
        <div className="p-4 sm:p-5 space-y-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Accent Colour
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Applies to primary 3D buttons, user chat bubbles, active tabs, and toggle knobs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_COLORS.map((accent) => {
              const selected = appearance.accentColor === accent.id;
              return (
                <button
                  key={accent.id}
                  type="button"
                  onClick={() =>
                    updateAppearance({ accentColor: accent.id as AccentColorId })
                  }
                  className={`rounded-full pl-2 pr-3.5 py-1.5 inline-flex items-center gap-2 text-xs font-medium cursor-pointer transition-all ${
                    selected
                      ? "glass-raised ring-2 ring-blue-400/80 text-[#1C1C1E] dark:text-white"
                      : "glass-btn-secondary"
                  }`}
                >
                  <span
                    style={{
                      background: accent.swatch,
                      boxShadow: `0 4px 12px ${accent.ring}`,
                    }}
                    className="h-4 w-4 rounded-full ring-1 ring-white/80 shrink-0"
                  />
                  <span>{accent.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PetsSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: GeneralSubPageProps) {
  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
            Corner Companion Pet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Sits in the bottom-right corner, thinks while BHANU RAM BARIHA AI builds, and celebrates every finished website.
          </p>
        </div>
        <GlassToggle
          checked={settings.pets.enabled}
          onChange={(enabled) => {
            onUpdateSettings((prev) => ({
              ...prev,
              pets: { ...prev.pets, enabled },
            }));
            onToast(enabled ? "Companion pet activated!" : "Companion pet hidden", "info");
          }}
          label={settings.pets.enabled ? "On" : "Off"}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {[
          {
            id: "robot" as const,
            name: "BarihaBot (3D Robot)",
            desc: "Glowing cyan visor, antenna signal when AI thinks, celebratory jump on build.",
            emoji: "🤖",
            gradient: "from-sky-400 via-blue-500 to-indigo-600",
          },
          {
            id: "cat" as const,
            name: "Mochi (3D Cat)",
            desc: "Warm golden studio cat that purrs on idle, tilts ears while thinking, and cheers on build.",
            emoji: "🐱",
            gradient: "from-amber-400 via-orange-500 to-rose-500",
          },
        ].map((pet) => {
          const active = settings.pets.character === pet.id;
          return (
            <button
              key={pet.id}
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  pets: { enabled: true, character: pet.id },
                }))
              }
              className={`rounded-[24px] p-4 text-left flex items-start gap-3.5 cursor-pointer transition-all ${
                active
                  ? "glass-raised ring-2 ring-blue-500/75 dark:ring-sky-400/75"
                  : "glass-surface hover:bg-white/55 dark:hover:bg-white/10"
              }`}
            >
              <div
                className={`icon-3d-squircle h-12 w-12 rounded-2xl bg-gradient-to-br ${pet.gradient} flex items-center justify-center text-2xl shrink-0`}
              >
                <span className="relative z-10">{pet.emoji}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
                    {pet.name}
                  </p>
                  {active && (
                    <span className="h-5 w-5 rounded-full bg-blue-500 text-white flex items-center justify-center">
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {pet.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const WIDGET_LABELS: Record<HomeWidgetId, { title: string; desc: string }> = {
  greeting: {
    title: "Greeting Headline",
    desc: "Centered 'How can I help you today?' / 'Aaj kya banana hai?' header",
  },
  suggestions: {
    title: "Suggestion Chips",
    desc: "Quick-start 3D tilting website & app idea chips",
  },
  recentProjects: {
    title: "Recent Projects Strip",
    desc: "Fast cards to resume your latest projects right from home",
  },
  templates: {
    title: "Quick Templates",
    desc: "Curated starter templates right below your greeting",
  },
  usageMeter: {
    title: "Usage Meter Card",
    desc: "Live 5h and 7d BHANU RAM BARIHA AI message credits bar",
  },
};

export function HomeScreenSubPage({
  settings,
  onUpdateSettings,
}: GeneralSubPageProps) {
  const { homeScreen } = settings;

  const setOrder = (order: HomeWidgetId[]) => {
    onUpdateSettings((prev) => ({
      ...prev,
      homeScreen: { ...prev.homeScreen, order },
    }));
  };

  const toggleWidget = (id: HomeWidgetId, next: boolean) => {
    onUpdateSettings((prev) => ({
      ...prev,
      homeScreen: {
        ...prev.homeScreen,
        visible: { ...prev.homeScreen.visible, [id]: next },
      },
    }));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= homeScreen.order.length) return;
    const copy = [...homeScreen.order];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    setOrder(copy);
  };

  return (
    <div className="space-y-4">
      {/* Default Tab */}
      <div className="glass-raised rounded-[26px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
            Default Launch Tab
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose which workspace opens when you tap Done or open BHANU RAM BARIHA AI.
          </p>
        </div>
        <GlassSegmentedControl<HomeDefaultTab>
          layoutId="home-default-tab-seg"
          value={homeScreen.defaultTab}
          onChange={(defaultTab) =>
            onUpdateSettings((prev) => ({
              ...prev,
              homeScreen: { ...prev.homeScreen, defaultTab },
            }))
          }
          options={[
            { value: "home", label: "Chat" },
            { value: "projects", label: "Projects" },
            { value: "templates", label: "Templates" },
          ]}
        />
      </div>

      {/* Drag-to-reorder Home Sections */}
      <div className="glass-raised rounded-[26px] p-4 sm:p-5 space-y-3">
        <div>
          <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
            Home Screen Blocks (Drag to Reorder)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Drag handles or use arrows to reorder what appears on an empty chat screen.
          </p>
        </div>

        <Reorder.Group
          axis="y"
          values={homeScreen.order}
          onReorder={setOrder}
          className="space-y-2"
        >
          {homeScreen.order.map((widgetId, idx) => {
            const info = WIDGET_LABELS[widgetId];
            const isOn = homeScreen.visible[widgetId];
            return (
              <Reorder.Item
                key={widgetId}
                value={widgetId}
                className="glass-surface rounded-2xl px-3.5 py-3 flex items-center justify-between gap-3 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical
                    size={16}
                    className="text-slate-400 dark:text-slate-500 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                      {info.title}
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                      {info.desc}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${info.title} up`}
                    className="h-7 w-7 rounded-full glass-btn-secondary flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp size={12} className="relative z-10" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === homeScreen.order.length - 1}
                    aria-label={`Move ${info.title} down`}
                    className="h-7 w-7 rounded-full glass-btn-secondary flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown size={12} className="relative z-10" />
                  </button>
                  <GlassToggle
                    checked={isOn}
                    onChange={(next) => toggleWidget(widgetId, next)}
                    label=""
                    ariaLabel={`Toggle ${info.title}`}
                  />
                </div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </div>
    </div>
  );
}

export function FilesStorageSubPage({
  settings,
  onUpdateSettings,
  onClearCache,
}: GeneralSubPageProps) {
  const stats = getStorageStats();
  const maxBrowserQuota = 5 * 1024 * 1024; // 5 MB typical localStorage budget
  const usedPct = Math.min(100, Math.round((stats.totalBytes / maxBrowserQuota) * 100));

  const uploadTypes: {
    key: keyof AppSettings["filesStorage"]["allowedTypes"];
    label: string;
    ext: string;
  }[] = [
    { key: "images", label: "Images & Logos", ext: "PNG, JPG, WebP, GIF" },
    { key: "svg", label: "Vector Graphics", ext: "SVG" },
    { key: "code", label: "Web Code Files", ext: "HTML, CSS, JS, TS" },
    { key: "text", label: "Documents & Notes", ext: "TXT, MD" },
    { key: "json", label: "Structured Data", ext: "JSON" },
  ];

  return (
    <div className="space-y-4">
      {/* Storage Breakdown */}
      <div className="glass-raised rounded-[26px] p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Browser Storage Used
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All projects and settings live locally in this browser.
            </p>
          </div>
          <span className="text-sm font-bold tabular-nums text-blue-600 dark:text-sky-400">
            {formatBytes(stats.totalBytes)} / 5 MB
          </span>
        </div>

        <div className="glass-recessed h-3 rounded-full p-0.5 overflow-hidden">
          <div
            style={{ width: `${Math.max(4, usedPct)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 transition-all"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            { label: "Projects", val: formatBytes(stats.projectsBytes) },
            { label: "Trash", val: formatBytes(stats.trashBytes) },
            { label: "Settings", val: formatBytes(stats.settingsBytes) },
            { label: "Cache", val: formatBytes(stats.cacheBytes) },
          ].map((item) => (
            <div key={item.label} className="glass-recessed rounded-2xl p-2.5">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="font-bold tabular-nums text-[#1C1C1E] dark:text-white mt-0.5">
                {item.val}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-1 flex justify-end">
          <GlassButton size="sm" variant="secondary" onClick={onClearCache}>
            <Trash2 size={13} />
            <span>Clear Cache</span>
          </GlassButton>
        </div>
      </div>

      {/* Max Upload Size & Allowed File Types */}
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Max Upload File Size
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Maximum size per attached image or reference file in chat.
            </p>
          </div>
          <GlassSegmentedControl<string>
            layoutId="upload-max-mb"
            value={String(settings.filesStorage.maxUploadMb)}
            onChange={(val) =>
              onUpdateSettings((prev) => ({
                ...prev,
                filesStorage: {
                  ...prev.filesStorage,
                  maxUploadMb: Number(val),
                },
              }))
            }
            options={[
              { value: "1", label: "1 MB" },
              { value: "2", label: "2 MB" },
              { value: "4", label: "4 MB" },
              { value: "8", label: "8 MB" },
              { value: "10", label: "10 MB" },
            ]}
          />
        </div>

        {uploadTypes.map((ut) => (
          <div
            key={ut.key}
            className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
          >
            <div>
              <p className="text-[13.5px] font-semibold text-[#1C1C1E] dark:text-white">
                {ut.label}
              </p>
              <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
                {ut.ext}
              </p>
            </div>
            <GlassToggle
              checked={settings.filesStorage.allowedTypes[ut.key]}
              onChange={(checked) =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  filesStorage: {
                    ...prev.filesStorage,
                    allowedTypes: {
                      ...prev.filesStorage.allowedTypes,
                      [ut.key]: checked,
                    },
                  },
                }))
              }
              label={settings.filesStorage.allowedTypes[ut.key] ? "Allowed" : "Off"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

const SAMPLE_STEM_TEXT = `Inline layout ratio formula: $r_{\\text{inner}} = r_{\\text{outer}} - p$ and responsive scale:

$$E = mc^2, \\quad \\text{FPS} = \\frac{1000}{\\Delta t}$$

\`\`\`mermaid
graph LR
  Prompt[User Idea] --> AI[BHANU RAM BARIHA AI]
  AI --> Live[Live Preview]
\`\`\`

\`\`\`chart
{"title": "Page Performance Score", "data": [{"label": "Speed", "value": 98}, {"label": "SEO", "value": 96}, {"label": "Mobile", "value": 100}]}
\`\`\``;

export function StemDiagramsSubPage({
  settings,
  onUpdateSettings,
}: GeneralSubPageProps) {
  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
            Render STEM Math, Mermaid & Charts
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
            Automatically renders KaTeX equations ($...$), Mermaid architecture diagrams, and data charts inside chat replies.
          </p>
        </div>
        <GlassToggle
          checked={settings.stemDiagrams}
          onChange={(stemDiagrams) =>
            onUpdateSettings((prev) => ({ ...prev, stemDiagrams }))
          }
          label={settings.stemDiagrams ? "On" : "Off"}
        />
      </div>

      {/* Live Preview */}
      <div className="glass-raised rounded-[26px] p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-sky-400">
          <Sparkles size={14} />
          <span>
            Live Chat Render Preview ({settings.stemDiagrams ? "Formatted" : "Plain Text"})
          </span>
        </div>
        <div className="chat-bubble-ai rounded-[22px] p-4 text-[13.5px]">
          <StemMessageBody
            text={SAMPLE_STEM_TEXT}
            enabled={settings.stemDiagrams}
          />
        </div>
      </div>
    </div>
  );
}
