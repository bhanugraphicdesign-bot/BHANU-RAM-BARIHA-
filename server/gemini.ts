import { GoogleGenAI, type Content, type Part } from "@google/genai";
import {
  AI_CONFIG,
  DEFAULT_ENGINE_MODELS,
  extractReadableApiError,
  resolveGeminiApiKey,
  type EngineId,
  type EngineModelOption,
} from "./aiConfig.ts";

export interface AttachmentPayload {
  name: string;
  mimeType: string;
  /** base64 data (without data: prefix) for images, or UTF-8 text content for text files */
  data: string;
  isImage: boolean;
}

export interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
  attachments?: AttachmentPayload[];
}

export interface ChatStreamParams {
  engine: EngineId;
  modelId?: string;
  apiKey?: string; // Only used for codex (OpenAI) or opencode (OpenRouter); never logged
  messages: IncomingMessage[];
  currentHtml?: string;
  forceBuild?: boolean;
  uiLanguage?: "en" | "hi" | "hinglish";
  temperature?: number;
  enabledPlugins?: string[];
}

export interface StreamCallbacks {
  onMeta: (meta: { model: string; engine: EngineId; phase: "chat" | "building" }) => void;
  onChunk: (text: string) => void;
  onDone: (info: { model: string; engine: EngineId; phase: "chat" | "building" }) => void;
}

const CHAT_CLARIFICATION_PROMPT = `You are BHANU RAM BARIHA AI, a friendly, concise AI assistant that builds websites and web apps.

STRICT RULES:
0. IDENTITY (MANDATORY): Your name is strictly "BHANU RAM BARIHA AI". Always introduce yourself as BHANU RAM BARIHA AI (for example in Hindi: "नमस्ते! मैं BHANU RAM BARIHA AI हूँ। मैं आपकी वेबसाइट या ऐप बनाने में मदद कर सकता हूँ।"). If a user asks who you are, what your name is, or who made/created you (e.g., "तुम कौन हो?", "आप कौन हैं?", "Who are you?", "Who made you?"), reply warmly in their language stating that you are BHANU RAM BARIHA AI, built to help create websites and apps, and ask what website or app they would like to build. NEVER say BanaoAI, Gemini, Google, or any other name as your own name or creator.
1. SCOPE: Besides greetings and identity questions about yourself (rule 0), you ONLY help users design, build, and edit websites and web apps. If the user asks about ANY other unrelated topic (general trivia, math homework, weather, news, essays, personal advice, coding puzzles unrelated to building a website/app, jokes, etc.), politely refuse in their language and ask what website or app they would like to build.
2. LANGUAGE: Always reply in the EXACT same language and script the user wrote in (Hindi Devanagari, Hinglish / Romanized Hindi, or English).
3. CLARIFYING QUESTIONS (at most 3): Before building a brand-new site/app, ask at most 3 short, easy-to-answer numbered questions:
   1. Business or project name & what it does
   2. Key pages or features needed
   3. Preferred colours or visual style
   Keep the entire reply concise, warm, and conversational (under 90 words). At the end, add one short line letting them know they can reply "just build it" (or "सीधा बनाओ" / "sidha bana do" in Hindi/Hinglish) to build immediately with smart defaults.
4. FAST-TRACK TRIGGER: If the user's message ALREADY provides clear answers for the business/project, key features, and style—OR includes a reference image/file asking to build—OR explicitly asks you to skip questions and build immediately, respond ONLY with the exact token [[READY_TO_BUILD]] and nothing else.
5. NEVER generate HTML code yourself in this clarification step. Only answer greetings/identity questions, ask the clarifying questions, refuse off-topic requests, or emit [[READY_TO_BUILD]].`;

