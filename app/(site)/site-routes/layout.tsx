// app/(site)/layout.tsx
//
// Wraps ALL public portfolio pages in:
//   1. .site-layout  → activates portfolio CSS variable scope (--site-* vars)
//      This completely isolates the public site from shadcn tokens in the admin.
//   2. CustomCursor, SiteNavbar, SiteFooter

import type { Metadata } from "next";
import { SiteNavbar } from "@/components/site/Navbar";
import { SiteFooter } from "@/components/site/Footer";
import { CustomCursor } from "@/components/site/CustomCursor";
import { PageLoader } from "@/components/site/PageLoader";
import { PageViewTracker } from "@/components/site/PageViewTracker";
import { MotionConfig } from "framer-motion";

export const metadata: Metadata = {
  title: { default: "Portfolio", template: "%s — Portfolio" },
  description:
    "Full-Stack Developer crafting high-performance digital experiences",
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // site-layout → portfolio CSS vars scoped here, no shadcn conflict
    <MotionConfig reducedMotion="user">
      <>
        <PageViewTracker />
        <PageLoader>
          <div className="site-layout min-h-screen">
            <SiteNavbar />
            <main>{children}</main>
            <SiteFooter />
          </div>
        </PageLoader>
        <CustomCursor />
      </>
    </MotionConfig>
  );
}
