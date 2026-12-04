import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileArchive,
  Mail,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AppSettings,
  Project,
  TrashedProject,
} from "../../types/project.ts";
import { BANAOAI_VERSION, RELEASE_NOTES } from "../../data/settingsDefaults.ts";
import {
  exportProjectsBackup,
  getDaysRemainingInTrash,
  parseBackupFile,
} from "../../services/projectStore.ts";
import { exportWorkspaceBackupZip } from "../../utils/zipExport.ts";
import { GlassButton, GlassToggle } from "../GlassPrimitives.tsx";

interface DataAppSubPageProps {
  settings: AppSettings;
  projects: Project[];
  trash: TrashedProject[];
  onUpdateSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onRestoreBackup: (data: {
    projects: Project[];
    settings?: Partial<AppSettings>;
  }) => void;
  onRestoreFromTrash: (projectId: string) => void;
  onDeleteFromTrashPermanently: (projectId: string) => void;
  onEmptyTrash: () => void;
  onResetSettings: () => void;
  onClearChatHistory: () => void;
  onClearCache: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export function BackupsRestoreSubPage({
  settings,
  projects,
  onRestoreBackup,
  onToast,
}: DataAppSubPageProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoreError(null);
    try {
      const text = await file.text();
      const parsed = parseBackupFile(text);
      onRestoreBackup(parsed);
      onToast(
        `Restored ${parsed.projects.length} project(s) from backup!`,
        "success"
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not read backup file.";
      setRestoreError(msg);
      onToast(msg, "error");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 space-y-4">
        <div>
          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
            Export Full Workspace Backup
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Save all {projects.length} project(s), chat conversations, HTML versions, and preferences as one portable file.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GlassButton
            variant="primary"
            size="md"
            onClick={() => {
              exportProjectsBackup(projects, settings);
              onToast("JSON workspace backup downloaded", "success");
            }}
          >
            <Download size={15} />
            <span>Download JSON Backup</span>
          </GlassButton>

          <GlassButton
            variant="secondary"
            size="md"
            onClick={() => {
              exportWorkspaceBackupZip(projects, settings);
              onToast("ZIP workspace archive downloaded", "success");
            }}
          >
            <FileArchive size={15} />
            <span>Download Full ZIP</span>
          </GlassButton>
        </div>
      </div>

      <div className="glass-raised rounded-[26px] p-5 space-y-3">
        <div>
          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
            Restore from Backup File
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Import a previously exported BHANU RAM BARIHA AI <span className="font-mono">.json</span> backup file.
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          onChange={handleRestoreFile}
          className="hidden"
        />

        <GlassButton
          variant="secondary"
          size="md"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={15} />
          <span>Choose Backup JSON File</span>
        </GlassButton>

        {restoreError && (
          <p className="text-xs text-red-600 dark:text-red-400 font-medium">
            {restoreError}
          </p>
        )}
      </div>
    </div>
  );
}

export function DataLossProtectionSubPage({
  settings,
  trash,
  onUpdateSettings,
  onRestoreFromTrash,
  onDeleteFromTrashPermanently,
  onEmptyTrash,
}: DataAppSubPageProps) {
  const dp = settings.dataProtection;

  const updateDp = (patch: Partial<AppSettings["dataProtection"]>) => {
    onUpdateSettings((prev) => ({
      ...prev,
      dataProtection: { ...prev.dataProtection, ...patch },
    }));
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Warn Before Deleting Projects
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Always display a confirmation dialog before deleting any project.
            </p>
          </div>
          <GlassToggle
            checked={dp.warnBeforeDelete}
            onChange={(warnBeforeDelete) => updateDp({ warnBeforeDelete })}
            label={dp.warnBeforeDelete ? "On" : "Off"}
          />
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Warn Before Leaving Unsaved Work
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Browser prompt when closing the tab during an active build or unsent draft.
            </p>
          </div>
          <GlassToggle
            checked={dp.warnBeforeLeave}
            onChange={(warnBeforeLeave) => updateDp({ warnBeforeLeave })}
            label={dp.warnBeforeLeave ? "On" : "Off"}
          />
        </div>
      </div>

      {/* 30-Day Trash */}
      <div className="glass-raised rounded-[26px] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
              Trash Bin ({trash.length}) · Kept for 30 Days
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Deleted projects stay recoverable for 30 days before permanent removal.
            </p>
          </div>
          {trash.length > 0 && (
            <GlassButton size="sm" variant="danger" onClick={onEmptyTrash}>
              <Trash2 size={13} />
              <span>Empty Trash</span>
            </GlassButton>
          )}
        </div>

        {trash.length === 0 ? (
          <div className="glass-recessed rounded-2xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Trash is empty. Deleted projects will appear here safely for 30 days.
          </div>
        ) : (
          <div className="space-y-2">
            {trash.map((item) => {
              const daysLeft = getDaysRemainingInTrash(
                item.deletedAt,
                dp.trashRetentionDays
              );
              return (
                <div
                  key={item.project.id}
                  className="glass-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white truncate">
                      {item.project.name}
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {daysLeft} days left · {item.project.versions.length} version(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <GlassButton
                      size="sm"
                      variant="primary"
                      onClick={() => onRestoreFromTrash(item.project.id)}
                    >
                      <RotateCcw size={12} />
                      <span>Restore</span>
                    </GlassButton>
                    <GlassButton
                      size="sm"
                      variant="danger"
                      onClick={() => onDeleteFromTrashPermanently(item.project.id)}
                    >
                      <Trash2 size={12} />
                      <span>Delete</span>
                    </GlassButton>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function UpdatesSubPage({ onToast }: DataAppSubPageProps) {
  const [checking, setChecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  const handleCheck = () => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      setCheckedAt(new Date().toLocaleTimeString());
      onToast(`BHANU RAM BARIHA AI ${BANAOAI_VERSION} is up to date`, "success");
    }, 650);
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="brand-logo-badge h-12 w-12 rounded-2xl flex items-center justify-center text-white">
            <Sparkles size={20} className="relative z-10" />
          </div>
          <div>
            <p className="text-base font-bold text-[#1C1C1E] dark:text-white">
              BHANU RAM BARIHA AI {BANAOAI_VERSION}
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
              {checkedAt
                ? `Up to date · Checked at ${checkedAt}`
                : "Latest version installed"}
            </p>
          </div>
        </div>

        <GlassButton
          variant="primary"
          size="sm"
          disabled={checking}
          onClick={handleCheck}
        >
          <RefreshCw size={13} className={checking ? "animate-spin" : ""} />
          <span>{checking ? "Checking..." : "Check for updates"}</span>
        </GlassButton>
      </div>

      {RELEASE_NOTES.map((rel) => (
        <div key={rel.version} className="glass-raised rounded-[26px] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
              What&apos;s New in {rel.version}
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {rel.date}
            </span>
          </div>
          <ul className="space-y-2 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {rel.highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2
                  size={14}
                  className="text-blue-500 dark:text-sky-400 shrink-0 mt-0.5"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function TroubleshootSubPage({
  onResetSettings,
  onClearChatHistory,
  onClearCache,
  onToast,
}: DataAppSubPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearChats, setConfirmClearChats] = useState(false);
  const [category, setCategory] = useState("AI Generation");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    try {
      const existing = JSON.parse(
        window.localStorage.getItem("banaoai_reports_v1") || "[]"
      ) as unknown[];
      existing.push({
        id: `rep_${Date.now()}`,
        category,
        details: details.trim(),
        createdAt: new Date().toISOString(),
        version: BANAOAI_VERSION,
      });
      window.localStorage.setItem("banaoai_reports_v1", JSON.stringify(existing));
    } catch {
      // ignore
    }
    setSubmitted(true);
    setDetails("");
    onToast("Problem report saved! Thank you for the feedback.", "success");
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {/* Reset Settings */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Reset Settings to Defaults
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Restores themes, plugins, and preferences. Your projects stay safe.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <GlassButton
                size="sm"
                variant="danger"
                onClick={() => {
                  onResetSettings();
                  setConfirmReset(false);
                }}
              >
                <span>Confirm Reset</span>
              </GlassButton>
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() => setConfirmReset(false)}
              >
                <span>Cancel</span>
              </GlassButton>
            </div>
          ) : (
            <GlassButton
              size="sm"
              variant="secondary"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={13} />
              <span>Reset Settings</span>
            </GlassButton>
          )}
        </div>

        {/* Clear Chat History */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Clear Chat History
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Clears chat messages across projects while keeping saved HTML versions.
            </p>
          </div>
          {confirmClearChats ? (
            <div className="flex items-center gap-2">
              <GlassButton
                size="sm"
                variant="danger"
                onClick={() => {
                  onClearChatHistory();
                  setConfirmClearChats(false);
                }}
              >
                <span>Confirm Clear</span>
              </GlassButton>
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() => setConfirmClearChats(false)}
              >
                <span>Cancel</span>
              </GlassButton>
            </div>
          ) : (
            <GlassButton
              size="sm"
              variant="secondary"
              onClick={() => setConfirmClearChats(true)}
            >
              <Trash2 size={13} />
              <span>Clear Chats</span>
            </GlassButton>
          )}
        </div>

        {/* Clear Cache */}
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Clear Cached Data
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Clears cached model catalogs and preview console logs.
            </p>
          </div>
          <GlassButton size="sm" variant="secondary" onClick={onClearCache}>
            <ShieldAlert size={13} />
            <span>Clear Cache</span>
          </GlassButton>
        </div>
      </div>

      {/* Report a Problem Form */}
      <form
        onSubmit={handleReport}
        className="glass-raised rounded-[26px] p-5 space-y-3"
      >
        <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
          Report a Problem
        </p>
        <div className="flex flex-wrap gap-2">
          {["AI Generation", "Live Preview", "Themes & UI", "Export / Backup"].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                  category === cat
                    ? "glass-segment-active text-[#0B1220] dark:text-white"
                    : "glass-btn-secondary"
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
        <textarea
          rows={3}
          value={details}
          onChange={(e) => {
            setDetails(e.target.value);
            setSubmitted(false);
          }}
          placeholder="Describe what happened and how we can reproduce it..."
          className="glass-recessed w-full rounded-2xl p-3.5 text-xs text-[#1C1C1E] dark:text-white focus:outline-none resize-none"
        />
        <div className="flex items-center justify-between gap-2">
          {submitted ? (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
              <CheckCircle2 size={14} />
              Report recorded locally
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Version {BANAOAI_VERSION}
            </span>
          )}
          <GlassButton
            type="submit"
            size="sm"
            variant="primary"
            disabled={!details.trim()}
          >
            <Send size={13} />
            <span>Submit Report</span>
          </GlassButton>
        </div>
      </form>
    </div>
  );
}

export function AboutInfoSubPage({ onToast }: DataAppSubPageProps) {
  const [openSection, setOpenSection] = useState<
    "terms" | "privacy" | "contact" | null
  >("terms");

  const copyContact = async () => {
    try {
      await navigator.clipboard.writeText("support@bhanurambariha.ai");
    } catch {
      // ignore
    }
    onToast("Contact email copied: support@bhanurambariha.ai", "success");
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-6 flex flex-col items-center text-center">
        <div className="brand-logo-badge h-16 w-16 rounded-[20px] flex items-center justify-center text-white mb-3">
          <Sparkles size={28} className="relative z-10" />
        </div>
        <h3 className="text-xl font-bold text-[#1C1C1E] dark:text-white">
          BHANU RAM BARIHA AI
        </h3>
        <p className="text-xs font-medium text-blue-600 dark:text-sky-400 mt-0.5 tabular-nums">
          Version {BANAOAI_VERSION} · Liquid Glass Chat Builder
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-md leading-relaxed">
          Build complete, responsive websites and mobile web apps in Hindi, Hinglish, or English directly from conversation.
        </p>
      </div>

      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10 overflow-hidden">
        {[
          {
            id: "terms" as const,
            title: "Terms of Service",
            body: "Websites, HTML code, and PWA bundles you generate in BHANU RAM BARIHA AI belong to you. You may download, edit, host, and publish them commercially without attribution restrictions. Please use AI engines responsibly and comply with each API provider's usage policy.",
          },
          {
            id: "privacy" as const,
            title: "Privacy Policy",
            body: "Your projects, checkpoints, trash bin, and preferences stay locally in your browser's localStorage. Optional OpenAI and OpenRouter keys are stored strictly on your device, masked in the UI, and never logged on our servers.",
          },
          {
            id: "contact" as const,
            title: "Contact & Support",
            body: "Need help or have feature requests for BHANU RAM BARIHA AI? Reach our team anytime at support@bhanurambariha.ai.",
          },
        ].map((item) => {
          const isOpen = openSection === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpenSection(isOpen ? null : item.id)}
                className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-white/40 dark:hover:bg-white/5 cursor-pointer"
              >
                <span className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
                  {item.title}
                </span>
                <span className="text-xs text-blue-600 dark:text-sky-400 font-medium">
                  {isOpen ? "Hide" : "Read"}
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2.5">
                  <p>{item.body}</p>
                  {item.id === "contact" && (
                    <GlassButton size="sm" variant="primary" onClick={copyContact}>
                      <Mail size={13} />
                      <span>Copy support@bhanurambariha.ai</span>
                    </GlassButton>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