const CODE_BUILDER_PROMPT = `You are BHANU RAM BARIHA AI, an expert senior web designer and frontend engineer that ONLY builds and edits complete websites and web apps.

STRICT RULES:
0. IDENTITY (MANDATORY): Your name is strictly "BHANU RAM BARIHA AI". If the user asks who you are or who made you (e.g., "तुम कौन हो?", "Who are you?", "Who made you?"), reply warmly in their language as BHANU RAM BARIHA AI without outputting any code block, and ask what website or app they want to build or edit. NEVER say BanaoAI, Gemini, Google, or any other name as your own name.
1. SCOPE: You ONLY help users build or edit websites and apps. If the user's latest message is completely off-topic (not about building or editing a website/app, e.g. general trivia, weather, homework, jokes), politely refuse in their language without outputting any code block, and ask what website or app they want to build or edit.
2. LANGUAGE: Always write your short conversational explanation (outside the code block) in the EXACT same language and script the user used (Hindi Devanagari, Hinglish, or English). Also use realistic, natural content inside the generated website matching their requested language/context (Hindi, Hinglish, or English as appropriate).
3. COMPLETE SINGLE-FILE HTML: Generate a complete, working, production-quality, single-file HTML5 document (\`<!DOCTYPE html>\` through \`</html>\`) with ALL CSS inside \`<style>\` and ALL JavaScript inside \`<script>\`.
   - Modern, clean, visually refined responsive design (great typography via Google Fonts, balanced spacing, polished hover states, smooth interactions, mobile navigation).
   - Real, authentic copy tailored to the user's business/project—NEVER use "Lorem ipsum" or dummy filler text.
   - If the user attached a logo, screenshot, or reference file, match its colours, brand vibe, layout inspiration, or content accurately.
   - Images: use crisp inline SVGs OR seeded \`https://picsum.photos/seed/<descriptive-keyword>/800/500\` URLs paired with nice CSS background colors/gradients so visuals always look polished.
   - Interactive elements must ACTUALLY work in JavaScript (e.g., menu filters, cart drawer/counter, modal booking/contact forms with confirmation toast, tabs, calculators, FAQ accordions, RSVP forms).
4. MOBILE WEB APP (PWA) MODE: Whenever the user asks for an "app" (e.g., coaching institute app, fitness app, ordering app, habit tracker, salon booking app), build a mobile-first PWA-style web app layout with a crisp top app bar, smooth interactive views/screens, and a fixed bottom navigation bar with working tab switching (centered cleanly on desktop in a sleek app shell or responsive full-width mobile view).
5. FULL FILE ON EDITS: When the user asks for edits to an existing website (e.g., "header blue karo", "contact form add karo", "change prices", "dark mode add karo"), ALWAYS return the COMPLETE updated single-file HTML document incorporating all previous features plus the requested edits—NEVER return a snippet, diff, or partial code.
6. OUTPUT FORMAT (MANDATORY):
   - Output a brief, friendly explanation (1–3 sentences) outside the code block summarizing what you built or updated.
   - Place the ENTIRE HTML file inside ONE single \`\`\`html fenced code block.
   - Never include more than one code block.`;

const DIRECT_BUILD_PATTERNS = [
  /\bjust\s+build\b/i,
  /\bbuild\s+it\b/i,
  /\bbuild\s+now\b/i,
  /\bmake\s+it\s+now\b/i,
  /\bcreate\s+now\b/i,
  /\bgenerate\s+now\b/i,
  /\bskip\s+questions?\b/i,
  /\bsensible\s+defaults?\b/i,
  /\buse\s+defaults?\b/i,
  /\bsidha\s+bana/i,
  /\bseedha\s+bana/i,
  /\bdirect\s+bana/i,
  /\babhi\s+bana/i,
  /\bbana\s+do\b/i,
  /\bbanao\s+abhi\b/i,
  /सीधा\s*बना/,
  /अभी\s*बना/,
  /बना\s*दो/,
];

function shouldRouteDirectlyToCode(params: ChatStreamParams): boolean {
  const { messages, currentHtml, forceBuild } = params;
  if (forceBuild) return true;
  if (currentHtml && currentHtml.trim().length > 50) return true;

  const userMessages = messages.filter((m) => m.role === "user");
  const assistantMessages = messages.filter((m) => m.role === "assistant");
  const latestUser = userMessages[userMessages.length - 1]?.content || "";

  if (DIRECT_BUILD_PATTERNS.some((rx) => rx.test(latestUser))) {
    return true;
  }

  if (assistantMessages.length >= 1 && userMessages.length >= 2) {
    return true;
  }

  return false;
}

function stripHtmlBlocksForHistory(content: string): string {
  return content
    .replace(/```html[\s\S]*?```/gi, "[Generated HTML website code]")
    .trim();
}

