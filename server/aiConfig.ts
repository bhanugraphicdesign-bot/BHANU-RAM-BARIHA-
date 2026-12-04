/**
 * Centralized AI engine & model configuration for BHANU RAM BARIHA AI.
 * Supports Antigravity (Google Gemini), OpenCode (OpenRouter), and Codex (OpenAI).
 */
export type EngineId = "antigravity" | "opencode" | "codex";

export interface EngineModelOption {
  id: string;
  name: string;
  description: string;
  engine: EngineId;
  recommended?: boolean;
}

export const AI_CONFIG: {
  readonly chatModel: string;
  readonly codeModel: string;
  readonly fallbackModel: string;
  readonly userAgent: string;
} = {
  chatModel: "gemini-3.1-flash-lite",
  codeModel: "gemini-3.1-flash-lite",
  fallbackModel: "gemini-4-hydrogen",
  userAgent: "aistudio-build",
};

export const DEFAULT_ENGINE_MODELS: Record<EngineId, EngineModelOption[]> = {
  antigravity: [
    {
      id: "gemini-3.1-flash-lite",
      name: "Default (recommended)",
      description: "Gemini Flash · fast for everyday builds",
      engine: "antigravity",
      recommended: true,
    },
    {
      id: "gemini-4-hydrogen",
      name: "Gemini Pro",
      description: "Best for complex websites and apps",
      engine: "antigravity",
    },
  ],
  opencode: [
    {
      id: "deepseek/deepseek-chat-v3-0324",
      name: "DeepSeek V3",
      description: "Top open-weight coder for clean HTML, CSS & JS",
      engine: "opencode",
      recommended: true,
    },
    {
      id: "qwen/qwen-2.5-coder-32b-instruct",
      name: "Qwen 2.5 Coder 32B",
      description: "Specialized frontend & responsive UI builder",
      engine: "opencode",
    },
    {
      id: "meta-llama/llama-3.3-70b-instruct",
      name: "Llama 3.3 70B",
      description: "Fast open model for Hindi, Hinglish & English",
      engine: "opencode",
    },
    {
      id: "deepseek/deepseek-r1",
      name: "DeepSeek R1",
      description: "Deep reasoning model for interactive web apps",
      engine: "opencode",
    },
  ],
  codex: [
    {
      id: "gpt-4.1-mini",
      name: "GPT-4.1 Mini",
      description: "Fast and sharp for responsive websites and quick edits",
      engine: "codex",
      recommended: true,
    },
    {
      id: "gpt-4.1",
      name: "GPT-4.1",
      description: "Best OpenAI model for complex websites and apps",
      engine: "codex",
    },
    {
      id: "gpt-4o",
      name: "GPT-4o",
      description: "Strong multimodal vision for image-to-website builds",
      engine: "codex",
    },
    {
      id: "o4-mini",
      name: "o4-mini",
      description: "Reasoning model for interactive logic and web apps",
      engine: "codex",
    },
  ],
};

export function resolveGeminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY") return undefined;
  return key.trim();
}

export function extractReadableApiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const outer = JSON.parse(raw) as {
      error?: { message?: string; code?: number };
      message?: string;
    };
    const innerRaw = outer?.error?.message || outer?.message;
    if (typeof innerRaw === "string") {
      try {
        const inner = JSON.parse(innerRaw) as {
          error?: { message?: string; status?: string; code?: number };
        };
        if (inner?.error?.message) {
          const code = inner.error.code ? `[${inner.error.code}] ` : "";
          return `${code}${inner.error.message}`;
        }
      } catch {
        return innerRaw;
      }
    }
  } catch {
    // Not JSON; return raw string cleanly
  }
  return raw;
}
