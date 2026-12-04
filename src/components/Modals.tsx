import React, { useEffect, useState } from "react";
import { KeyRound, Sparkles } from "lucide-react";
import type { EngineId, Project } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { getEngineMeta } from "../data/engines.ts";
import { GlassButton, GlassModal } from "./GlassPrimitives.tsx";

export function RenameProjectModal({
  project,
  onClose,
  onConfirm,
  t,
}: {
  project: Project | null;
  onClose: () => void;
  onConfirm: (id: string, nextName: string) => void;
  t: TranslationStrings;
}) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (project) setName(project.name);
  }, [project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    onConfirm(project.id, trimmed);
    onClose();
  };

  return (
    <GlassModal open={Boolean(project)} onClose={onClose} title={t.renameModalTitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.renameModalPlaceholder}
          className="glass-recessed w-full rounded-full px-4 py-2.5 text-sm text-[#1C1C1E] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/60"
        />
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <GlassButton variant="secondary" onClick={onClose}>
            {t.cancel}
          </GlassButton>
          <GlassButton type="submit" variant="primary" disabled={!name.trim()}>
            {t.save}
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
}

export function DeleteProjectModal({
  project,
  onClose,
  onConfirm,
  t,
}: {
  project: Project | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
  t: TranslationStrings;
}) {
  return (
    <GlassModal open={Boolean(project)} onClose={onClose} title={t.deleteModalTitle}>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        {project ? (
          <>
            <span className="font-semibold text-[#1C1C1E] dark:text-white">
              {project.name}
            </span>{" "}
            — {t.deleteModalBody}
          </>
        ) : (
          t.deleteModalBody
        )}
      </p>
      <div className="flex items-center justify-end gap-2.5 mt-6">
        <GlassButton variant="secondary" onClick={onClose}>
          {t.cancel}
        </GlassButton>
        <GlassButton
          variant="danger"
          onClick={() => {
            if (!project) return;
            onConfirm(project.id);
            onClose();
          }}
        >
          {t.delete}
        </GlassButton>
      </div>
    </GlassModal>
  );
}

export function ApiKeyRequiredModal({
  engine,
  onClose,
  onAddKey,
  onUseAntigravity,
  t,
}: {
  engine: EngineId | null;
  onClose: () => void;
  onAddKey: (engine: EngineId) => void;
  onUseAntigravity: () => void;
  t: TranslationStrings;
}) {
  const meta = engine ? getEngineMeta(engine) : null;

  return (
    <GlassModal
      open={Boolean(engine)}
      onClose={onClose}
      title={t.keyMissingTitle}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="avatar-3d h-11 w-11 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center text-white shrink-0">
            <KeyRound size={19} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {meta ? (
              <>
                <span className="font-semibold text-[#1C1C1E] dark:text-white">
                  {meta.label} ({meta.providerLabel})
                </span>{" "}
                — {t.keyMissingSubtitle}
              </>
            ) : (
              t.keyMissingSubtitle
            )}
          </p>
        </div>

        <div className="flex items-center justify-end flex-wrap gap-2.5 pt-2">
          <GlassButton
            variant="secondary"
            onClick={() => {
              onUseAntigravity();
              onClose();
            }}
          >
            <Sparkles size={14} />
            <span>{t.useAntigravityButton}</span>
          </GlassButton>
          <GlassButton
            variant="primary"
            onClick={() => {
              if (!engine) return;
              onAddKey(engine);
              onClose();
            }}
          >
            <KeyRound size={14} />
            <span>{t.addKeyButton}</span>
          </GlassButton>
        </div>
      </div>
    </GlassModal>
  );
}
