import React, { useState } from "react";
import {
  Activity,
  CheckCircle2,
  Download,
  Github,
  History,
  Plus,
  RotateCcw,
  Smartphone,
  Terminal,
  Trash2,
  XCircle,
} from "lucide-react";
import type {
  AppSettings,
  EngineId,
  PreviewConsoleEntry,
  Project,
} from "../../types/project.ts";
import { ENGINE_LIST } from "../../data/engines.ts";
import { DEFAULT_SLASH_COMMANDS } from "../../data/settingsDefaults.ts";
import {
  formatBytes,
  generateId,
  getApiKeyForEngine,
  getStorageStats,
  isEngineReady,
} from "../../services/projectStore.ts";
import { testEngineApiKeyRequest } from "../../services/chatApi.ts";
import {
  exportProjectGitHubZip,
  exportProjectPwaZip,
} from "../../utils/zipExport.ts";
import { formatRelativeDate, formatTime } from "../../utils/htmlExtractor.ts";
import {
  GlassButton,
  GlassSegmentedControl,
  GlassToggle,
} from "../GlassPrimitives.tsx";

interface ToolsSubPageProps {
  settings: AppSettings;
  projects: Project[];
  activeProject: Project | undefined;
  consoleEntries: PreviewConsoleEntry[];
  onUpdateSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onRestoreCheckpoint: (projectId: string, checkpointId: string) => void;
  onCreateManualCheckpoint: (projectId: string) => void;
  onClearConsole: () => void;
  onAddTestConsoleLog: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export function CustomPluginsSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: ToolsSubPageProps) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [instruction, setInstruction] = useState("");

  const togglePlugin = (id: string, enabled: boolean) => {
    onUpdateSettings((prev) => ({
      ...prev,
      plugins: prev.plugins.map((p) => (p.id === id ? { ...p, enabled } : p)),
    }));
  };

  const handleAddPlugin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !instruction.trim()) return;
    onUpdateSettings((prev) => ({
      ...prev,
      plugins: [
        ...prev.plugins,
        {
          id: generateId("plug"),
          name: name.trim(),
          description: desc.trim() || "Custom reusable block",
          instruction: instruction.trim(),
          enabled: true,
          builtIn: false,
        },
      ],
    }));
    setName("");
    setDesc("");
    setInstruction("");
    onToast("Custom plugin block added", "success");
  };

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
        Enable ready-made blocks that BHANU RAM BARIHA AI automatically weaves into websites it generates for you.
      </p>

      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {settings.plugins.map((plugin) => (
          <div
            key={plugin.id}
            className="p-4 sm:p-5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
                {plugin.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {plugin.description}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!plugin.builtIn && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      plugins: prev.plugins.filter((p) => p.id !== plugin.id),
                    }))
                  }
                  aria-label={`Remove ${plugin.name}`}
                  className="h-8 w-8 rounded-full glass-btn-secondary flex items-center justify-center text-red-500 cursor-pointer"
                >
                  <Trash2 size={13} className="relative z-10" />
                </button>
              )}
              <GlassToggle
                checked={plugin.enabled}
                onChange={(next) => togglePlugin(plugin.id, next)}
                label={plugin.enabled ? "On" : "Off"}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add Custom Plugin */}
      <form
        onSubmit={handleAddPlugin}
        className="glass-raised rounded-[26px] p-5 space-y-3"
      >
        <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
          Add Custom Plugin Block
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Block name (e.g. UPI QR Modal)"
            className="glass-recessed rounded-full px-4 py-2 text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
          />
          <input
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Short description"
            className="glass-recessed rounded-full px-4 py-2 text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
          />
        </div>
        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="AI instruction (what should be inserted in HTML)"
          className="glass-recessed w-full rounded-full px-4 py-2 text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
        />
        <div className="flex justify-end">
          <GlassButton
            type="submit"
            size="sm"
            variant="primary"
            disabled={!name.trim() || !instruction.trim()}
          >
            <Plus size={13} />
            <span>Add Block</span>
          </GlassButton>
        </div>
      </form>
    </div>
  );
}

