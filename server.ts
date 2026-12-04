import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  AI_CONFIG,
  extractReadableApiError,
  resolveGeminiApiKey,
  type EngineId,
} from "./server/aiConfig.ts";
import {
  fetchEngineModels,
  streamBanaoChat,
  testEngineApiKey,
  type AttachmentPayload,
  type IncomingMessage,
} from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

function parseEngine(raw: unknown): EngineId {
  if (raw === "codex" || raw === "opencode") return raw;
  return "antigravity";
}

function sanitizeAttachments(raw: unknown): AttachmentPayload[] {
  if (!Array.isArray(raw)) return [];
  const out: AttachmentPayload[] = [];
  for (const item of raw.slice(0, 4)) {
    if (
      item &&
      typeof item === "object" &&
      "name" in item &&
      "mimeType" in item &&
      "data" in item &&
      typeof item.name === "string" &&
      typeof item.mimeType === "string" &&
      typeof item.data === "string"
    ) {
      const isImage = Boolean(
        "isImage" in item ? item.isImage : item.mimeType.startsWith("image/")
      );
      // Guard payload size (~4MB base64 max per attachment)
      if (item.data.length > 5_500_000) continue;
      out.push({
        name: item.name.slice(0, 140),
        mimeType: item.mimeType.slice(0, 100),
        data: item.data,
        isImage,
      });
    }
  }
  return out;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "12mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      app: "BHANU RAM BARIHA AI",
      apiKeyConfigured: Boolean(resolveGeminiApiKey()),
      engines: ["antigravity", "opencode", "codex"],
      models: {
        chat: AI_CONFIG.chatModel,
        code: AI_CONFIG.codeModel,
        fallback: AI_CONFIG.fallbackModel,
      },
    });
  });

  // Test an engine API key (keys are never logged)
  app.post("/api/engines/test", async (req, res) => {
    const body = req.body as { engine?: unknown; apiKey?: unknown };
    const engine = parseEngine(body?.engine);
    const apiKey = typeof body?.apiKey === "string" ? body.apiKey : undefined;

    const result = await testEngineApiKey(engine, apiKey);
    res.status(result.ok ? 200 : 400).json(result);
  });

  // Fetch available models for an engine (keys are never logged)
  app.post("/api/engines/models", async (req, res) => {
    const body = req.body as { engine?: unknown; apiKey?: unknown };
    const engine = parseEngine(body?.engine);
    const apiKey = typeof body?.apiKey === "string" ? body.apiKey : undefined;

    const models = await fetchEngineModels(engine, apiKey);
    res.json({ engine, models });
  });

  // Streaming chat & website builder endpoint (SSE) across Antigravity / OpenCode / Codex
  app.post("/api/chat/stream", async (req, res) => {
    const body = req.body as {
      engine?: unknown;
      modelId?: unknown;
      apiKey?: unknown;
      messages?: unknown;
      currentHtml?: unknown;
      forceBuild?: unknown;
      uiLanguage?: unknown;
      temperature?: unknown;
      enabledPlugins?: unknown;
    };

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: "Please provide at least one message." });
      return;
    }

    const sanitizedMessages: IncomingMessage[] = [];
    for (const item of body.messages) {
      if (
        item &&
        typeof item === "object" &&
        "role" in item &&
        "content" in item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string"
      ) {
        const attachments =
          item.role === "user" && "attachments" in item
            ? sanitizeAttachments(item.attachments)
            : undefined;

        if (item.content.trim().length > 0 || (attachments && attachments.length > 0)) {
          sanitizedMessages.push({
            role: item.role,
            content: item.content.slice(0, 60000) || "Build a website based on the attached reference.",
            attachments,
          });
        }
      }
    }

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: "Message content cannot be empty." });
      return;
    }

    const engine = parseEngine(body.engine);
    const modelId =
      typeof body.modelId === "string" && body.modelId.trim()
        ? body.modelId.trim().slice(0, 120)
        : undefined;
    const apiKey =
      typeof body.apiKey === "string" && body.apiKey.trim()
        ? body.apiKey.trim()
        : undefined;
    const currentHtml =
      typeof body.currentHtml === "string"
        ? body.currentHtml.slice(0, 250000)
        : undefined;
    const forceBuild = Boolean(body.forceBuild);
    const uiLanguage: "en" | "hi" | "hinglish" =
      body.uiLanguage === "hi" || body.uiLanguage === "hinglish"
        ? body.uiLanguage
        : "en";
    const temperature =
      typeof body.temperature === "number" &&
      Number.isFinite(body.temperature) &&
      body.temperature >= 0 &&
      body.temperature <= 2
        ? body.temperature
        : undefined;
    const enabledPlugins = Array.isArray(body.enabledPlugins)
      ? body.enabledPlugins
          .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
          .slice(0, 8)
          .map((p) => p.slice(0, 300))
      : undefined;

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    const controller = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });

    const writeEvent = (payload: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      }
    };

    try {
      await streamBanaoChat(
        {
          engine,
          modelId,
          apiKey,
          messages: sanitizedMessages,
          currentHtml,
          forceBuild,
          uiLanguage,
          temperature,
          enabledPlugins,
        },
        {
          onMeta: (meta) => writeEvent({ type: "meta", ...meta }),
          onChunk: (text) => writeEvent({ type: "chunk", text }),
          onDone: (info) => writeEvent({ type: "done", ...info }),
        },
        controller.signal
      );
    } catch (err) {
      if (!controller.signal.aborted) {
        const message = extractReadableApiError(err);
        writeEvent({ type: "error", error: message });
      }
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BHANU RAM BARIHA AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start BHANU RAM BARIHA AI server:", err);
  process.exit(1);
});
