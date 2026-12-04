import type {
  AccentColorId,
  CustomPluginItem,
  HomeWidgetId,
  SlashCommandItem,
  ThemePreset,
} from "../types/project.ts";

export interface ThemePresetMeta {
  id: ThemePreset;
  name: string;
  subtitle: string;
  recommendedMode: "light" | "dark";
  previewBg: string;
  previewCard: string;
  previewAccent: string;
  previewText: string;
  previewOrbA: string;
  previewOrbB: string;
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: "liquid-glass",
    name: "Liquid Glass",
    subtitle: "Signature 3D frosted crystal glass",
    recommendedMode: "dark",
    previewBg: "linear-gradient(155deg, #0D162B 0%, #131B2E 58%, #10131C 100%)",
    previewCard: "rgba(44, 56, 84, 0.72)",
    previewAccent: "#5B8DEF",
    previewText: "#F2F5FA",
    previewOrbA: "#3B82F6",
    previewOrbB: "#8B5CF6",
  },
  {
    id: "nord",
    name: "Nord",
    subtitle: "Arctic slate blues & frosty polar mist",
    recommendedMode: "dark",
    previewBg: "linear-gradient(155deg, #2E3440 0%, #242933 60%, #1D222B 100%)",
    previewCard: "rgba(59, 66, 82, 0.74)",
    previewAccent: "#88C0D0",
    previewText: "#ECEFF4",
    previewOrbA: "#81A1C1",
    previewOrbB: "#88C0D0",
  },
  {
    id: "dracula",
    name: "Dracula",
    subtitle: "Deep nocturnal plum with vivid violet",
    recommendedMode: "dark",
    previewBg: "linear-gradient(155deg, #282A36 0%, #1F202A 60%, #191A22 100%)",
    previewCard: "rgba(68, 71, 90, 0.7)",
    previewAccent: "#BD93F9",
    previewText: "#F8F8F2",
    previewOrbA: "#BD93F9",
    previewOrbB: "#FF79C6",
  },
  {
    id: "ocean",
    name: "Ocean",
    subtitle: "Deep marine abyss & bioluminescent teal",
    recommendedMode: "dark",
    previewBg: "linear-gradient(155deg, #071E33 0%, #09263D 56%, #051626 100%)",
    previewCard: "rgba(18, 60, 92, 0.72)",
    previewAccent: "#38BDF8",
    previewText: "#E0F2FE",
    previewOrbA: "#0EA5E9",
    previewOrbB: "#14B8A6",
  },
  {
    id: "sunset",
    name: "Sunset",
    subtitle: "Warm twilight dusk with coral & amber",
    recommendedMode: "dark",
    previewBg: "linear-gradient(155deg, #281523 0%, #21121F 56%, #180E1A 100%)",
    previewCard: "rgba(74, 38, 58, 0.72)",
    previewAccent: "#FB7185",
    previewText: "#FFF1F2",
    previewOrbA: "#F97316",
    previewOrbB: "#EC4899",
  },
  {
    id: "pure-white",
    name: "Pure White",
    subtitle: "Crisp daylight studio porcelain glass",
    recommendedMode: "light",
    previewBg: "linear-gradient(180deg, #FFFFFF 0%, #F7F9FC 60%, #EFF3F9 100%)",
    previewCard: "rgba(255, 255, 255, 0.92)",
    previewAccent: "#2563EB",
    previewText: "#111827",
    previewOrbA: "#93C5FD",
    previewOrbB: "#CBD5E1",
  },
  {
    id: "amoled",
    name: "AMOLED Black",
    subtitle: "True OLED pitch black with obsidian glass",
    recommendedMode: "dark",
    previewBg: "linear-gradient(180deg, #000000 0%, #050608 65%, #000000 100%)",
    previewCard: "rgba(22, 24, 30, 0.85)",
    previewAccent: "#60A5FA",
    previewText: "#FFFFFF",
    previewOrbA: "#1D4ED8",
    previewOrbB: "#0F766E",
  },
];

export const ACCENT_COLORS: {
  id: AccentColorId;
  label: string;
  swatch: string;
  ring: string;
}[] = [
  { id: "blue", label: "Liquid Blue", swatch: "#4B86F0", ring: "rgba(59,130,246,0.55)" },
  { id: "indigo", label: "Indigo", swatch: "#6366F1", ring: "rgba(99,102,241,0.55)" },
  { id: "violet", label: "Violet", swatch: "#8B5CF6", ring: "rgba(139,92,246,0.55)" },
  { id: "emerald", label: "Emerald", swatch: "#10B981", ring: "rgba(16,185,129,0.55)" },
  { id: "rose", label: "Coral Rose", swatch: "#F43F5E", ring: "rgba(244,63,94,0.55)" },
  { id: "amber", label: "Amber Gold", swatch: "#F59E0B", ring: "rgba(245,158,11,0.55)" },
  { id: "cyan", label: "Ocean Cyan", swatch: "#06B6D4", ring: "rgba(6,182,212,0.55)" },
];

export const DEFAULT_HOME_WIDGETS: HomeWidgetId[] = [
  "greeting",
  "suggestions",
  "recentProjects",
  "templates",
  "usageMeter",
];

