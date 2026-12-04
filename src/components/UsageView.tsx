import React from "react";
import { motion } from "motion/react";
import type {
  AppSettings,
  PlanTier,
  UsageState,
  UsageWindow,
} from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { ENGINE_LIST } from "../data/engines.ts";
import { getWindowUsageMetrics, PLAN_LIMITS } from "../services/usageStore.ts";
import { GlassSegmentedControl, Tilt3D } from "./GlassPrimitives.tsx";

interface UsageViewProps {
  settings: AppSettings;
  usage: UsageState;
  onChangePlan: (plan: PlanTier) => void;
  onChangeShownWindow: (w: UsageWindow) => void;
  t: TranslationStrings;
}

export function UsageView({
  settings,
  usage,
  onChangePlan,
  onChangeShownWindow,
  t,
}: UsageViewProps) {
  const m5h = getWindowUsageMetrics(usage, settings.planTier, "5h");
  const m7d = getWindowUsageMetrics(usage, settings.planTier, "7d");

  return (
    <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-3 sm:px-5 pb-8 pt-3">
      <div className="max-w-[960px] mx-auto space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="glass-surface rounded-[28px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1E] dark:text-white">
              {t.usagePageTitle}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {t.usagePageSubtitle}
            </p>
          </div>
          <GlassSegmentedControl
            layoutId="usage-page-plan"
            value={settings.planTier}
            onChange={onChangePlan}
            options={[
              { value: "free", label: PLAN_LIMITS.free.label },
              { value: "pro", label: PLAN_LIMITS.pro.label },
              { value: "business", label: PLAN_LIMITS.business.label },
            ]}
          />
        </motion.div>

        {/* 5h & 7d Credit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[m5h, m7d].map((m, idx) => (
            <motion.div
              key={m.window}
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 22,
                delay: idx * 0.06,
              }}
            >
              <Tilt3D maxTilt={4} roundedClass="rounded-[28px]" className="h-full">
                <section className="glass-surface rounded-[28px] p-5 h-full space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#1C1C1E] dark:text-white uppercase tracking-wide">
                      {m.window} Window
                    </span>
                    <span className={`text-sm font-bold tabular-nums ${m.textColorClass}`}>
                      {m.percentLeft}% · {m.resetLabel}
                    </span>
                  </div>

                  <div className="glass-recessed h-3 w-full rounded-full overflow-hidden p-[2px]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${m.barColorClass}`}
                      style={{ width: `${Math.max(4, m.percentLeft)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      Used: {m.used} / {m.limit} messages
                    </span>
                    <span>Resets in {m.resetLabel}</span>
                  </div>
                </section>
              </Tilt3D>
            </motion.div>
          ))}
        </div>

        {/* Shown in chat toggle + Engine Breakdown */}
        <div className="glass-surface rounded-[28px] p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              {t.shownInChat}
            </span>
            <GlassSegmentedControl
              layoutId="usage-page-shown-window"
              value={settings.shownUsageWindow}
              onChange={onChangeShownWindow}
              options={[
                { value: "5h", label: "5h" },
                { value: "7d", label: "7d" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/50 dark:border-white/10">
            {ENGINE_LIST.map((engine) => (
              <div key={engine.id} className="glass-raised rounded-2xl p-4">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {engine.label} · {engine.providerLabel}
                </p>
                <p className="text-2xl font-bold text-[#1C1C1E] dark:text-white tabular-nums mt-1">
                  {usage.totalByEngine[engine.id] ?? 0}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.messagesCount}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