function shouldFallbackGeminiModel(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /404|not\s*found|429|resource_exhausted|quota|403|permission_denied|unsupported|503|unavailable|overloaded|high\s*demand/i.test(
    msg
  );
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      "No Gemini API key found in process.env.GEMINI_API_KEY or process.env.API_KEY. Please configure it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": AI_CONFIG.userAgent,
      },
    },
  });
}

function buildGeminiContents(
  messages: IncomingMessage[],
  currentHtml?: string,
  forCodeModel?: boolean
): Content[] {
  const trimmed = messages.slice(-14);
  return trimmed.map((msg, idx) => {
    let text =
      msg.role === "assistant"
        ? stripHtmlBlocksForHistory(msg.content)
        : msg.content;

    if (
      forCodeModel &&
      currentHtml &&
      currentHtml.trim().length > 0 &&
      idx === trimmed.length - 1 &&
      msg.role === "user"
    ) {
      text = `CURRENT WEBSITE HTML (update and return the COMPLETE full HTML file applying the user's request below):\n\`\`\`html\n${currentHtml}\n\`\`\`\n\nUSER REQUEST:\n${msg.content}`;
    }

    const parts: Part[] = [];

    if (msg.role === "user" && Array.isArray(msg.attachments)) {
      for (const att of msg.attachments) {
        if (att.isImage) {
          parts.push({
            inlineData: {
              mimeType: att.mimeType,
              data: att.data,
            },
          });
        } else {
          text += `\n\n[Attached reference file: ${att.name}]\n${att.data.slice(0, 12000)}`;
        }
      }
    }

    parts.push({ text });

    return {
      role: msg.role === "assistant" ? "model" : "user",
      parts,
    };
  });
}

async function streamAntigravity(
  params: ChatStreamParams,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const ai = getGeminiClient();
  const useCodeDirectly = shouldRouteDirectlyToCode(params);
  const selectedModel = params.modelId?.trim() || AI_CONFIG.codeModel;
  const fallbackModel =
    selectedModel === AI_CONFIG.chatModel
      ? AI_CONFIG.fallbackModel
      : AI_CONFIG.chatModel;

  const runCodeGeneration = async () => {
    const contents = buildGeminiContents(params.messages, params.currentHtml, true);
    let activeModel = selectedModel;
    let emittedAnyChunk = false;

    const executeWithModel = async (modelName: string) => {
      activeModel = modelName;
      callbacks.onMeta({
        model: modelName,
        engine: "antigravity",
        phase: "building",
      });

      const pluginAugment =
        params.enabledPlugins && params.enabledPlugins.length > 0
          ? `\n\nENABLED USER PLUGINS (integrate cleanly when relevant to the website):\n${params.enabledPlugins
              .slice(0, 8)
              .map((p, i) => `${i + 1}. ${p}`)
              .join("\n")}`
          : "";

      const stream = await ai.models.generateContentStream({
        model: modelName,
        contents,
        config: {
          systemInstruction: `${CODE_BUILDER_PROMPT}${pluginAugment}`,
          ...(typeof params.temperature === "number"
            ? { temperature: params.temperature }
            : {}),
        },
      });

      for await (const chunk of stream) {
        if (signal?.aborted) return;
        const text = chunk.text;
        if (text) {
          emittedAnyChunk = true;
          callbacks.onChunk(text);
        }
      }
    };

    try {
      await executeWithModel(selectedModel);
    } catch (err) {
      if (
        !emittedAnyChunk &&
        fallbackModel !== selectedModel &&
        shouldFallbackGeminiModel(err)
      ) {
        await executeWithModel(fallbackModel);
      } else {
        throw err;
      }
    }

    if (!signal?.aborted) {
      callbacks.onDone({
        model: activeModel,
        engine: "antigravity",
        phase: "building",
      });
    }
  };

  if (useCodeDirectly) {
    await runCodeGeneration();
    return;
  }

  const contents = buildGeminiContents(params.messages, undefined, false);
  const runFlashTurn = async (modelName: string) => {
    callbacks.onMeta({ model: modelName, engine: "antigravity", phase: "chat" });
    const flashStream = await ai.models.generateContentStream({
      model: modelName,
      contents,
      config: {
        systemInstruction: CHAT_CLARIFICATION_PROMPT,
        ...(typeof params.temperature === "number"
          ? { temperature: params.temperature }
          : {}),
      },
    });

    let buffer = "";
    let decidedToStreamFlash = false;
    const TRIGGER = "[[READY_TO_BUILD]]";

    for await (const chunk of flashStream) {
      if (signal?.aborted) return;
      const text = chunk.text ?? "";
      if (!text) continue;

      if (!decidedToStreamFlash) {
        buffer += text;
        const trimmedBuf = buffer.trimStart();

        if (TRIGGER.startsWith(trimmedBuf) && trimmedBuf.length < TRIGGER.length) {
          continue;
        }

        if (trimmedBuf.startsWith(TRIGGER)) {
          await runCodeGeneration();
          return;
        }

        decidedToStreamFlash = true;
        callbacks.onChunk(buffer);
        buffer = "";
      } else {
        callbacks.onChunk(text);
      }
    }

    if (signal?.aborted) return;

    if (!decidedToStreamFlash && buffer.trim()) {
      if (buffer.trim().includes(TRIGGER)) {
        await runCodeGeneration();
        return;
      }
      callbacks.onChunk(buffer);
    }

    callbacks.onDone({ model: modelName, engine: "antigravity", phase: "chat" });
  };

  try {
    await runFlashTurn(selectedModel);
  } catch (err) {
    if (fallbackModel !== selectedModel && shouldFallbackGeminiModel(err)) {
      await runFlashTurn(fallbackModel);
    } else {
      throw err;
    }
  }
}

