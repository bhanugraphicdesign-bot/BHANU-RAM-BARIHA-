import type { UILanguage } from "../types/project.ts";

export function getSpeechLangCode(language: UILanguage): string {
  if (language === "hi") return "hi-IN";
  if (language === "hinglish") return "en-IN";
  return "en-US";
}

export function speakJarvisReply(text: string, language: UILanguage): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const cleaned = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#*_`~$]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleaned.slice(0, 320));
    utterance.lang = getSpeechLangCode(language);
    utterance.rate = 1.02;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const targetPrefix = language === "hi" ? "hi" : "en";
    const match =
      voices.find((v) => v.lang.toLowerCase().startsWith(utterance.lang.toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
    if (match) utterance.voice = match;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors
  }
}

export function stopJarvisSpeech(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}
