import type { EngineId, ModelOption } from "../types/project.ts";

export interface EngineMeta {
  id: EngineId;
  label: string;
  providerLabel: string;
  gradient: string;
  requiresKey: boolean;
}

export const ENGINE_LIST: EngineMeta[] = [
  {
    id: "antigravity",
    label: "Antigravity",
    providerLabel: "Google Gemini",
    gradient: "from-sky-400 via-blue-500 to-indigo-600",
    requiresKey: false,
  },
  {
    id: "opencode",
    label: "OpenCode",
    providerLabel: "OpenRouter",
    gradient: "from-emerald-400 via-teal-500 to-cyan-600",
    requiresKey: true,
  },
  {
    id: "codex",
    label: "Codex",
    providerLabel: "OpenAI",
    gradient: "from-violet-400 via-indigo-500 to-blue-600",
    requiresKey: true,
  },
];

export const DEFAULT_MODELS_BY_ENGINE: Record<EngineId, ModelOption[]> = {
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

export function getEngineMeta(id: EngineId): EngineMeta {
  return ENGINE_LIST.find((e) => e.id === id) ?? ENGINE_LIST[0];
}

export function getDefaultModelId(engine: EngineId): string {
  return DEFAULT_MODELS_BY_ENGINE[engine][0].id;
}

export function getShortModelLabel(
  model: ModelOption | undefined,
  customName?: string
): string {
  if (customName && customName.trim()) return customName.trim();
  if (!model) return "Gemini Flash";
  if (model.id === "gemini-3.1-flash-lite") return "Gemini Flash";
  if (model.id === "gemini-4-hydrogen") return "Gemini Pro";
  return model.name;
}
