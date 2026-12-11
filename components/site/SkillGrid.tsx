"use client";

import { motion } from "framer-motion";
import { PortfolioImage } from "@/components/PortfolioImage";
import type { Skill } from "@/types";

export function SkillGrid({ skills }: { skills: Skill[] }) {
  return (
    <div className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((skill, index) => {
        const proficiency = Number(skill.proficiency);
        const hasProficiency = Number.isFinite(proficiency) && proficiency > 0;

        return (
          <motion.article
            key={skill._id}
            data-reveal="scale"
            whileHover={{ y: -3 }}
            className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 transition-colors hover:border-site-accent/30 hover:bg-white/[0.04] sm:p-5"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.06] bg-[#171815]">
                {skill.svg?.url ? (
                  <PortfolioImage src={skill.svg.url} alt={skill.title} className="h-7 w-7 object-contain" />
                ) : (
                  <span aria-hidden="true" className="font-space-grotesk-light text-lg font-bold text-site-accent">{skill.title.charAt(0)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="truncate font-poppins-semibold text-sm text-zinc-100">{skill.title}</h3>
                  <span className="font-space-grotesk-light text-xs tabular-nums text-zinc-500">
                    {hasProficiency ? `${Math.min(proficiency, 100)}%` : String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${hasProficiency ? Math.min(proficiency, 100) : 70}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: Math.min(index * 0.04, 0.24), ease: "easeOut" }}
                    className="h-full rounded-full bg-site-accent/80 transition-colors group-hover:bg-site-accent"
                  />
                </div>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