export function SlashCommandsSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: ToolsSubPageProps) {
  const [newCmd, setNewCmd] = useState("");
  const [newPrompt, setNewPrompt] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = newCmd.trim().startsWith("/")
      ? newCmd.trim().toLowerCase().replace(/\s+/g, "")
      : `/${newCmd.trim().toLowerCase().replace(/\s+/g, "")}`;
    if (formatted.length < 2 || !newPrompt.trim()) return;
    onUpdateSettings((prev) => ({
      ...prev,
      slashCommands: [
        ...prev.slashCommands,
        {
          id: generateId("cmd"),
          command: formatted,
          label: formatted.slice(1),
          description: newPrompt.trim().slice(0, 64),
          promptTemplate: newPrompt.trim(),
          enabled: true,
        },
      ],
    }));
    setNewCmd("");
    setNewPrompt("");
    onToast(`Added ${formatted} command`, "success");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Type <span className="font-mono font-bold">/</span> inside the chat box to trigger these instant shortcuts.
        </p>
        <GlassButton
          size="sm"
          variant="secondary"
          onClick={() => {
            onUpdateSettings((prev) => ({
              ...prev,
              slashCommands: DEFAULT_SLASH_COMMANDS.map((c) => ({ ...c })),
            }));
            onToast("Slash commands reset to defaults", "info");
          }}
        >
          <RotateCcw size={12} />
          <span>Reset Defaults</span>
        </GlassButton>
      </div>

      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {settings.slashCommands.map((cmd) => (
          <div key={cmd.id} className="p-4 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-xs font-bold text-blue-600 dark:text-sky-400">
                  {cmd.command}
                </span>
                <span className="text-xs font-semibold text-[#1C1C1E] dark:text-white truncate">
                  · {cmd.label}
                </span>
              </div>
              <GlassToggle
                checked={cmd.enabled}
                onChange={(enabled) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    slashCommands: prev.slashCommands.map((c) =>
                      c.id === cmd.id ? { ...c, enabled } : c
                    ),
                  }))
                }
                label={cmd.enabled ? "On" : "Off"}
              />
            </div>
            <input
              type="text"
              value={cmd.promptTemplate}
              onChange={(e) =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  slashCommands: prev.slashCommands.map((c) =>
                    c.id === cmd.id
                      ? { ...c, promptTemplate: e.target.value }
                      : c
                  ),
                }))
              }
              aria-label={`Prompt template for ${cmd.command}`}
              className="glass-recessed w-full rounded-xl px-3 py-1.5 text-xs text-[#1C1C1E] dark:text-slate-200 focus:outline-none"
            />
          </div>
        ))}
      </div>

      <form
        onSubmit={handleAdd}
        className="glass-raised rounded-[26px] p-5 space-y-3"
      >
        <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
          Add Custom Slash Command
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newCmd}
            onChange={(e) => setNewCmd(e.target.value)}
            placeholder="/portfolio"
            className="glass-recessed rounded-full px-4 py-2 text-xs font-mono text-[#1C1C1E] dark:text-white sm:w-40 focus:outline-none"
          />
          <input
            type="text"
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            placeholder="Prompt text inserted when selected..."
            className="glass-recessed rounded-full px-4 py-2 text-xs text-[#1C1C1E] dark:text-white flex-1 focus:outline-none"
          />
          <GlassButton
            type="submit"
            size="sm"
            variant="primary"
            disabled={!newCmd.trim() || !newPrompt.trim()}
          >
            <Plus size={13} />
            <span>Add</span>
          </GlassButton>
        </div>
      </form>
    </div>
  );
}

