import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Volume2,
  XCircle,
} from "lucide-react";
import type {
  AgentRunMode,
  AppSettings,
  EngineId,
  ModelOption,
  UILanguage,
} from "../../types/project.ts";
import { ENGINE_LIST } from "../../data/engines.ts";
import {
  generatePairingCode,
  isEngineReady,
} from "../../services/projectStore.ts";
import { testEngineApiKeyRequest } from "../../services/chatApi.ts";
import { speakJarvisReply } from "../../utils/jarvisSpeech.ts";
import {
  GlassButton,
  GlassSegmentedControl,
  GlassToggle,
} from "../GlassPrimitives.tsx";

interface AgentsSubPageProps {
  settings: AppSettings;
  modelsCatalog: Record<EngineId, ModelOption[]>;
  onUpdateSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  onRefreshEngineModels: (engine: EngineId) => Promise<void>;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export function WhereAgentsRunSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: AgentsSubPageProps) {
  const options: {
    id: AgentRunMode;
    title: string;
    subtitle: string;
    detail: string;
  }[] = [
    {
      id: "cloud",
      title: "BHANU RAM BARIHA AI Cloud",
      subtitle: "Recommended · Instant setup",
      detail:
        "Runs Antigravity (Google Gemini) seamlessly using BHANU RAM BARIHA AI's built-in cloud connection—no manual keys required.",
    },
    {
      id: "byok",
      title: "My own API keys",
      subtitle: "Bring Your Own Key (OpenCode & Codex)",
      detail:
        "Prioritize your own OpenRouter (OpenCode) or OpenAI (Codex) API keys saved privately in this browser.",
    },
  ];

  return (
    <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10 overflow-hidden">
      {options.map((opt) => {
        const active = settings.agentRunMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              onUpdateSettings((prev) => ({ ...prev, agentRunMode: opt.id }));
              onToast(`Agents set to ${opt.title}`, "success");
            }}
            className="w-full p-5 flex items-start justify-between gap-4 text-left hover:bg-white/40 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={`icon-3d-squircle h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0 ${
                  opt.id === "cloud"
                    ? "bg-gradient-to-br from-sky-400 to-blue-600"
                    : "bg-gradient-to-br from-violet-400 to-indigo-600"
                }`}
              >
                {opt.id === "cloud" ? (
                  <Cloud size={18} className="relative z-10" />
                ) : (
                  <KeyRound size={18} className="relative z-10" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white">
                  {opt.title}
                </p>
                <p className="text-xs font-medium text-blue-600 dark:text-sky-400 mt-0.5">
                  {opt.subtitle}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {opt.detail}
                </p>
              </div>
            </div>
            <span
              className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${
                active ? "bg-blue-500 text-white shadow-md" : "glass-recessed"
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

export function ConnectToPcSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: AgentsSubPageProps) {
  const [qrSvg, setQrSvg] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/?pair=${settings.connectToPc.pairingCode}`;

  useEffect(() => {
    let mounted = true;
    QRCode.toString(shareUrl, {
      type: "svg",
      margin: 1,
      width: 196,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    })
      .then((svg) => {
        if (mounted) setQrSvg(svg);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [shareUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    onToast("PC session link copied", "success");
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-semibold text-[#1C1C1E] dark:text-white">
            Connect to PC Browser
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Scan the QR code or open the pairing link on your desktop to continue editing on a larger screen.
          </p>
        </div>
        <GlassToggle
          checked={settings.connectToPc.enabled}
          onChange={(enabled) =>
            onUpdateSettings((prev) => ({
              ...prev,
              connectToPc: { ...prev.connectToPc, enabled },
            }))
          }
          label={settings.connectToPc.enabled ? "On" : "Off"}
        />
      </div>

      <div className="glass-raised rounded-[26px] p-5 flex flex-col sm:flex-row items-center gap-6">
        {/* Scannable QR Code */}
        <div
          className={`rounded-[22px] p-3 bg-white shadow-xl ring-1 ring-white/80 shrink-0 transition-opacity ${
            settings.connectToPc.enabled ? "opacity-100" : "opacity-55"
          }`}
        >
          {qrSvg ? (
            <div
              className="h-44 w-44 [&>svg]:w-full [&>svg]:h-full"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : (
            <div className="h-44 w-44 rounded-xl bg-slate-100 animate-pulse" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-3 w-full">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pairing Code
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-2xl font-bold tracking-[0.16em] font-mono tabular-nums text-[#1C1C1E] dark:text-white">
                {settings.connectToPc.pairingCode}
              </span>
              <GlassButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    connectToPc: {
                      ...prev.connectToPc,
                      enabled: true,
                      pairingCode: generatePairingCode(),
                    },
                  }))
                }
              >
                <RefreshCw size={12} />
                <span>New Code</span>
              </GlassButton>
            </div>
          </div>

          <div className="glass-recessed rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
              {shareUrl}
            </span>
            <GlassButton size="sm" variant="primary" onClick={handleCopy}>
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </GlassButton>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Tip: Export a JSON backup in Data & Safety to move offline projects between devices before cloud login is added.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AgentsListSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: AgentsSubPageProps) {
  const toggleAgent = (engine: EngineId, next: boolean) => {
    const enabledCount = ENGINE_LIST.filter((e) =>
      e.id === engine ? next : settings.enabledAgents[e.id]
    ).length;
    if (enabledCount === 0) {
      onToast("At least one AI agent must stay enabled.", "error");
      return;
    }

    onUpdateSettings((prev) => {
      const nextEnabled = { ...prev.enabledAgents, [engine]: next };
      const nextDefault =
        !next && prev.defaultEngine === engine
          ? (ENGINE_LIST.find((e) => nextEnabled[e.id])?.id ?? "antigravity")
          : prev.defaultEngine;
      return {
        ...prev,
        enabledAgents: nextEnabled,
        defaultEngine: nextDefault,
      };
    });
  };

  return (
    <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
      {ENGINE_LIST.map((engine) => {
        const enabled = settings.enabledAgents[engine.id];
        const ready = isEngineReady(settings, engine.id);
        const isDefault = settings.defaultEngine === engine.id;

        return (
          <div
            key={engine.id}
            className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                    ready
                      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.85)]"
                      : "bg-slate-400 dark:bg-slate-500"
                  }`}
                />
                <p className="text-[14.5px] font-bold text-[#1C1C1E] dark:text-white">
                  {engine.label}
                </p>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  · {engine.providerLabel}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {engine.id === "antigravity"
                  ? "Built-in Google Gemini models — always ready."
                  : engine.id === "opencode"
                  ? "Open-weight coding models via OpenRouter API key."
                  : "OpenAI GPT models via your OpenAI API key."}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <GlassButton
                size="sm"
                variant={isDefault ? "primary" : "secondary"}
                disabled={!enabled}
                onClick={() => {
                  onUpdateSettings((prev) => ({
                    ...prev,
                    defaultEngine: engine.id,
                  }));
                  onToast(`${engine.label} set as default agent`, "success");
                }}
              >
                {isDefault && <Check size={12} />}
                <span>{isDefault ? "Default" : "Set Default"}</span>
              </GlassButton>

              <GlassToggle
                checked={enabled}
                onChange={(next) => toggleAgent(engine.id, next)}
                label=""
                ariaLabel={`Toggle ${engine.label}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AntigravitySubPage({
  settings,
  modelsCatalog,
  onUpdateSettings,
  onToast,
}: AgentsSubPageProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const models = modelsCatalog.antigravity;

  const handleTest = async () => {
    setTesting(true);
    try {
      const res = await testEngineApiKeyRequest("antigravity");
      setTestResult(res);
      onToast(res.message, res.ok ? "success" : "error");
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]" />
          <div>
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
              Antigravity (Google Gemini)
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Ready · Connected via AI Studio server key
            </p>
          </div>
        </div>
        <GlassButton
          size="sm"
          variant="primary"
          disabled={testing}
          onClick={handleTest}
        >
          <span>{testing ? "Testing..." : "Test Connection"}</span>
        </GlassButton>
      </div>

      {testResult && (
        <div
          className={`glass-surface rounded-2xl px-4 py-3 text-xs font-medium flex items-center gap-2 ${
            testResult.ok
              ? "text-emerald-700 dark:text-emerald-300"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {testResult.ok ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
          <span>{testResult.message}</span>
        </div>
      )}

      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        {/* Gemini Model Choice */}
        <div className="p-5 space-y-2.5">
          <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
            Gemini Model
          </p>
          <div className="space-y-2">
            {models.map((m) => {
              const active = settings.defaultModels.antigravity === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      defaultModels: { ...prev.defaultModels, antigravity: m.id },
                    }))
                  }
                  className={`w-full rounded-2xl px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    active
                      ? "glass-segment-active text-[#0B1220] dark:text-white"
                      : "glass-surface hover:bg-white/50 dark:hover:bg-white/10"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{m.name}</p>
                    <p className="text-xs opacity-75 truncate mt-0.5">
                      {m.description}
                    </p>
                  </div>
                  {active && <Check size={16} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Temperature */}
        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
                Temperature (Creativity)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Lower = precise deterministic code · Higher = bolder creative designs.
              </p>
            </div>
            <span className="text-sm font-bold font-mono tabular-nums text-blue-600 dark:text-sky-400">
              {settings.antigravityTemperature.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.1}
            value={settings.antigravityTemperature}
            onChange={(e) =>
              onUpdateSettings((prev) => ({
                ...prev,
                antigravityTemperature: Number(e.target.value),
              }))
            }
            className="w-full accent-blue-500 cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>0.0 Precise</span>
            <span>0.7 Balanced</span>
            <span>1.5 Creative</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExternalEngineSubPage({
  engine,
  settings,
  modelsCatalog,
  onUpdateSettings,
  onRefreshEngineModels,
  onToast,
}: AgentsSubPageProps & { engine: "opencode" | "codex" }) {
  const isCodex = engine === "codex";
  const keyField = isCodex ? "openai" : "openrouter";
  const [draftKey, setDraftKey] = useState(settings.apiKeys[keyField]);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    setDraftKey(settings.apiKeys[keyField]);
  }, [settings.apiKeys, keyField]);

  const ready = isEngineReady(settings, engine);
  const models = modelsCatalog[engine];

  const handleSave = () => {
    const cleaned = draftKey.trim();
    onUpdateSettings((prev) => ({
      ...prev,
      apiKeys: { ...prev.apiKeys, [keyField]: cleaned },
      verifiedKeys: { ...prev.verifiedKeys, [keyField]: false },
    }));
    onToast("API key saved locally (masked)", "success");
  };

  const handleTest = async () => {
    const cleaned = draftKey.trim();
    if (!cleaned) {
      setStatusMsg({ ok: false, text: "Enter an API key first." });
      return;
    }
    setTesting(true);
    setStatusMsg(null);
    try {
      const res = await testEngineApiKeyRequest(engine, cleaned);
      onUpdateSettings((prev) => ({
        ...prev,
        apiKeys: { ...prev.apiKeys, [keyField]: cleaned },
        verifiedKeys: { ...prev.verifiedKeys, [keyField]: res.ok },
      }));
      setStatusMsg({ ok: res.ok, text: res.message });
      onToast(res.message, res.ok ? "success" : "error");
    } finally {
      setTesting(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshEngineModels(engine);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className="glass-raised rounded-[26px] p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`h-3 w-3 rounded-full shrink-0 ${
              ready
                ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]"
                : "bg-slate-400 dark:bg-slate-500"
            }`}
          />
          <div>
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
              {isCodex ? "Codex (OpenAI API)" : "OpenCode (OpenRouter API)"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {ready
                ? settings.verifiedKeys[keyField]
                  ? "Ready · Key verified"
                  : "Ready · Key saved locally"
                : "Not set · Add your API key below"}
            </p>
          </div>
        </div>
      </div>

      {/* Masked API Key Input */}
      <div className="glass-raised rounded-[26px] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
            {isCodex ? "OpenAI API Key" : "OpenRouter API Key"}
          </p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Stored in localStorage · Never logged
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="glass-recessed rounded-full flex-1 flex items-center px-3.5 py-2 gap-2">
            <input
              type={showKey ? "text" : "password"}
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              placeholder={isCodex ? "sk-..." : "sk-or-v1-..."}
              autoComplete="off"
              className="flex-1 min-w-0 bg-transparent text-xs font-mono text-[#1C1C1E] dark:text-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? "Hide key" : "Show key"}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <GlassButton size="sm" variant="secondary" onClick={handleSave}>
              <span>Save</span>
            </GlassButton>
            <GlassButton
              size="sm"
              variant="primary"
              disabled={testing || !draftKey.trim()}
              onClick={handleTest}
            >
              <span>{testing ? "Testing..." : "Test"}</span>
            </GlassButton>
          </div>
        </div>

        {statusMsg && (
          <p
            className={`text-xs flex items-center gap-1.5 font-medium ${
              statusMsg.ok
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {statusMsg.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            <span>{statusMsg.text}</span>
          </p>
        )}
      </div>

      {/* Model Choice */}
      <div className="glass-raised rounded-[26px] p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Default {isCodex ? "Codex" : "OpenCode"} Model
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {models.length} models available
            </p>
          </div>
          <GlassButton
            size="sm"
            variant="secondary"
            disabled={refreshing}
            onClick={handleRefresh}
          >
            <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
            <span>Refresh</span>
          </GlassButton>
        </div>

        <div className="space-y-2 max-h-[290px] overflow-y-auto glass-scroll pr-1">
          {models.map((m) => {
            const active = settings.defaultModels[engine] === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    defaultModels: { ...prev.defaultModels, [engine]: m.id },
                  }))
                }
                className={`w-full rounded-2xl px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  active
                    ? "glass-segment-active text-[#0B1220] dark:text-white"
                    : "glass-surface hover:bg-white/50 dark:hover:bg-white/10"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{m.name}</p>
                  <p className="text-xs opacity-75 truncate mt-0.5">
                    {m.description}
                  </p>
                </div>
                {active && <Check size={16} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function JarvisSubPage({
  settings,
  onUpdateSettings,
  onToast,
}: AgentsSubPageProps) {
  const { jarvis } = settings;

  const updateJarvis = (patch: Partial<AppSettings["jarvis"]>) => {
    onUpdateSettings((prev) => ({
      ...prev,
      jarvis: { ...prev.jarvis, ...patch },
    }));
  };

  const handleTestVoice = () => {
    const phrase =
      jarvis.voiceLanguage === "hi"
        ? "नमस्ते! मैं जार्विस हूँ, BHANU RAM BARIHA AI वॉइस असिस्टेंट। आज हम क्या बनाएं?"
        : jarvis.voiceLanguage === "hinglish"
        ? "Hello! Main Jarvis hoon, BHANU RAM BARIHA AI voice assistant. Aaj kya website banana hai?"
        : "Hello! I am Jarvis, your BHANU RAM BARIHA AI voice assistant. What website shall we build today?";
    speakJarvisReply(phrase, jarvis.voiceLanguage);
    onToast("Playing Jarvis voice preview", "info");
  };

  return (
    <div className="space-y-4">
      <div className="glass-raised rounded-[26px] divide-y divide-slate-300/40 dark:divide-white/10">
        <div className="p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-[15px] font-bold text-[#1C1C1E] dark:text-white">
              Enable Jarvis Voice Assistant
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hands-free voice input and spoken replies powered by Web Speech API.
            </p>
          </div>
          <GlassToggle
            checked={jarvis.enabled}
            onChange={(enabled) => updateJarvis({ enabled })}
            label={jarvis.enabled ? "On" : "Off"}
          />
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Voice Input (Microphone)
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dictate website prompts directly into the chat composer.
            </p>
          </div>
          <GlassToggle
            checked={jarvis.voiceInput}
            onChange={(voiceInput) => updateJarvis({ voiceInput })}
            label={jarvis.voiceInput ? "On" : "Off"}
          />
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Spoken AI Replies
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Read BHANU RAM BARIHA AI's chat replies aloud automatically when Jarvis is active.
            </p>
          </div>
          <GlassToggle
            checked={jarvis.spokenReplies}
            onChange={(spokenReplies) => updateJarvis({ spokenReplies })}
            label={jarvis.spokenReplies ? "On" : "Off"}
          />
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Wake Word: &quot;Hey BHANU RAM BARIHA AI&quot;
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Listen for &quot;Hey BHANU RAM BARIHA AI&quot; while the app is open to trigger voice dictation.
            </p>
          </div>
          <GlassToggle
            checked={jarvis.wakeWord}
            onChange={(wakeWord) => updateJarvis({ wakeWord })}
            label={jarvis.wakeWord ? "On" : "Off"}
          />
        </div>

        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#1C1C1E] dark:text-white">
              Voice Language
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Voice recognition and speech synthesis accent.
            </p>
          </div>
          <GlassSegmentedControl<UILanguage>
            layoutId="jarvis-lang-seg"
            value={jarvis.voiceLanguage}
            onChange={(voiceLanguage) => updateJarvis({ voiceLanguage })}
            options={[
              { value: "en", label: "English" },
              { value: "hi", label: "Hindi" },
              { value: "hinglish", label: "Hinglish" },
            ]}
          />
        </div>
      </div>

      <div className="flex justify-end">
        <GlassButton variant="primary" size="md" onClick={handleTestVoice}>
          <Volume2 size={15} />
          <span>Test Jarvis Voice</span>
        </GlassButton>
      </div>
    </div>
  );
}
