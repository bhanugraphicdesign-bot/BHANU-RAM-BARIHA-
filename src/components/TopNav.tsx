import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  Menu,
  Pencil,
  Plus,
  Settings,
  SquarePlus,
} from "lucide-react";
import type { NavTab, Project } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { ProjectAvatar } from "./GlassPrimitives.tsx";

interface TopNavProps {
  activeNav: NavTab;
  activeProject: Project | undefined;
  projects: Project[];
  totalUnread: number;
  onOpenDrawer: () => void;
  onRenameActive: () => void;
  onSelectProject: (id: string) => void;
  onNewChat: () => void;
  onOpenSettings: () => void;
  t: TranslationStrings;
}

/**
 * Fixed 56px Top Bar (+ safe-area-inset-top) shown on every screen (z-10).
 * Exact left-to-right order:
 * 1. Hamburger menu
 * 2. Chat / page title (hidden on narrow mobile <768px so controls never crowd)
 * 3. Spacer
 * 4. Project selector pill (green dot + name + arrow)
 * 5. New-chat icon
 * 6. Settings gear
 * Desktop (>=1200px) uses 24px horizontal padding.
 */
export function TopNav({
  activeNav,
  activeProject,
  projects,
  totalUnread,
  onOpenDrawer,
  onRenameActive,
  onSelectProject,
  onNewChat,
  onOpenSettings,
  t,
}: TopNavProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [pickerOpen]);

  const getProjectDisplayName = (proj: Project | undefined) => {
    if (!proj) return t.newChatTitle;
    if (!proj.hasCustomName && proj.versions.length === 0) {
      return t.newChatTitle;
    }
    return proj.name;
  };

  const pageTitle = (() => {
    if (activeNav === "projects") return t.navProjects;
    if (activeNav === "templates") return t.navTemplates;
    if (activeNav === "settings") return t.navSettings;
    if (activeNav === "usage") return t.navUsage;
    if (activeNav === "help") return t.navHelp;
    return getProjectDisplayName(activeProject);
  })();

  const canRenameTitle = activeNav === "home" && Boolean(activeProject);
  const sortedProjects = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <header className="fixed top-0 inset-x-0 z-10 glass-topbar pt-[env(safe-area-inset-top)] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] md:px-4 min-[1200px]:px-6">
      <div className="h-14 w-full max-w-[1600px] mx-auto flex items-center gap-2 md:gap-3">
        {/* 1. Hamburger Menu */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          onClick={onOpenDrawer}
          aria-label="Open menu"
          title="Menu"
          className="glass-btn-secondary relative h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
        >
          <Menu size={18} strokeWidth={2.2} className="relative z-10" />
          {totalUnread > 0 && (
            <span className="glossy-red-badge absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center tabular-nums z-20">
              {totalUnread}
            </span>
          )}
        </motion.button>

        {/* 2. Chat / Page Title (hidden on mobile <768px to prevent crowding) */}
        {canRenameTitle ? (
          <button
            type="button"
            onClick={onRenameActive}
            title={t.rename}
            className="hidden md:inline-flex group items-center gap-1.5 min-w-0 max-w-[260px] min-[1200px]:max-w-[360px] rounded-full px-2.5 py-1.5 hover:bg-white/35 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
          >
            <span className="text-[16px] font-bold tracking-tight text-[#1C1E24] dark:text-[#F2F5FA] truncate">
              {pageTitle}
            </span>
            <Pencil
              size={12}
              className="text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-sky-400 shrink-0 transition-colors"
            />
          </button>
        ) : (
          <span className="hidden md:inline text-[16px] font-bold tracking-tight text-[#1C1E24] dark:text-[#F2F5FA] truncate min-w-0 max-w-[260px] min-[1200px]:max-w-[360px] px-1">
            {pageTitle}
          </span>
        )}

        {/* 3. Flexible Spacer */}
        <div className="flex-1 min-w-0" />

        {/* 4. Project Selector Pill (green dot + name + arrow) */}
        <div ref={pickerRef} className="relative shrink-0 min-w-0">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={() => setPickerOpen((prev) => !prev)}
            aria-expanded={pickerOpen}
            aria-haspopup="listbox"
            className="glass-btn-secondary h-10 rounded-full px-3.5 inline-flex items-center gap-2 max-w-[168px] sm:max-w-[220px] min-[1200px]:max-w-[250px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
          >
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full bg-gradient-to-b from-emerald-300 to-emerald-600 shadow-[0_0_7px_rgba(16,185,129,0.85)] ring-1 ring-white/70 shrink-0 relative z-10"
            />
            <span className="text-[13px] font-bold text-[#1C1E24] dark:text-[#F2F5FA] truncate relative z-10">
              {getProjectDisplayName(activeProject)}
            </span>
            <ChevronDown
              size={14}
              className={`text-slate-600 dark:text-slate-300 shrink-0 relative z-10 transition-transform duration-200 ${
                pickerOpen ? "rotate-180" : ""
              }`}
            />
          </motion.button>

          <AnimatePresence>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -6 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                style={{ transformOrigin: "top right" }}
                className="glass-raised fixed top-[calc(3.75rem+env(safe-area-inset-top))] right-3 md:absolute md:top-auto md:right-0 md:mt-2 w-[276px] max-w-[calc(100vw-24px)] md:w-[300px] rounded-[28px] p-3 z-20"
              >
                <div className="relative z-10 max-h-[260px] overflow-y-auto glass-scroll space-y-1 pr-0.5">
                  {sortedProjects.map((proj) => {
                    const isCurrent = proj.id === activeProject?.id;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          onSelectProject(proj.id);
                          setPickerOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                          isCurrent
                            ? "glass-segment-active text-[#101A30] dark:text-white"
                            : "hover:bg-white/45 dark:hover:bg-white/10 text-[#1C1E24] dark:text-slate-200"
                        }`}
                      >
                        <ProjectAvatar
                          iconKey={proj.iconKey}
                          gradient={proj.gradient}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1 relative z-10">
                          <p className="text-[13px] font-bold truncate">
                            {getProjectDisplayName(proj)}
                          </p>
                          <p className="text-[11px] opacity-80 tabular-nums truncate">
                            {proj.versions.length > 0
                              ? `${t.versionLabel} ${proj.versions.length}`
                              : t.noVersionsYet}
                          </p>
                        </div>
                        {proj.unreadCount > 0 ? (
                          <span className="glossy-red-badge h-5 min-w-[20px] px-1.5 rounded-full text-[10.5px] font-bold text-white flex items-center justify-center tabular-nums relative z-10">
                            {proj.unreadCount}
                          </span>
                        ) : isCurrent ? (
                          <Check size={14} className="shrink-0 relative z-10" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                <div className="relative z-10 mt-2.5 pt-2.5 border-t border-white/45 dark:border-white/12">
                  <button
                    type="button"
                    onClick={() => {
                      setPickerOpen(false);
                      onNewChat();
                    }}
                    className="glass-btn-primary w-full h-11 rounded-full px-4 text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={15} strokeWidth={2.4} className="relative z-10" />
                    <span className="relative z-10">{t.newProjectShort}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 5. New-Chat Icon */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          onClick={onNewChat}
          aria-label={t.newChatTitle}
          title={t.newChatTitle}
          className="glass-btn-primary h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
        >
          <SquarePlus size={17} strokeWidth={2.2} className="relative z-10" />
        </motion.button>

        {/* 6. Settings Gear */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          onClick={onOpenSettings}
          aria-label={t.settingsPageTitle}
          title={t.settingsPageTitle}
          className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70 ${
            activeNav === "settings"
              ? "glass-segment-active text-[#101A30] dark:text-white"
              : "glass-btn-secondary"
          }`}
        >
          <Settings size={17} strokeWidth={2.2} className="relative z-10" />
        </motion.button>
      </div>
    </header>
  );
}
