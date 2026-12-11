"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTrackPageViewMutation } from "@/store/api/portfolioApi";

const VISITOR_ID_KEY = "portfolio-analytics-visitor";

function getSessionVisitorId() {
  try {
    const existingId = window.sessionStorage.getItem(VISITOR_ID_KEY);
    if (existingId) return existingId;

    const visitorId = typeof window.crypto?.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    window.sessionStorage.setItem(VISITOR_ID_KEY, visitorId);
    return visitorId;
  } catch {
    // Page views still count when browser storage is disabled; only unique
    // session counts become unavailable for that visitor.
    return undefined;
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);
  const [trackPageView] = useTrackPageViewMutation();

  useEffect(() => {
    if (!pathname || lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    void trackPageView({
      path: pathname,
      visitorId: getSessionVisitorId(),
      referrer: document.referrer || undefined,
    }).unwrap().catch(() => {
      // Analytics must never interrupt navigation or show errors to visitors.
    });
  }, [pathname, trackPageView]);

  return null;
}