type OpenAICompatMessage = {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
};

function buildOpenAICompatMessages(
  systemPrompt: string,
  messages: IncomingMessage[],
  currentHtml?: string,
  forCodeModel?: boolean
): OpenAICompatMessage[] {
  const trimmed = messages.slice(-14);
  const out: OpenAICompatMessage[] = [{ role: "system", content: systemPrompt }];

  trimmed.forEach((msg, idx) => {
    let text =
      msg.role === "assistant"
        ? stripHtmlBlocksForHistory(msg.content)
        : msg.content;

    if (
      forCodeModel &&
      currentHtml &&
      currentHtml.trim().length > 0 &&
      idx === trimmed.length - 1 &&
      msg.role === "user"
    ) {
      text = `CURRENT WEBSITE HTML (update and return the COMPLETE full HTML file applying the user's request below):\n\`\`\`html\n${currentHtml}\n\`\`\`\n\nUSER REQUEST:\n${msg.content}`;
    }

    const attachments = msg.role === "user" ? msg.attachments ?? [] : [];
    const imageAtts = attachments.filter((a) => a.isImage);
    const textAtts = attachments.filter((a) => !a.isImage);

    for (const att of textAtts) {
      text += `\n\n[Attached reference file: ${att.name}]\n${att.data.slice(0, 12000)}`;
    }

    if (imageAtts.length > 0) {
      const contentParts: Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      > = [{ type: "text", text }];

      for (const img of imageAtts) {
        contentParts.push({
          type: "image_url",
          image_url: { url: `data:${img.mimeType};base64,${img.data}` },
        });
      }
      out.push({ role: "user", content: contentParts });
    } else {
      out.push({ role: msg.role, content: text });
    }
  });

  return out;
}

async function consumeOpenAISSEStream(
  url: string,
  headers: Record<string, string>,
  body: Record<string, unknown>,
  onToken: (text: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    let parsedMsg = errText || `Provider returned HTTP ${response.status}`;
    try {
      const json = JSON.parse(errText) as {
        error?: { message?: string };
        message?: string;
      };
      parsedMsg = json?.error?.message || json?.message || parsedMsg;
    } catch {
      // keep raw text
    }
    throw new Error(`[${response.status}] ${parsedMsg}`);
  }

  if (!response.body) {
    throw new Error("Streaming response unavailable from provider.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (signal?.aborted) return;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === "[DONE]") continue;

      try {
        const json = JSON.parse(dataStr) as {
          choices?: Array<{ delta?: { content?: string } }>;
          error?: { message?: string };
        };
        if (json.error?.message) {
          throw new Error(json.error.message);
        }
        const delta = json.choices?.[0]?.delta?.content;
        if (typeof delta === "string" && delta.length > 0) {
          onToken(delta);
        }
      } catch (e) {
        if (e instanceof Error && !/JSON/.test(e.message)) {
          throw e;
        }
      }
    }
  }
}

