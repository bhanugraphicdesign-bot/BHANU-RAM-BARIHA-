import React from "react";
import { motion } from "motion/react";
import type { AppSettings, EngineId } from "../types/project.ts";
import { ENGINE_LIST } from "../data/engines.ts";
import { isEngineReady } from "../services/projectStore.ts";

interface EngineTabsProps {
  activeEngine: EngineId;
  settings: AppSettings;
  onSelectEngine: (engine: EngineId) => void;
  onOpenModelSheet: () => void;
}

export function EngineTabs({
  activeEngine,
  settings,
  onSelectEngine,
  onOpenModelSheet,
}: EngineTabsProps) {
  const visibleEngines = ENGINE_LIST.filter(
    (e) => settings.enabledAgents?.[e.id] !== false
  );
  const tabsToShow = visibleEngines.length > 0 ? visibleEngines : ENGINE_LIST;

  return (
    <div className="w-full flex items-center justify-center shrink-0">
      <div
        role="tablist"
        aria-label="AI Engine"
        className="glass-recessed inline-flex items-center rounded-full p-1 gap-0.5 md:gap-1 max-w-full overflow-x-auto no-scrollbar"
      >
        {tabsToShow.map((engine) => {
          const isActive = engine.id === activeEngine;
          const ready = isEngineReady(settings, engine.id);

          return (
            <motion.button
              key={engine.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              onClick={() => {
                if (isActive && ready) {
                  onOpenModelSheet();
                } else {
                  onSelectEngine(engine.id);
                }
              }}
              className={`relative rounded-full h-10 min-[1200px]:h-11 px-3 sm:px-4 min-[1200px]:px-5 text-[12.5px] sm:text-[13.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 ${
                isActive
                  ? "text-[#101A30] dark:text-white"
                  : "text-[#4B5568] dark:text-slate-300 hover:text-[#1C1E24] dark:hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="engine-tab-active-glow"
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 30,
                  }}
                  className="glass-segment-active absolute inset-0 rounded-full"
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 h-2 w-2 rounded-full shrink-0 ${
                  ready
                    ? "bg-gradient-to-b from-emerald-300 to-emerald-600 shadow-[0_0_6px_rgba(16,185,129,0.85)]"
                    : "bg-slate-400/80 dark:bg-slate-500"
                }`}
              />
              <span className="relative z-10">{engine.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
