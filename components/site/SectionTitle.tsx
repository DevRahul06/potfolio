import type { ReactNode } from "react";

type SectionEyebrowProps = { children: ReactNode; className?: string };

export function SectionEyebrow({ children, className = "" }: SectionEyebrowProps) {
  return (
    <div data-reveal className={`mb-5 flex items-center gap-3 ${className}`}>
      <span aria-hidden="true" className="h-px w-8 shrink-0 bg-site-accent" />
      <span className="font-poppins-semibold text-[10px] uppercase tracking-[0.18em] text-site-accent">
        {children}
      </span>
    </div>
  );
}

export const siteSectionTitleClass =
  "font-space-grotesk-light text-[clamp(34px,5vw,60px)] font-bold leading-[1.02] tracking-[-0.045em] text-white";

export const sitePageTitleClass =
  "font-space-grotesk-light text-[clamp(48px,8vw,96px)] font-bold leading-[0.94] tracking-[-0.045em] text-white";