export const DEFAULT_PLUGINS: CustomPluginItem[] = [
  {
    id: "plugin-whatsapp",
    name: "WhatsApp button",
    description: "Floating green WhatsApp quick-chat button in bottom-right corner",
    instruction:
      "Include a sleek floating WhatsApp quick-chat action button in the bottom-right corner with tooltip and pre-filled inquiry message link.",
    enabled: true,
    builtIn: true,
  },
  {
    id: "plugin-razorpay",
    name: "Razorpay button",
    description: "Styled Pay Now checkout button with INR amount modal preview",
    instruction:
      "Include a Razorpay-styled 'Pay Now' UPI/Card checkout button that opens a realistic interactive payment summary modal.",
    enabled: false,
    builtIn: true,
  },
  {
    id: "plugin-maps",
    name: "Google Maps",
    description: "Interactive location card with directions & address pin",
    instruction:
      "Include a clean Google Maps location & directions section with address details, opening hours, and an interactive embedded map card.",
    enabled: true,
    builtIn: true,
  },
  {
    id: "plugin-contact",
    name: "Contact form",
    description: "Working inquiry form with validation and instant success toast",
    instruction:
      "Include a polished contact & inquiry form (Name, Phone/Email, Message) with JavaScript validation and an instant confirmation banner.",
    enabled: true,
    builtIn: true,
  },
  {
    id: "plugin-gallery",
    name: "Gallery",
    description: "Responsive photo showcase grid with interactive lightbox modal",
    instruction:
      "Include a responsive image showcase gallery with category filter buttons and a working full-screen lightbox viewer on click.",
    enabled: false,
    builtIn: true,
  },
];

export const DEFAULT_SLASH_COMMANDS: SlashCommandItem[] = [
  {
    id: "cmd-website",
    command: "/website",
    label: "Build Website",
    description: "Create a complete responsive multi-section business website",
    promptTemplate: "Build a modern responsive website for ",
    enabled: true,
  },
  {
    id: "cmd-app",
    command: "/app",
    label: "Mobile Web App",
    description: "Build a mobile-first PWA app with bottom tab navigation",
    promptTemplate:
      "Build a mobile-first PWA web app with bottom navigation tabs for ",
    enabled: true,
  },
  {
    id: "cmd-landing",
    command: "/landing",
    label: "Landing Page",
    description: "High-converting hero, features, pricing, and CTA landing page",
    promptTemplate:
      "Build a high-converting SaaS/product landing page with pricing and testimonials for ",
    enabled: true,
  },
  {
    id: "cmd-store",
    command: "/store",
    label: "Online Store",
    description: "E-commerce storefront with category filters and working cart",
    promptTemplate:
      "Build an online store website with product filters and a working shopping cart for ",
    enabled: true,
  },
  {
    id: "cmd-fix",
    command: "/fix",
    label: "Fix & Polish",
    description: "Fix layout, responsiveness, or JavaScript bugs in current site",
    promptTemplate:
      "Fix any layout, contrast, responsiveness, or JavaScript issues in the current website and polish it: ",
    enabled: true,
  },
  {
    id: "cmd-mobile",
    command: "/mobile",
    label: "Mobile Optimize",
    description: "Optimize layout, touch targets, and mobile menu for phones",
    promptTemplate:
      "Optimize the current website for mobile phones with thumb-friendly spacing and a smooth mobile drawer menu.",
    enabled: true,
  },
  {
    id: "cmd-seo",
    command: "/seo",
    label: "Add SEO & Meta",
    description: "Add OpenGraph tags, semantic headings, FAQ schema, and speed polish",
    promptTemplate:
      "Enhance the current website with complete SEO meta tags, OpenGraph tags, structured FAQ section, and accessible semantic markup.",
    enabled: true,
  },
  {
    id: "cmd-dark",
    command: "/dark",
    label: "Add Dark Mode",
    description: "Add a working Light / Dark theme toggle to the generated site",
    promptTemplate:
      "Add a sleek working Dark / Light mode toggle switch to the website header with balanced contrast in both themes.",
    enabled: true,
  },
];

export const BANAOAI_VERSION = "v1.0.0";

export const RELEASE_NOTES = [
  {
    version: "v1.0.0",
    date: "Current Release",
    highlights: [
      "Full 3D Liquid Glass Settings & Preferences with 7 live visual themes (Liquid Glass, Nord, Dracula, Ocean, Sunset, Pure White, AMOLED Black).",
      "Three AI engines supported side-by-side: Antigravity (Google Gemini), OpenCode (OpenRouter), and Codex (OpenAI).",
      "Interactive Slash Commands (/website, /app, /store, /dark, and more) plus Custom Plugins injected straight into generated sites.",
      "Auto Project Checkpoints with one-tap Restore, live Preview Console terminal, GitHub ZIP export, and installable PWA Bundle builder.",
      "Jarvis Web Speech voice assistant with Hindi, English & Hinglish support, plus optional 3D Robot & Cat companion pets.",
      "Data Loss Protection with 30-day Trash recovery and complete JSON / ZIP workspace backups.",
    ],
  },
];
