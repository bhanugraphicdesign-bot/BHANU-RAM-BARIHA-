import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import type { Project, SidebarFilter } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { formatRelativeDate } from "../utils/htmlExtractor.ts";
import {
  GlassButton,
  GlassSegmentedControl,
  ProjectAvatar,
  Tilt3D,
} from "./GlassPrimitives.tsx";

interface ProjectsViewProps {
  projects: Project[];
  onOpenProject: (id: string) => void;
  onCreateProject: () => void;
  onToggleStar: (id: string) => void;
  onRequestRename: (project: Project) => void;
  onRequestDelete: (project: Project) => void;
  t: TranslationStrings;
}

export function ProjectsView({
  projects,
  onOpenProject,
  onCreateProject,
  onToggleStar,
  onRequestRename,
  onRequestDelete,
  t,
}: ProjectsViewProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SidebarFilter>("all");

  const filtered = useMemo(() => {
    const sorted = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);
    let list = sorted;
    if (filter === "starred") {
      list = list.filter((p) => p.starred);
    } else if (filter === "recent") {
      list = list.slice(0, 8);
    }
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, filter, query]);

  return (
    <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-3 sm:px-5 pb-6 pt-3">
      <div className="max-w-[1280px] mx-auto space-y-5">
        {/* Header & Recessed Search Bar */}
        <div className="glass-surface rounded-[28px] p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1E] dark:text-white">
                {t.projectsPageTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {t.projectsPageSubtitle}
              </p>
            </div>
            <GlassButton variant="primary" size="md" onClick={onCreateProject}>
              <Plus size={15} strokeWidth={2.2} />
              <span>{t.newProject}</span>
            </GlassButton>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="glass-recessed rounded-full flex items-center gap-2.5 px-4 py-2 flex-1">
              <Search size={16} className="text-slate-500 dark:text-slate-400 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchProjectsPlaceholder}
                aria-label={t.searchProjectsPlaceholder}
                className="flex-1 bg-transparent text-sm text-[#1C1C1E] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <GlassSegmentedControl
              layoutId="projects-page-filter"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: t.filterAll },
                { value: "recent", label: t.filterRecent },
                { value: "starred", label: t.filterStarred },
              ]}
            />
          </div>
        </div>

        {/* 3D Tilting Project Cards Grid */}
        {filtered.length === 0 ? (
          <div className="glass-surface rounded-[28px] p-12 text-center">
            <p className="text-base font-semibold text-[#1C1C1E] dark:text-white">
              {t.emptySidebarTitle}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              {t.emptySidebarSubtitle}
            </p>
            <div className="mt-5">
              <GlassButton variant="primary" onClick={onCreateProject}>
                <Plus size={15} />
                <span>{t.newProject}</span>
              </GlassButton>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, scale: 0.84, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 20,
                  mass: 1.12,
                  delay: Math.min(idx * 0.05, 0.35),
                }}
              >
                <Tilt3D maxTilt={4} roundedClass="rounded-[28px]" className="h-full">
                  <article className="glass-surface rounded-[28px] p-5 h-full flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <ProjectAvatar
                        iconKey={project.iconKey}
                        gradient={project.gradient}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <h2 className="text-base font-bold text-[#1C1C1E] dark:text-white truncate">
                          {project.name}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                          {project.versions.length > 0
                            ? `${t.versionLabel} ${project.versions.length}`
                            : t.noVersionsYet}{" "}
                          · {project.messages.length} {t.messagesCount} ·{" "}
                          {formatRelativeDate(project.updatedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center flex-wrap gap-2 pt-2 border-t border-white/50 dark:border-white/10">
                      <GlassButton
                        variant="primary"
                        size="sm"
                        onClick={() => onOpenProject(project.id)}
                      >
                        <span>{t.open}</span>
                        <ArrowUpRight size={13} />
                      </GlassButton>
                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onToggleStar(project.id)}
                      >
                        <Star
                          size={12}
                          className={
                            project.starred
                              ? "fill-amber-400 text-amber-500"
                              : undefined
                          }
                        />
                        <span>{project.starred ? t.unstar : t.star}</span>
                      </GlassButton>
                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onRequestRename(project)}
                      >
                        <Pencil size={12} />
                        <span>{t.rename}</span>
                      </GlassButton>
                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => onRequestDelete(project)}
                        className="hover:!text-red-600 dark:hover:!text-red-400"
                      >
                        <Trash2 size={12} />
                        <span>{t.delete}</span>
                      </GlassButton>
                    </div>
                  </article>
                </Tilt3D>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
