import React, { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  FolderKanban,
  HelpCircle,
  LayoutTemplate,
  Pencil,
  Settings,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { NavTab, Project, SidebarFilter } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { formatRelativeDate } from "../utils/htmlExtractor.ts";
import { GlassSegmentedControl, ProjectAvatar } from "./GlassPrimitives.tsx";

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  activeNav: NavTab;
  onSelectNav: (tab: NavTab) => void;
  projects: Project[];
  activeProjectId: string | null;
  filter: SidebarFilter;
  onChangeFilter: (f: SidebarFilter) => void;
  onSelectProject: (id: string) => void;
  onToggleStar: (id: string) => void;
  onRequestRename: (project: Project) => void;
  onRequestDelete: (project: Project) => void;
  t: TranslationStrings;
}

/**
 * Slide-out left Side Drawer (exact 280px width, z-30).
 * Contains: Projects list, Templates, Settings, Usage, Help.
 * Tapping outside or pressing Escape closes it.
 */
export function SideDrawer({
  open,
  onClose,
  activeNav,
  onSelectNav,
  projects,
  activeProjectId,
  filter,
  onChangeFilter,
  onSelectProject,
  onToggleStar,
  onRequestRename,
  onRequestDelete,
  t,
}: SideDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const filteredProjects = useMemo(() => {
    const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);
    if (filter === "starred") return sorted.filter((p) => p.starred);
    if (filter === "recent") return sorted.slice(0, 6);
    return sorted;
  }, [projects, filter]);

  const navLinks: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "projects", label: t.navProjects, icon: <FolderKanban size={15} /> },
    { id: "templates", label: t.navTemplates, icon: <LayoutTemplate size={15} /> },
    { id: "settings", label: t.navSettings, icon: <Settings size={15} /> },
    { id: "usage", label: t.navUsage, icon: <BarChart3 size={15} /> },
    { id: "help", label: t.navHelp, icon: <HelpCircle size={15} /> },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-30 flex"
          role="dialog"
          aria-modal="true"
          aria-label="BHANU RAM BARIHA AI Menu"
        >
          {/* Dimmed backdrop: tap outside to close */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/40 dark:bg-black/60 backdrop-blur-sm"
          />

          {/* 280px Left Drawer */}
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="glass-raised relative z-10 w-[280px] max-w-[85vw] h-full flex flex-col overflow-hidden rounded-r-[28px] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          >
            {/* Header (~72px, 3D glass badge + 2-line wordmark left, close X right) */}
            <div className="relative z-10 h-[72px] px-3 border-b border-white/45 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 400,
                  damping: 28,
                  delay: 0.04,
                }}
                className="flex items-center gap-2.5 min-w-0 flex-1"
              >
                {/* 40px 3D Blue-Violet Glass Logo Badge */}
                <div
                  aria-hidden="true"
                  className="brand-logo-badge h-10 w-10 rounded-[12px] flex items-center justify-center shrink-0 text-white"
                >
                  <Sparkles
                    size={19}
                    strokeWidth={2.2}
                    className="relative z-10 drop-shadow-[0_1px_2px_rgba(18,24,68,0.45)]"
                  />
                </div>

                {/* Two-Line 3D Brand Wordmark: BHANU RAM / BARIHA [AI] */}
                <div
                  aria-label="BHANU RAM BARIHA AI"
                  className="min-w-0 flex flex-col items-start justify-center"
                >
                  <span className="brand-wordmark-text whitespace-nowrap">
                    <span aria-hidden="true" className="brand-wordmark-depth">
                      BHANU RAM
                    </span>
                    <span className="brand-wordmark-face">BHANU RAM</span>
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="brand-wordmark-text whitespace-nowrap">
                      <span aria-hidden="true" className="brand-wordmark-depth">
                        BARIHA
                      </span>
                      <span className="brand-wordmark-face">BARIHA</span>
                    </span>
                    <span className="brand-ai-pill shrink-0">
                      <span className="relative z-10">AI</span>
                    </span>
                  </div>
                </div>
              </motion.div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="glass-btn-secondary h-9 w-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X size={15} className="relative z-10" />
              </button>
            </div>

            {/* Primary Navigation Links */}
            <nav
              aria-label="Main Menu"
              className="p-3 space-y-1 border-b border-white/45 dark:border-white/10 shrink-0"
            >
              {navLinks.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectNav(item.id);
                      onClose();
                    }}
                    className={`w-full rounded-full px-3.5 py-2 text-[13px] font-medium flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "glass-segment-active text-[#0B1220] dark:text-white font-semibold"
                        : "text-[#1C1C1E] dark:text-slate-200 hover:bg-white/45 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Projects List Section */}
            <div className="flex-1 min-h-0 flex flex-col p-3 gap-2.5 overflow-hidden">
              <GlassSegmentedControl
                layoutId="drawer-project-filter"
                value={filter}
                onChange={onChangeFilter}
                className="w-full justify-between"
                options={[
                  { value: "all", label: t.filterAll },
                  { value: "recent", label: t.filterRecent },
                  { value: "starred", label: t.filterStarred },
                ]}
              />

              <div className="flex-1 min-h-0 overflow-y-auto glass-scroll space-y-1.5 pr-0.5">
                {filteredProjects.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6 px-2">
                    {t.emptySidebarSubtitle}
                  </p>
                ) : (
                  filteredProjects.map((project) => {
                    const isSelected =
                      project.id === activeProjectId && activeNav === "home";
                    return (
                      <div
                        key={project.id}
                        className={`rounded-2xl transition-colors ${
                          isSelected
                            ? "glass-surface"
                            : "hover:bg-white/40 dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectProject(project.id);
                            onClose();
                          }}
                          className="w-full flex items-center gap-2.5 p-2 text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
                        >
                          <ProjectAvatar
                            iconKey={project.iconKey}
                            gradient={project.gradient}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#1C1C1E] dark:text-white truncate">
                              {!project.hasCustomName && project.versions.length === 0
                                ? t.newChatTitle
                                : project.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                              {project.versions.length > 0
                                ? `${t.versionLabel} ${project.versions.length}`
                                : t.noVersionsYet}{" "}
                              · {formatRelativeDate(project.updatedAt)}
                            </p>
                          </div>
                          {project.unreadCount > 0 && (
                            <span className="glossy-red-badge h-4 min-w-[16px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center tabular-nums shrink-0">
                              {project.unreadCount}
                            </span>
                          )}
                        </button>

                        {isSelected && (
                          <div className="flex items-center justify-end gap-1 px-2 pb-2">
                            <button
                              type="button"
                              onClick={() => onToggleStar(project.id)}
                              aria-label={project.starred ? t.unstar : t.star}
                              className="rounded-full px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Star
                                size={11}
                                className={
                                  project.starred
                                    ? "fill-amber-400 text-amber-500"
                                    : undefined
                                }
                              />
                              <span>{project.starred ? t.unstar : t.star}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onRequestRename(project);
                              }}
                              aria-label={t.rename}
                              className="rounded-full px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil size={11} />
                              <span>{t.rename}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onRequestDelete(project);
                              }}
                              aria-label={t.delete}
                              className="rounded-full px-2 py-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 size={11} />
                              <span>{t.delete}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
