import React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import type { TemplateItem, UILanguage } from "../types/project.ts";
import type { TranslationStrings } from "../i18n/translations.ts";
import { TEMPLATE_CATALOG } from "../data/templates.ts";
import { GlassButton, ProjectAvatar, Tilt3D } from "./GlassPrimitives.tsx";

interface TemplatesViewProps {
  language: UILanguage;
  onUseTemplate: (template: TemplateItem) => void;
  t: TranslationStrings;
}

export function TemplatesView({
  language,
  onUseTemplate,
  t,
}: TemplatesViewProps) {
  return (
    <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden glass-scroll px-3 sm:px-5 pb-6 pt-3">
      <div className="max-w-[1280px] mx-auto space-y-5">
        <div className="glass-surface rounded-[28px] p-5 sm:p-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1E] dark:text-white">
            {t.templatesPageTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            {t.templatesPageSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {TEMPLATE_CATALOG.map((tpl, idx) => (
            <motion.div
              key={tpl.id}
              initial={{ opacity: 0, scale: 0.84, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 20,
                mass: 1.12,
                delay: Math.min(idx * 0.05, 0.35),
              }}
            >
              <Tilt3D maxTilt={4} roundedClass="rounded-[28px]" className="h-full">
                <article className="glass-surface rounded-[28px] p-5 h-full flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3.5">
                      <ProjectAvatar
                        iconKey={tpl.iconKey}
                        gradient={tpl.gradient}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {language === "hi" ? tpl.categoryHi : tpl.categoryEn} ·{" "}
                          {tpl.isApp ? t.mobileAppType : t.websiteType}
                        </p>
                        <h2 className="text-base font-bold text-[#1C1C1E] dark:text-white leading-snug mt-0.5">
                          {language === "hi" ? tpl.titleHi : tpl.titleEn}
                        </h2>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {language === "hi" ? tpl.subtitleHi : tpl.subtitleEn}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-white/50 dark:border-white/10 flex justify-end">
                    <GlassButton
                      variant="primary"
                      size="sm"
                      onClick={() => onUseTemplate(tpl)}
                    >
                      <span>{t.useTemplate}</span>
                      <ArrowRight size={14} />
                    </GlassButton>
                  </div>
                </article>
              </Tilt3D>
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
