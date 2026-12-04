import type {
  ChatAttachment,
  EngineId,
  ModelOption,
  UILanguage,
} from "../types/project.ts";

export interface StreamChatRequest {
  engine: EngineId;
  modelId: string;
  apiKey?: string;
  messages: {
    role: "user" | "assistant";
    content: string;
    attachments?: Pick<ChatAttachment, "name" | "mimeType" | "data" | "isImage">[];
  }[];
  currentHtml?: string;
  forceBuild?: boolean;
  uiLanguage: UILanguage;
  temperature?: number;
  enabledPlugins?: string[];
}

export interface StreamChatHandlers {
  onMeta?: (meta: {
    model: string;
    engine: EngineId;
    phase: "chat" | "building";
  }) => void;
  onChunk: (chunk: string) => void;
  onDone?: (info: {
    model: string;
    engine: EngineId;
    phase: "chat" | "building";
  }) => void;
}

export async function streamChatCompletion(
  payload: StreamChatRequest,
  handlers: StreamChatHandlers,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch("/api/chat/stream", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const data = (await response.json()) as { error?: string };
      if (data?.error) errorMessage = data.error;
    } catch {
      // fallback to status message
    }
    throw new Error(errorMessage);
  }

  if (!response.body) {
    throw new Error("Streaming response body is unavailable.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const line = rawEvent
        .split("\n")
        .find((l) => l.startsWith("data: "));
      if (!line) continue;

      const jsonStr = line.slice(6).trim();
      if (!jsonStr) continue;

      let parsed: {
        type: string;
        text?: string;
        model?: string;
        engine?: EngineId;
        phase?: "chat" | "building";
        error?: string;
      };

      try {
        parsed = JSON.parse(jsonStr);
      } catch {
        continue;
      }

      if (parsed.type === "meta" && parsed.model && parsed.phase) {
        handlers.onMeta?.({
          model: parsed.model,
          engine: parsed.engine ?? payload.engine,
          phase: parsed.phase,
        });
      } else if (parsed.type === "chunk" && typeof parsed.text === "string") {
        handlers.onChunk(parsed.text);
      } else if (parsed.type === "done" && parsed.model && parsed.phase) {
        handlers.onDone?.({
          model: parsed.model,
          engine: parsed.engine ?? payload.engine,
          phase: parsed.phase,
        });
      } else if (parsed.type === "error") {
        throw new Error(parsed.error || "AI request failed.");
      }
    }
  }
}

export async function testEngineApiKeyRequest(
  engine: EngineId,
  apiKey?: string
): Promise<{ ok: boolean; message: string; modelCount?: number }> {
  const response = await fetch("/api/engines/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ engine, apiKey }),
  });

  const data = (await response.json().catch(() => ({
    ok: false,
    message: `HTTP ${response.status}`,
  }))) as { ok: boolean; message: string; modelCount?: number };

  return data;
}

export async function fetchEngineModelsRequest(
  engine: EngineId,
  apiKey?: string
): Promise<ModelOption[]> {
  const response = await fetch("/api/engines/models", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ engine, apiKey }),
  });

  if (!response.ok) {
    throw new Error(`Could not refresh models (${response.status})`);
  }

  const data = (await response.json()) as { models?: ModelOption[] };
  return Array.isArray(data.models) ? data.models : [];
}
