import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import type { PetCharacter, UILanguage } from "../types/project.ts";

interface PetMascotProps {
  enabled: boolean;
  character: PetCharacter;
  isThinking: boolean;
  celebrateNonce: number;
  language: UILanguage;
}

export function PetMascot({
  enabled,
  character,
  isThinking,
  celebrateNonce,
  language,
}: PetMascotProps) {
  const [celebrating, setCelebrating] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);

  useEffect(() => {
    if (celebrateNonce <= 0) return;
    setCelebrating(true);
    setBubbleText(
      language === "hi"
        ? "वाह! वेबसाइट तैयार है!"
        : language === "hinglish"
        ? "Wah! Website ready hai!"
        : "Woohoo! Website built!"
    );
    const timer = window.setTimeout(() => {
      setCelebrating(false);
      setBubbleText(null);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [celebrateNonce, language]);

  const handleTapPet = () => {
    const msgs =
      language === "hi"
        ? ["चलो कुछ बढ़िया बनाएं!", "मैं तैयार हूँ!", "BHANU RAM BARIHA AI ज़िंदाबाद!"]
        : language === "hinglish"
        ? ["Chalo kuch mast banate hain!", "Main ready hoon!", "BHANU RAM BARIHA AI rocks!"]
        : ["Let's build something cool!", "Ready to create!", "Looking sharp!"];
    setBubbleText(msgs[Math.floor(Math.random() * msgs.length)]);
    window.setTimeout(() => setBubbleText(null), 2200);
  };

  if (!enabled) return null;

  const statusBubble = isThinking
    ? language === "hi"
      ? "सोच रहा हूँ..."
      : language === "hinglish"
      ? "Soch raha hoon..."
      : "Thinking..."
    : bubbleText;

  return (
    <div className="fixed bottom-24 right-3 sm:right-5 z-20 pointer-events-none flex flex-col items-end gap-1.5">
      <AnimatePresence>
        {statusBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
            className="glass-raised rounded-2xl rounded-br-sm px-3 py-1.5 text-[11.5px] font-semibold text-[#1C1C1E] dark:text-white flex items-center gap-1.5 max-w-[190px]"
          >
            {celebrating && <Sparkles size={13} className="text-amber-400 shrink-0" />}
            <span className="truncate">{statusBubble}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleTapPet}
        aria-label={character === "robot" ? "BarihaBot mascot" : "Mochi cat mascot"}
        title={character === "robot" ? "BarihaBot" : "Mochi Cat"}
        animate={
          celebrating
            ? { y: [0, -18, 0, -12, 0], rotate: [0, -10, 10, -6, 0], scale: [1, 1.12, 1] }
            : isThinking
            ? { y: [0, -5, 0], rotate: [-3, 3, -3] }
            : { y: [0, -4, 0] }
        }
        transition={
          celebrating
            ? { duration: 1.1, repeat: 2 }
            : { duration: isThinking ? 1.2 : 3.2, repeat: Infinity, ease: "easeInOut" }
        }
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        className="pointer-events-auto relative h-14 w-14 rounded-2xl glass-raised flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/70"
      >
        {celebrating && (
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0], scale: [0.8, 1.4, 1.6] }}
            transition={{ duration: 0.9, repeat: 3 }}
            className="pointer-events-none absolute -inset-1 rounded-3xl border-2 border-amber-400/70"
          />
        )}

        {character === "robot" ? (
          <svg viewBox="0 0 64 64" className="h-11 w-11 drop-shadow-md">
            <defs>
              <linearGradient id="botHead" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93C5FD" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#1D4ED8" />
              </linearGradient>
            </defs>
            {/* Antenna */}
            <line x1="32" y1="13" x2="32" y2="6" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
            <circle cx="32" cy="5" r="3.5" fill={isThinking ? "#F59E0B" : celebrating ? "#34D399" : "#38BDF8"} />
            {/* 3D Robot Head */}
            <rect x="11" y="14" width="42" height="36" rx="14" fill="url(#botHead)" stroke="rgba(255,255,255,0.75)" strokeWidth="2" />
            {/* Visor Screen */}
            <rect x="17" y="23" width="30" height="17" rx="7" fill="#0F172A" />
            {/* Eyes */}
            {celebrating ? (
              <>
                <path d="M22 32 Q25 28 28 32" stroke="#34D399" strokeWidth="2.8" fill="none" strokeLinecap="round" />
                <path d="M36 32 Q39 28 42 32" stroke="#34D399" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="25" cy="31" r={isThinking ? "2.6" : "3.2"} fill="#38BDF8" />
                <circle cx="39" cy="31" r={isThinking ? "2.6" : "3.2"} fill="#38BDF8" />
                <circle cx="26" cy="30" r="1" fill="#FFFFFF" />
                <circle cx="40" cy="30" r="1" fill="#FFFFFF" />
              </>
            )}
            {/* Smile */}
            <path d="M27 44 Q32 47.5 37 44" stroke="rgba(255,255,255,0.9)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 64 64" className="h-11 w-11 drop-shadow-md">
            <defs>
              <linearGradient id="catFur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE68A" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            {/* Cat Ears */}
            <polygon points="14,24 18,9 29,18" fill="url(#catFur)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="50,24 46,9 35,18" fill="url(#catFur)" stroke="rgba(255,255,255,0.7)" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="17,21 20,13 26,18" fill="#FDA4AF" />
            <polygon points="47,21 44,13 38,18" fill="#FDA4AF" />
            {/* 3D Cat Head */}
            <ellipse cx="32" cy="35" rx="21" ry="18" fill="url(#catFur)" stroke="rgba(255,255,255,0.8)" strokeWidth="2" />
            {/* Eyes */}
            {celebrating ? (
              <>
                <path d="M21 34 Q24 30 27 34" stroke="#1E293B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <path d="M37 34 Q40 30 43 34" stroke="#1E293B" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="24" cy="33" r="3.1" fill="#1E293B" />
                <circle cx="40" cy="33" r="3.1" fill="#1E293B" />
                <circle cx="25" cy="32" r="1.1" fill="#FFFFFF" />
                <circle cx="41" cy="32" r="1.1" fill="#FFFFFF" />
              </>
            )}
            {/* Nose & Mouth */}
            <polygon points="30,38 34,38 32,40.5" fill="#F43F5E" />
            <path d="M28 42 Q30 44.5 32 41.5 Q34 44.5 36 42" stroke="#1E293B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* Whiskers */}
            <line x1="12" y1="36" x2="19" y2="37" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="12" y1="40" x2="19" y2="39.5" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="45" y1="37" x2="52" y2="36" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="45" y1="39.5" x2="52" y2="40" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
      </motion.button>
    </div>
  );
}