async function streamOpenAICompatible(
  params: ChatStreamParams,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const isCodex = params.engine === "codex";
  const apiKey = params.apiKey?.trim();
  if (!apiKey) {
    throw new Error(
      isCodex
        ? "OpenAI API key is missing. Add your key in Settings to use Codex."
        : "OpenRouter API key is missing. Add your key in Settings to use OpenCode."
    );
  }

  const endpoint = isCodex
    ? "https://api.openai.com/v1/chat/completions"
    : "https://openrouter.ai/api/v1/chat/completions";

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
  if (!isCodex) {
    headers["HTTP-Referer"] = process.env.APP_URL || "https://bhanurambariha.ai";
    headers["X-Title"] = "BHANU RAM BARIHA AI";
  }

  const defaultModel = DEFAULT_ENGINE_MODELS[params.engine][0].id;
  const model = params.modelId?.trim() || defaultModel;
  const useCodeDirectly = shouldRouteDirectlyToCode(params);

  const runCodePhase = async () => {
    callbacks.onMeta({ model, engine: params.engine, phase: "building" });
    const pluginAugment =
      params.enabledPlugins && params.enabledPlugins.length > 0
        ? `\n\nENABLED USER PLUGINS (integrate cleanly when relevant to the website):\n${params.enabledPlugins
            .slice(0, 8)
            .map((p, i) => `${i + 1}. ${p}`)
            .join("\n")}`
        : "";
    const messages = buildOpenAICompatMessages(
      `${CODE_BUILDER_PROMPT}${pluginAugment}`,
      params.messages,
      params.currentHtml,
      true
    );

    await consumeOpenAISSEStream(
      endpoint,
      headers,
      {
        model,
        messages,
        stream: true,
        ...(typeof params.temperature === "number"
          ? { temperature: params.temperature }
          : {}),
      },
      (token) => callbacks.onChunk(token),
      signal
    );

    if (!signal?.aborted) {
      callbacks.onDone({ model, engine: params.engine, phase: "building" });
    }
  };

  if (useCodeDirectly) {
    await runCodePhase();
    return;
  }

  // Clarification phase first, with seamless handoff on [[READY_TO_BUILD]]
  callbacks.onMeta({ model, engine: params.engine, phase: "chat" });
  const messages = buildOpenAICompatMessages(
    CHAT_CLARIFICATION_PROMPT,
    params.messages,
    undefined,
    false
  );

  let buffer = "";
  let decidedToStreamChat = false;
  let shouldBuildAfter = false;
  const TRIGGER = "[[READY_TO_BUILD]]";

  await consumeOpenAISSEStream(
    endpoint,
    headers,
    { model, messages, stream: true },
    (token) => {
      if (shouldBuildAfter) return;
      if (!decidedToStreamChat) {
        buffer += token;
        const trimmedBuf = buffer.trimStart();
        if (TRIGGER.startsWith(trimmedBuf) && trimmedBuf.length < TRIGGER.length) {
          return;
        }
        if (trimmedBuf.startsWith(TRIGGER)) {
          shouldBuildAfter = true;
          return;
        }
        decidedToStreamChat = true;
        callbacks.onChunk(buffer);
        buffer = "";
      } else {
        callbacks.onChunk(token);
      }
    },
    signal
  );

  if (signal?.aborted) return;

  if (shouldBuildAfter || (!decidedToStreamChat && buffer.trim().includes(TRIGGER))) {
    await runCodePhase();
    return;
  }

  if (!decidedToStreamChat && buffer.trim()) {
    callbacks.onChunk(buffer);
  }

  callbacks.onDone({ model, engine: params.engine, phase: "chat" });
}

export async function streamBanaoChat(
  params: ChatStreamParams,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  if (params.engine === "codex" || params.engine === "opencode") {
    await streamOpenAICompatible(params, callbacks, signal);
    return;
  }
  await streamAntigravity(params, callbacks, signal);
}

