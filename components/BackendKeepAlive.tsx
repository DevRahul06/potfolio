"use client";

import { useEffect } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ??
  "https://blog-backend-srur.onrender.com/api/v1";
const KEEP_ALIVE_URL = `${API_BASE.replace(/\/$/, "")}/user/me/portfolio`;
const KEEP_ALIVE_INTERVAL = 3 * 60 * 1000;

export function BackendKeepAlive() {
  useEffect(() => {
    let inFlight = false;

    const ping = async () => {
      if (inFlight || document.visibilityState !== "visible") return;

      inFlight = true;
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 10_000);

      try {
        await fetch(KEEP_ALIVE_URL, {
          method: "GET",
          cache: "no-store",
          credentials: "omit",
          signal: controller.signal,
        });
      } catch {
        // A failed keep-alive ping should never interrupt the site's UI.
      } finally {
        window.clearTimeout(timeout);
        inFlight = false;
      }
    };

    void ping();
    const interval = window.setInterval(() => void ping(), KEEP_ALIVE_INTERVAL);
    document.addEventListener("visibilitychange", ping);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  return null;
}
