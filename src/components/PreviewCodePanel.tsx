import React, { useState } from "react";
import { motion } from "motion/react";
import { Check, Code2, Copy, Download, Eye, RefreshCw } from "lucide-react";
import type { DeviceMode } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { HighlightedCode } from "../utils/syntaxHighlight.tsx";
import { GlassButton, GlassSegmentedControl } from "./GlassPrimitives.tsx";

interface PreviewCodePanelProps {
  mode: "preview" | "code";
  onChangeMode: (next: "preview" | "code") => void;
  html: string | null;
  versionNumber: number | null;
  deviceMode: DeviceMode;
  onChangeDeviceMode: (device: DeviceMode) => void;
  shimmerKey: number;
  onDownloadHtml: () => void;
  onCopySuccess: () => void;
  onRefreshSuccess: () => void;
  hideModeSwitch?: boolean;
  t: TranslationStrings;
}

function injectConsoleBridge(rawHtml: string): string {
  const bridge = `<script>(function(){if(window.__banaoConsoleWired)return;window.__banaoConsoleWired=true;function emit(lvl,args){try{var msg=Array.prototype.slice.call(args).map(function(a){if(typeof a==='string')return a;try{return JSON.stringify(a);}catch(e){return String(a);}}).join(' ');window.parent.postMessage({source:'banaoai-preview-console',level:lvl,message:msg.slice(0,500),timestamp:Date.now()},'*');}catch(e){}}['log','info','warn','error'].forEach(function(fn){var orig=console[fn];console[fn]=function(){emit(fn,arguments);if(orig)return orig.apply(console,arguments);};});window.addEventListener('error',function(ev){emit('error',[ev.message||'Runtime error']);});window.addEventListener('unhandledrejection',function(ev){emit('error',['Unhandled promise rejection: '+String(ev.reason||'')]);});})();</script>`;
  if (/<head[^>]*>/i.test(rawHtml)) {
    return rawHtml.replace(/<head([^>]*)>/i, `<head$1>${bridge}`);
  }
  return `${bridge}${rawHtml}`;
}

export function PreviewCodePanel({
  mode,
  onChangeMode,
  html,
  versionNumber,
  deviceMode,
  onChangeDeviceMode,
  shimmerKey,
  onDownloadHtml,
  onCopySuccess,
  onRefreshSuccess,
  hideModeSwitch = false,
  t,
}: PreviewCodePanelProps) {
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!html) return;
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = html;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleRefresh = () => {
    setRefreshNonce((n) => n + 1);
    onRefreshSuccess();
  };

  const frameWidthClass =
    deviceMode === "mobile"
      ? "w-[360px] max-w-full"
      : deviceMode === "tablet"
      ? "w-[768px] max-w-full"
      : "w-full";

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="glass-surface relative rounded-[28px] flex flex-col h-full w-full min-w-0 overflow-hidden"
    >
      {/* Glass shimmer sweep when freshly generated */}
      {shimmerKey > 0 && (
        <div
          key={`shimmer-${shimmerKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[28px]"
        >
          <div className="animate-glass-shimmer h-full w-1/2 bg-gradient-to-r from-transparent via-white/45 dark:via-sky-300/20 to-transparent" />
        </div>
      )}

      {/* Panel Toolbar */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 border-b border-white/45 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {!hideModeSwitch && (
            <GlassSegmentedControl
              layoutId="desktop-preview-code-pill"
              value={mode}
              onChange={onChangeMode}
              options={[
                { value: "preview", label: t.tabPreview },
                { value: "code", label: t.tabCode },
              ]}
            />
          )}

          {mode === "preview" && (
            <GlassSegmentedControl
              layoutId="preview-device-pill"
              value={deviceMode}
              onChange={onChangeDeviceMode}
              options={[
                { value: "desktop", label: t.deviceDesktop },
                { value: "tablet", label: t.deviceTablet },
                { value: "mobile", label: t.deviceMobile },
              ]}
            />
          )}

          {versionNumber !== null && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {t.versionLabel} {versionNumber}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {mode === "preview" ? (
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={!html}
              onClick={handleRefresh}
            >
              <RefreshCw size={13} />
              <span>{t.refresh}</span>
            </GlassButton>
          ) : (
            <GlassButton
              size="sm"
              variant="secondary"
              disabled={!html}
              onClick={handleCopy}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? t.copied : t.copyCode}</span>
            </GlassButton>
          )}

          {html && (
            <GlassButton
              size="sm"
              variant="primary"
              onClick={onDownloadHtml}
            >
              <Download size={13} />
              <span>{t.downloadHtml}</span>
            </GlassButton>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-hidden relative">
        {mode === "preview" ? (
          html ? (
            <div className="h-full w-full p-2.5 sm:p-3.5 flex items-stretch justify-center overflow-auto glass-scroll bg-slate-200/35 dark:bg-black/25">
              <div
                className={`${frameWidthClass} h-full bg-white rounded-[18px] overflow-hidden shadow-[0_14px_34px_-12px_rgba(15,23,42,0.22)] ring-1 ring-white/80 dark:ring-white/15 flex flex-col transition-[width] duration-200`}
              >
                <iframe
                  key={`${versionNumber ?? 0}-${refreshNonce}`}
                  title="BHANU RAM BARIHA AI Website Preview"
                  sandbox="allow-scripts allow-forms"
                  srcDoc={injectConsoleBridge(html)}
                  className="w-full h-full border-0 bg-white flex-1"
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10">
              <div className="glass-raised h-14 w-14 rounded-full flex items-center justify-center text-blue-600 dark:text-sky-400 mb-4">
                <Eye size={24} />
              </div>
              <h2 className="text-base font-semibold text-[#1C1C1E] dark:text-white">
                {t.emptyPreviewTitle}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm leading-relaxed">
                {t.emptyPreviewSubtitle}
              </p>
            </div>
          )
        ) : html ? (
          <div className="h-full overflow-auto glass-scroll p-3.5 sm:p-5 bg-white/55 dark:bg-slate-950/60">
            <HighlightedCode code={html} />
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10">
            <div className="glass-raised h-14 w-14 rounded-full flex items-center justify-center text-blue-600 dark:text-sky-400 mb-4">
              <Code2 size={24} />
            </div>
            <h2 className="text-base font-semibold text-[#1C1C1E] dark:text-white">
              {t.emptyCodeTitle}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm leading-relaxed">
              {t.emptyCodeSubtitle}
            </p>
          </div>
        )}
      </div>
    </motion.section>
  );
}
