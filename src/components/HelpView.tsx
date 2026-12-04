import React from "react";
import { motion } from "motion/react";
import type { UILanguage } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { Tilt3D } from "./GlassPrimitives.tsx";

interface HelpViewProps {
  language: UILanguage;
  t: TranslationStrings;
}

export function HelpView({ language, t }: HelpViewProps) {
  const tips =
    language === "hi"
      ? [
          {
            title: "01. चैट से वेबसाइट या ऐप बनाएं",
            body: "हिन्दी, हिंग्लिश या अंग्रेज़ी में लिखें। BHANU RAM BARIHA AI 3 छोटे सवाल पूछेगा, या आप सीधा \"सीधा बनाओ\" दबाकर तुरंत वेबसाइट बनवा सकते हैं।",
          },
          {
            title: "02. लोगो, स्क्रीनशॉट और वॉइस टाइपिंग",
            body: "इनपुट बॉक्स में \"+\" बटन से अपना लोगो या रेफ़रेंस फ़ोटो जोड़ें, और माइक बटन से हिन्दी या अंग्रेज़ी में बोलकर टाइप करें।",
          },
          {
            title: "03. तीन AI इंजन (Antigravity, OpenCode, Codex)",
            body: "Antigravity (Gemini) बिना किसी सेटअप के तुरंत चलता है। Codex (OpenAI) या OpenCode (OpenRouter) के लिए सेटिंग्स में अपनी API key जोड़कर टेस्ट करें।",
          },
          {
            title: "04. एडिट, अनडू और HTML डाउनलोड",
            body: "\"Header blue karo\" या \"contact form add karo\" लिखकर वेबसाइट अपडेट करें। हर वर्ज़न सेव रहता है और आप एक क्लिक में सिंगल-फ़ाइल HTML डाउनलोड कर सकते हैं।",
          },
        ]
      : [
          {
            title: "01. Build from conversation",
            body: "Describe any website or mobile web app in Hindi, Hinglish, or English. Answer up to 3 short questions or tap \"Just Build\" to generate immediately.",
          },
          {
            title: "02. Attach logos, screenshots & voice type",
            body: "Tap \"+\" in the chat bar to attach brand logos, layout screenshots, or reference files, and use the mic button to dictate in Hindi or English.",
          },
          {
            title: "03. Switch between Antigravity, OpenCode & Codex",
            body: "Antigravity (Google Gemini) works immediately. Add your OpenAI or OpenRouter key in Settings to unlock Codex and OpenCode, and tap the model pill to pick any model.",
          },
          {
            title: "04. Live preview, Undo/Redo & export",
            body: "Use the floating arrow on the right edge to open Preview/Code, test Desktop/Tablet/Mobile sizes, Undo/Redo versions, and download a standalone HTML file.",
          },
        ];

  return (
    <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-3 sm:px-5 pb-8 pt-3">
      <div className="max-w-[960px] mx-auto space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="glass-surface rounded-[28px] p-5 sm:p-6"
        >
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            {t.helpPageTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t.helpPageSubtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.map((tip, idx) => (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, scale: 0.9, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 22,
                delay: idx * 0.05,
              }}
            >
              <Tilt3D maxTilt={4} roundedClass="rounded-[28px]" className="h-full">
                <article className="glass-surface rounded-[28px] p-5 h-full space-y-2">
                  <h2 className="text-base font-bold text-[#1C1C1E] dark:text-white">
                    {tip.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tip.body}
                  </p>
                </article>
              </Tilt3D>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