export function CheckpointsSubPage({
  settings,
  projects,
  activeProject,
  onUpdateSettings,
  onRestoreCheckpoint,
  onCreateManualCheckpoint,
}: ToolsSubPageProps) {
  const [selectedProjId, setSelectedProjId] = useState(
    activeProject?.id ?? projects[0]?.id ?? ""
  );
  const targetProject =
    projects.find((p) => p.id === selectedProjId) ?? activeProject ?? projects[0];
  const checkpoints = targetProject?.checkpoints ?? [];

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
            Auto-Save Checkpoints
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Automatically saves a restore point after every AI build or edit.
          </p>
        </div>
        <GlassToggle
          checked={settings.checkpointsEnabled}
          onChange={(checkpointsEnabled) =>
            onUpdateSettings((prev) => ({ ...prev, checkpointsEnabled }))
          }
          label={settings.checkpointsEnabled ? "On" : "Off"}
        />
      </div>

      <div className="glass-raised rounded-[26px] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <select
              value={targetProject?.id ?? ""}
              onChange={(e) => setSelectedProjId(e.target.value)}
              className="glass-recessed rounded-full px-3.5 py-2 text-xs font-semibold text-[#1C1C1E] dark:text-white bg-transparent focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900">
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          {targetProject && targetProject.versions.length > 0 && (
            <GlassButton
              size="sm"
              variant="primary"
              onClick={() => onCreateManualCheckpoint(targetProject.id)}
            >
              <Plus size={13} />
              <span>Save Checkpoint</span>
            </GlassButton>
          )}
        </div>

        {checkpoints.length === 0 ? (
          <div className="glass-recessed rounded-2xl p-6 text-center">
            <History size={22} className="mx-auto text-slate-400 mb-2" />
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              No checkpoints saved yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Build or edit a website in chat and BHANU RAM BARIHA AI will record restore points here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...checkpoints].reverse().map((cp) => (
              <div
                key={cp.id}
                className="glass-surface rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white truncate">
                    v{cp.versionNumber} · {cp.label}
                  </p>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {formatRelativeDate(cp.createdAt)} · {formatTime(cp.createdAt)}
                  </p>
                </div>
                <GlassButton
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    targetProject && onRestoreCheckpoint(targetProject.id, cp.id)
                  }
                >
                  <RotateCcw size={12} />
                  <span>Restore</span>
                </GlassButton>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConsoleSubPage({
  consoleEntries,
  onClearConsole,
  onAddTestConsoleLog,
}: ToolsSubPageProps) {
  const [filter, setFilter] = useState<"all" | "log" | "warn" | "error">("all");

  const visible = consoleEntries.filter((e) => {
    if (filter === "all") return true;
    if (filter === "log") return e.level === "log" || e.level === "info";
    return e.level === filter;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <GlassSegmentedControl<"all" | "log" | "warn" | "error">
          layoutId="console-filter-seg"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `All (${consoleEntries.length})` },
            { value: "log", label: "Logs" },
            { value: "warn", label: "Warnings" },
            { value: "error", label: "Errors" },
          ]}
        />
        <div className="flex items-center gap-2">
          <GlassButton size="sm" variant="secondary" onClick={onAddTestConsoleLog}>
            <Terminal size={13} />
            <span>Test Log</span>
          </GlassButton>
          <GlassButton size="sm" variant="danger" onClick={onClearConsole}>
            <Trash2 size={13} />
            <span>Clear</span>
          </GlassButton>
        </div>
      </div>

      <div className="glass-recessed rounded-[24px] p-4 min-h-[300px] max-h-[460px] overflow-y-auto glass-scroll font-mono text-xs space-y-1.5">
        {visible.length === 0 ? (
          <div className="h-[240px] flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
            <Terminal size={24} className="mb-2 opacity-60" />
            <p className="font-sans text-sm font-medium">Console is clean</p>
            <p className="font-sans text-xs mt-1 max-w-xs">
              Logs, warnings, and runtime errors from your live Preview iframe appear here in real time.
            </p>
          </div>
        ) : (
          visible.map((entry) => (
            <div
              key={entry.id}
              className={`rounded-xl px-3 py-2 flex items-start gap-2.5 border ${
                entry.level === "error"
                  ? "bg-red-500/12 border-red-500/30 text-red-700 dark:text-red-300"
                  : entry.level === "warn"
                  ? "bg-amber-500/12 border-amber-500/30 text-amber-800 dark:text-amber-300"
                  : "bg-white/30 dark:bg-white/5 border-white/20 dark:border-white/10 text-[#1C1C1E] dark:text-slate-200"
              }`}
            >
              <span className="text-[10.5px] opacity-60 tabular-nums shrink-0 pt-0.5">
                {formatTime(entry.timestamp)}
              </span>
              <span className="uppercase text-[10px] font-bold shrink-0 pt-0.5">
                [{entry.level}]
              </span>
              <span className="break-all flex-1">{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function GitHubSubPage({
  projects,
  activeProject,
  onToast,
}: ToolsSubPageProps) {
  const [selectedProjId, setSelectedProjId] = useState(
    activeProject?.id ?? projects[0]?.id ?? ""
  );
  const target =
    projects.find((p) => p.id === selectedProjId) ?? activeProject ?? projects[0];
  const latestHtml =
    target && target.currentVersionIndex >= 0
      ? target.versions[target.currentVersionIndex]?.html
      : null;

  const handleDownloadGitHubZip = () => {
    if (!target) return;
    const htmlToExport =
      latestHtml ||
      `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>${target.name}</title></head><body><h1>${target.name}</h1><p>Generated with BHANU RAM BARIHA AI.</p></body></html>`;
    exportProjectGitHubZip(target, htmlToExport);
    onToast("GitHub-ready ZIP exported!", "success");
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="icon-3d-squircle h-11 w-11 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-950 flex items-center justify-center text-white">
            <Github size={20} className="relative z-10" />
          </div>
          <div>
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
              GitHub Account · Signed out
            </p>
            <p className="text-xs text-blue-600 dark:text-sky-400 font-medium mt-0.5">
              Direct push coming soon
            </p>
          </div>
        </div>
        <GlassButton
          size="sm"
          variant="secondary"
          onClick={() =>
            onToast(
              "Direct GitHub push is coming soon! Export as ZIP below right now.",
              "info"
            )
          }
        >
          <span>Connect GitHub</span>
        </GlassButton>
      </div>

      {/* Export ZIP Ready for GitHub */}
      <div className="glass-raised rounded-[26px] p-5 space-y-4">
        <div>
          <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
            Export Project as GitHub ZIP
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Bundles index.html, README.md, and .gitignore ready to upload straight to a GitHub repo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={target?.id ?? ""}
            onChange={(e) => setSelectedProjId(e.target.value)}
            className="glass-recessed rounded-full px-4 py-2 text-xs font-semibold text-[#1C1C1E] dark:text-white bg-transparent focus:outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id} className="text-slate-900">
                {p.name} ({p.versions.length > 0 ? `v${p.versions.length}` : "starter"})
              </option>
            ))}
          </select>

          <GlassButton
            size="sm"
            variant="primary"
            onClick={handleDownloadGitHubZip}
          >
            <Download size={14} />
            <span>Download GitHub ZIP</span>
          </GlassButton>
        </div>

        <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-decimal pl-5 leading-relaxed pt-1">
          <li>Download the GitHub ZIP above and unzip it on your device.</li>
          <li>Create a new public repository on github.com and click &quot;Upload existing files&quot;.</li>
          <li>Drag in index.html, README.md, and .gitignore, then commit to main.</li>
          <li>Open Repository Settings &rarr; Pages &rarr; Branch: main &rarr; Save to publish live for free.</li>
        </ol>
      </div>
    </div>
  );
}

export function AppExportSubPage({
  settings,
  projects,
  activeProject,
  onUpdateSettings,
  onToast,
}: ToolsSubPageProps) {
  const [selectedProjId, setSelectedProjId] = useState(
    activeProject?.id ?? projects[0]?.id ?? ""
  );
  const target =
    projects.find((p) => p.id === selectedProjId) ?? activeProject ?? projects[0];
  const pwa = settings.pwaExport;

  const updatePwa = (patch: Partial<AppSettings["pwaExport"]>) => {
    onUpdateSettings((prev) => ({
      ...prev,
      pwaExport: { ...prev.pwaExport, ...patch },
    }));
  };

  const handleDownloadPwa = () => {
    if (!target) return;
    const html =
      target.currentVersionIndex >= 0
        ? target.versions[target.currentVersionIndex]?.html
        : `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${pwa.appName}</title></head><body style="font-family:sans-serif;padding:24px;"><h1>${pwa.appName}</h1><p>Installable PWA generated with BHANU RAM BARIHA AI.</p></body></html>`;
    exportProjectPwaZip(target, html || "", pwa);
    onToast("Installable PWA Bundle (.zip) downloaded!", "success");
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 space-y-4">
        <div className="flex items-center gap-3.5">
          <div
            style={{
              background: `linear-gradient(135deg, ${pwa.themeColor}, ${pwa.backgroundColor})`,
            }}
            className="icon-3d-squircle h-14 w-14 rounded-2xl flex items-center justify-center text-2xl shrink-0"
          >
            <span className="relative z-10">{pwa.iconEmoji || "🚀"}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white truncate">
              {pwa.appName || "My BHANU RAM BARIHA AI App"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Installable Web App (PWA) · manifest.json + sw.js + icon.svg
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Project to Export
            </span>
            <select
              value={target?.id ?? ""}
              onChange={(e) => setSelectedProjId(e.target.value)}
              className="glass-recessed w-full rounded-full px-3.5 py-2 text-xs text-[#1C1C1E] dark:text-white bg-transparent focus:outline-none"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="text-slate-900">
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              App Display Name
            </span>
            <input
              type="text"
              value={pwa.appName}
              onChange={(e) => updatePwa({ appName: e.target.value })}
              className="glass-recessed w-full rounded-full px-3.5 py-2 text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Icon Symbol / Emoji
            </span>
            <input
              type="text"
              value={pwa.iconEmoji}
              onChange={(e) => updatePwa({ iconEmoji: e.target.value.slice(0, 4) })}
              className="glass-recessed w-full rounded-full px-3.5 py-2 text-xs text-[#1C1C1E] dark:text-white focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Theme Colour
              </span>
              <input
                type="color"
                value={pwa.themeColor}
                onChange={(e) => updatePwa({ themeColor: e.target.value })}
                className="h-9 w-full rounded-full cursor-pointer bg-transparent"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">
                Splash Colour
              </span>
              <input
                type="color"
                value={pwa.backgroundColor}
                onChange={(e) => updatePwa({ backgroundColor: e.target.value })}
                className="h-9 w-full rounded-full cursor-pointer bg-transparent"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <GlassButton variant="primary" size="md" onClick={handleDownloadPwa}>
            <Download size={15} />
            <span>Download PWA Bundle (.zip)</span>
          </GlassButton>
        </div>
      </div>

      {/* Android APK Note */}
      <div className="glass-raised rounded-[26px] p-5 space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1C1C1E] dark:text-white">
          <Smartphone size={16} className="text-emerald-500" />
          <span>Turn Your PWA into an Android APK</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Host your downloaded PWA folder on any free HTTPS host (Netlify Drop, Vercel, or GitHub Pages). Then paste your live HTTPS URL into{" "}
          <span className="font-semibold text-blue-600 dark:text-sky-400">
            pwabuilder.com
          </span>{" "}
          or run{" "}
          <span className="font-mono text-[11px]">
            npx @bubblewrap/cli init
          </span>{" "}
          to package a signed Android APK / AAB ready for sideloading or Google Play.
        </p>
      </div>
    </div>
  );
}

interface DiagEngineResult {
  engine: EngineId;
  label: string;
  ok: boolean;
  latencyMs: number | null;
  detail: string;
}

export function DiagnosticsSubPage({
  settings,
  onToast,
}: ToolsSubPageProps) {
  const [running, setRunning] = useState(false);
  const [healthLatency, setHealthLatency] = useState<number | null>(null);
  const [results, setResults] = useState<DiagEngineResult[]>(() =>
    ENGINE_LIST.map((e) => ({
      engine: e.id,
      label: e.label,
      ok: isEngineReady(settings, e.id),
      latencyMs: null,
      detail: isEngineReady(settings, e.id) ? "Ready (not tested yet)" : "API key not configured",
    }))
  );

  const storage = getStorageStats();

  const runDiagnostics = async () => {
    setRunning(true);
    try {
      const t0 = performance.now();
      await fetch("/api/health").catch(() => null);
      setHealthLatency(Math.round(performance.now() - t0));

      const next: DiagEngineResult[] = [];
      for (const eng of ENGINE_LIST) {
        const key = getApiKeyForEngine(settings, eng.id);
        if (eng.id !== "antigravity" && !key) {
          next.push({
            engine: eng.id,
            label: eng.label,
            ok: false,
            latencyMs: null,
            detail: "Not configured (add API key in AI Agents)",
          });
          continue;
        }
        const s = performance.now();
        const res = await testEngineApiKeyRequest(eng.id, key);
        const ms = Math.round(performance.now() - s);
        next.push({
          engine: eng.id,
          label: eng.label,
          ok: res.ok,
          latencyMs: ms,
          detail: res.message,
        });
      }
      setResults(next);
      onToast("Diagnostics test complete", "success");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
            Engine & System Diagnostics
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Verify live API connectivity, response latency, and browser storage.
          </p>
        </div>
        <GlassButton
          variant="primary"
          size="md"
          disabled={running}
          onClick={runDiagnostics}
        >
          <Activity size={15} className={running ? "animate-pulse" : ""} />
          <span>{running ? "Running test..." : "Run test"}</span>
        </GlassButton>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="glass-raised rounded-[22px] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Server Ping</p>
          <p className="text-xl font-bold tabular-nums text-[#1C1C1E] dark:text-white mt-1">
            {healthLatency !== null ? `${healthLatency} ms` : "—"}
          </p>
        </div>
        <div className="glass-raised rounded-[22px] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Storage Used</p>
          <p className="text-xl font-bold tabular-nums text-[#1C1C1E] dark:text-white mt-1">
            {formatBytes(storage.totalBytes)}
          </p>
        </div>
        <div className="glass-raised rounded-[22px] p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">Web Speech API</p>
          <p className="text-xl font-bold text-[#1C1C1E] dark:text-white mt-1">
            {typeof window !== "undefined" && "speechSynthesis" in window
              ? "Supported"
              : "Unavailable"}
          </p>
        </div>
      </div>

      {/* Per-Engine Status */}
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {results.map((r) => (
          <div
            key={r.engine}
            className="p-4 sm:p-5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {r.ok ? (
                  <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                ) : (
                  <XCircle size={15} className="text-slate-400 shrink-0" />
                )}
                <p className="text-sm font-bold text-[#1C1C1E] dark:text-white">
                  {r.label}
                </p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {r.detail}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
              {r.latencyMs !== null ? `${r.latencyMs} ms` : r.ok ? "Ready" : "Off"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
