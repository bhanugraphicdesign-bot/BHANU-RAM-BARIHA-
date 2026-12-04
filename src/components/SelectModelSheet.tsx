import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  type PanInfo,
} from "motion/react";
import {
  Check,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  Pencil,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import type {
  AppSettings,
  EngineId,
  ModelOption,
  UsageState,
  UsageWindow,
} from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { getEngineMeta } from "../data/engines.ts";
import { getWindowUsageMetrics } from "../services/usageStore.ts";
import { GlassButton, GlassSegmentedControl } from "./GlassPrimitives.tsx";

interface SelectModelSheetProps {
  open: boolean;
  onClose: () => void;
  engine: EngineId;
  selectedModelId: string;
  models: ModelOption[];
  settings: AppSettings;
  usage: UsageState;
  isRefreshing: boolean;
  onSelectModel: (modelId: string) => void;
  onRefreshModels: () => void;
  onChangeShownWindow: (w: UsageWindow) => void;
  onUpdateModelOverride: (
    modelId: string,
    patch: { customName?: string; hidden?: boolean }
  ) => void;
  t: TranslationStrings;
}

/**
 * Draggable 3D Glass Model Bottom Sheet (z-40, max-height 85% of viewport).
 * Exact internal order:
 * 1. Header (icon, title, count, Edit, Refresh)
 * 2. "Shown in chat" 5h/7d toggle
 * 3. Usage chips (5h and 7d)
 * 4. Model cards
 */
export function SelectModelSheet({
  open,
  onClose,
  engine,
  selectedModelId,
  models,
  settings,
  usage,
  isRefreshing,
  onSelectModel,
  onRefreshModels,
  onChangeShownWindow,
  onUpdateModelOverride,
  t,
}: SelectModelSheetProps) {
  const [editMode, setEditMode] = useState(false);
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) {
      setEditMode(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const meta = getEngineMeta(engine);
  const metrics5h = getWindowUsageMetrics(usage, settings.planTier, "5h");
  const metrics7d = getWindowUsageMetrics(usage, settings.planTier, "7d");

  const visibleModels = editMode
    ? models
    : models.filter((m) => !settings.modelOverrides[m.id]?.hidden);

  const visibleCount = models.filter(
    (m) => !settings.modelOverrides[m.id]?.hidden
  ).length;

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 95 || info.velocity.y > 450) {
      onClose();
    }
  };

  const renderEngineIcon = () => {
    if (engine === "opencode") return <Code2 size={18} strokeWidth={2.2} />;
    if (engine === "codex") return <Cpu size={18} strokeWidth={2.2} />;
    return <Sparkles size={18} strokeWidth={2.2} />;
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.selectModelTitle}
        >
          {/* Dimmed backdrop — tap outside to close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/45 dark:bg-black/65 backdrop-blur-sm"
          />

          {/* Bottom Sheet — max 85% viewport height, scrolls inside itself */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
            className="glass-raised relative z-10 w-full max-w-[560px] max-h-[85dvh] rounded-t-[28px] md:rounded-[28px] flex flex-col overflow-hidden"
          >
            {/* Grab Handle + Header (drag-to-close target) */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="shrink-0 touch-none select-none cursor-grab active:cursor-grabbing"
            >
              <div className="pt-3 pb-1.5 flex justify-center">
                <div className="glass-recessed h-1.5 w-12 rounded-full" />
              </div>

              <div className="px-4 sm:px-5 pb-3 pt-1 border-b border-white/45 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`avatar-3d h-10 w-10 rounded-full bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-white shrink-0 relative overflow-hidden`}
                  >
                    <div className="pointer-events-none absolute inset-x-[12%] top-[3%] h-[42%] rounded-full bg-gradient-to-b from-white/70 to-white/5" />
                    <span className="relative z-10">{renderEngineIcon()}</span>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-[15.5px] font-bold text-[#1C1C1E] dark:text-white tracking-tight truncate">
                      {t.selectModelTitle}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                      {meta.label} · {visibleCount} {t.modelsWord}
                    </p>
                  </div>
                </div>

                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <GlassButton
                    size="sm"
                    variant={editMode ? "primary" : "secondary"}
                    onClick={() => setEditMode((prev) => !prev)}
                  >
                    <Pencil size={12} />
                    <span>{editMode ? t.done : t.edit}</span>
                  </GlassButton>
                  <GlassButton
                    size="sm"
                    variant="secondary"
                    disabled={isRefreshing}
                    onClick={onRefreshModels}
                  >
                    <RefreshCw
                      size={12}
                      className={isRefreshing ? "animate-spin" : undefined}
                    />
                    <span>{t.refresh}</span>
                  </GlassButton>
                </div>
              </div>
            </div>

            {/* Scrollable Inner Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-4 sm:px-5 py-4 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {/* 2. "Shown in chat" 5h / 7d toggle */}
              <div className="glass-surface rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-[#1C1C1E] dark:text-slate-200">
                  {t.shownInChat}
                </span>
                <GlassSegmentedControl
                  layoutId="sheet-usage-window-toggle"
                  value={settings.shownUsageWindow}
                  onChange={onChangeShownWindow}
                  options={[
                    { value: "5h", label: "5h" },
                    { value: "7d", label: "7d" },
                  ]}
                />
              </div>

              {/* 3. Usage Chips: 5h and 7d */}
              <div className="grid grid-cols-2 gap-2.5">
                {[metrics5h, metrics7d].map((m) => (
                  <div
                    key={m.window}
                    className={`glass-surface rounded-2xl p-3 space-y-2 transition-all ${
                      settings.shownUsageWindow === m.window
                        ? "ring-2 ring-blue-400/55 dark:ring-sky-400/45"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-[#1C1C1E] dark:text-white uppercase tracking-wide">
                        {m.window}
                      </span>
                      <span
                        className={`text-[11px] font-semibold tabular-nums truncate ${m.textColorClass}`}
                      >
                        {m.percentLeft}% · {m.resetLabel}
                      </span>
                    </div>
                    <div className="glass-recessed h-2 w-full rounded-full overflow-hidden p-[1px]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${m.barColorClass}`}
                        style={{ width: `${Math.max(4, m.percentLeft)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. Model Cards */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400">
                    {t.allModelsLabel}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {visibleModels.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {visibleModels.map((model) => {
                    const override = settings.modelOverrides[model.id];
                    const displayName =
                      override?.customName?.trim() || model.name;
                    const isHidden = Boolean(override?.hidden);
                    const isActive = model.id === selectedModelId;

                    return (
                      <div
                        key={model.id}
                        className={`rounded-[20px] p-3.5 transition-all ${
                          isActive
                            ? "glass-raised ring-2 ring-blue-500/45"
                            : "glass-surface"
                        } ${isHidden ? "opacity-55" : ""}`}
                      >
                        {editMode ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={override?.customName ?? model.name}
                                onChange={(e) =>
                                  onUpdateModelOverride(model.id, {
                                    customName: e.target.value,
                                  })
                                }
                                placeholder={t.modelNamePlaceholder}
                                className="glass-recessed flex-1 min-w-0 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#1C1C1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                              />
                              <GlassButton
                                size="sm"
                                variant="secondary"
                                onClick={() =>
                                  onUpdateModelOverride(model.id, {
                                    hidden: !isHidden,
                                  })
                                }
                              >
                                {isHidden ? (
                                  <Eye size={12} />
                                ) : (
                                  <EyeOff size={12} />
                                )}
                                <span>
                                  {isHidden ? t.showModel : t.hideModel}
                                </span>
                              </GlassButton>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate px-1">
                              {model.id}
                            </p>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectModel(model.id);
                              onClose();
                            }}
                            className="w-full text-left flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-[14px] font-bold text-[#1C1C1E] dark:text-white truncate">
                                {displayName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                {model.description}
                              </p>
                            </div>

                            {isActive && (
                              <span className="glass-btn-primary rounded-full px-3 py-1 text-[11.5px] font-semibold inline-flex items-center gap-1 shrink-0">
                                <Check
                                  size={12}
                                  strokeWidth={2.6}
                                  className="relative z-10"
                                />
                                <span className="relative z-10">
                                  {t.activeBadge}
                                </span>
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