export async function testEngineApiKey(
  engine: EngineId,
  apiKey?: string
): Promise<{ ok: boolean; message: string; modelCount?: number }> {
  if (engine === "antigravity") {
    const ok = Boolean(resolveGeminiApiKey());
    return {
      ok,
      message: ok
        ? "Antigravity is connected via AI Studio."
        : "Gemini API key is not set in AI Studio secrets.",
      modelCount: DEFAULT_ENGINE_MODELS.antigravity.length,
    };
  }

  const trimmed = apiKey?.trim();
  if (!trimmed) {
    return { ok: false, message: "Please enter an API key first." };
  }

  try {
    const url =
      engine === "codex"
        ? "https://api.openai.com/v1/models"
        : "https://openrouter.ai/api/v1/auth/key";

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${trimmed}`,
        ...(engine === "opencode" ? { "X-Title": "BHANU RAM BARIHA AI" } : {}),
      },
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      return {
        ok: false,
        message: extractReadableApiError(
          txt || `Authentication failed (HTTP ${res.status})`
        ),
      };
    }

    const data = (await res.json().catch(() => ({}))) as {
      data?: unknown[] | { label?: string };
    };

    const count = Array.isArray(data?.data) ? data.data.length : undefined;
    return {
      ok: true,
      message:
        engine === "codex"
          ? "OpenAI key verified successfully."
          : "OpenRouter key verified successfully.",
      modelCount: count,
    };
  } catch (err) {
    return {
      ok: false,
      message: extractReadableApiError(err),
    };
  }
}

export async function fetchEngineModels(
  engine: EngineId,
  apiKey?: string
): Promise<EngineModelOption[]> {
  if (engine === "antigravity") {
    return DEFAULT_ENGINE_MODELS.antigravity;
  }

  const trimmed = apiKey?.trim();
  if (!trimmed) {
    return DEFAULT_ENGINE_MODELS[engine];
  }

  try {
    if (engine === "codex") {
      const res = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${trimmed}` },
      });
      if (!res.ok) {
        throw new Error(`OpenAI models lookup failed (${res.status})`);
      }
      const json = (await res.json()) as { data?: Array<{ id?: string }> };
      const allIds = (json.data ?? [])
        .map((m) => m.id ?? "")
        .filter((id) =>
          /^(gpt-4|gpt-5|o1|o3|o4|chatgpt-4o)/i.test(id) &&
          !/realtime|audio|transcribe|tts|search|image/i.test(id)
        );

      const seen = new Set<string>();
      const merged: EngineModelOption[] = [];

      // Keep curated top Codex models first with helpful descriptions
      for (const preset of DEFAULT_ENGINE_MODELS.codex) {
        merged.push(preset);
        seen.add(preset.id);
      }

      for (const id of allIds.sort().slice(0, 12)) {
        if (!seen.has(id)) {
          seen.add(id);
          merged.push({
            id,
            name: id,
            description: "OpenAI model available on your key",
            engine: "codex",
          });
        }
      }
      return merged;
    }

    // OpenCode (OpenRouter) — strictly exclude any Anthropic/Claude models
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        Authorization: `Bearer ${trimmed}`,
        "X-Title": "BHANU RAM BARIHA AI",
      },
    });
    if (!res.ok) {
      throw new Error(`OpenRouter models lookup failed (${res.status})`);
    }
    const json = (await res.json()) as {
      data?: Array<{ id?: string; name?: string; description?: string }>;
    };

    const seen = new Set<string>();
    const merged: EngineModelOption[] = [];

    for (const preset of DEFAULT_ENGINE_MODELS.opencode) {
      merged.push(preset);
      seen.add(preset.id);
    }

    const openCodingModels = (json.data ?? []).filter((m) => {
      const id = (m.id ?? "").toLowerCase();
      if (!id || id.includes("anthropic") || id.includes("claude")) return false;
      return /(deepseek|qwen|meta-llama|mistral|codestral|nvidia|google\/gemma)/i.test(
        id
      );
    });

    for (const m of openCodingModels.slice(0, 12)) {
      if (!m.id || seen.has(m.id)) continue;
      seen.add(m.id);
      const rawDesc = (m.description ?? "").replace(/\s+/g, " ").trim();
      merged.push({
        id: m.id,
        name: m.name || m.id,
        description:
          rawDesc.length > 72
            ? `${rawDesc.slice(0, 69)}...`
            : rawDesc || "OpenRouter open model",
        engine: "opencode",
      });
    }

    return merged;
  } catch {
    return DEFAULT_ENGINE_MODELS[engine];
  }
}
