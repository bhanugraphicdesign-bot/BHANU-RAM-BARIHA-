export interface ExtractedReply {
  explanation: string;
  html: string | null;
  isStreamingCode: boolean;
}

/**
 * Extracts a single ```html ... ``` fenced block from an AI response,
 * returning clean explanation text outside the block and the extracted HTML.
 */
export function extractHtmlFromMessage(raw: string): ExtractedReply {
  // Match complete ```html ... ``` block
  const completeRegex = /```(?:html|htm)?\s*\n([\s\S]*?)```/i;
  const match = raw.match(completeRegex);

  if (match && match[1]) {
    const candidate = match[1].trim();
    const looksLikeHtml =
      /<(!doctype|html|head|body|div|section|main|header|style)/i.test(candidate);

    if (looksLikeHtml) {
      const before = raw.slice(0, match.index ?? 0).trim();
      const after = raw.slice((match.index ?? 0) + match[0].length).trim();
      const explanation = [before, after].filter(Boolean).join("\n\n").trim();
      return {
        explanation,
        html: candidate,
        isStreamingCode: false,
      };
    }
  }

  // Detect an in-progress (unclosed) ```html fence while streaming
  const openFenceRegex = /```(?:html|htm)?\s*\n([\s\S]*)$/i;
  const openMatch = raw.match(openFenceRegex);
  if (openMatch) {
    const before = raw.slice(0, openMatch.index ?? 0).trim();
    return {
      explanation: before,
      html: null,
      isStreamingCode: true,
    };
  }

  // Fallback if model returned raw <!DOCTYPE html> without fences
  const rawHtmlMatch = raw.match(/(<!DOCTYPE html[\s\S]*<\/html>)/i);
  if (rawHtmlMatch && rawHtmlMatch[1]) {
    const before = raw.slice(0, rawHtmlMatch.index ?? 0).trim();
    const after = raw
      .slice((rawHtmlMatch.index ?? 0) + rawHtmlMatch[0].length)
      .trim();
    return {
      explanation: [before, after].filter(Boolean).join("\n\n").trim(),
      html: rawHtmlMatch[1].trim(),
      isStreamingCode: false,
    };
  }

  return {
    explanation: raw.trim(),
    html: null,
    isStreamingCode: false,
  };
}

export function downloadHtmlFile(html: string, projectName: string): void {
  const safeName =
    projectName
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "bhanu-ram-bariha-ai-website";

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${safeName}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatRelativeDate(timestamp: number): string {
  const now = Date.now();
  const diffSec = Math.floor((now - timestamp) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const date = new Date(timestamp);
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}
