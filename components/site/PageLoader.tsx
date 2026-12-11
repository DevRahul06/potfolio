"use client";

import { useEffect, useState, type ReactNode } from "react";

const SESSION_KEY = "portfolio-intro-seen";

export function PageLoader({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [animateIn, setAnimateIn] = useState(true);

  useEffect(() => {
    if (window.sessionStorage.getItem(SESSION_KEY)) {
      const timeout = window.setTimeout(() => {
        setVisible(false);
        setAnimateIn(false);
      }, 0);
      return () => window.clearTimeout(timeout);
    }

    const startedAt = performance.now();
    const duration = 1700;
    let frame = 0;

    const updateProgress = (now: number) => {
      const nextProgress = Math.min(100, Math.round(((now - startedAt) / duration) * 100));
      setProgress(nextProgress);
      if (nextProgress < 100) {
        frame = window.requestAnimationFrame(updateProgress);
      } else {
        window.sessionStorage.setItem(SESSION_KEY, "true");
        window.setTimeout(() => setVisible(false), 450);
      }
    };

    frame = window.requestAnimationFrame(updateProgress);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <div
        className={`site-page-content${visible ? " site-page-content--loading" : animateIn ? " site-page-content--ready" : " site-page-content--settled"}`}
        onAnimationEnd={() => setAnimateIn(false)}
      >
        {children}
      </div>
      {visible && (
        <div className="site-loader" role="status" aria-live="polite" aria-label={`Loading portfolio, ${progress}%`}>
          <div className="site-loader__brand" aria-hidden="true">P<span>.</span></div>
          <div className="site-loader__counter"><span>LOADING</span><strong>{String(progress).padStart(3, "0")}</strong><span>%</span></div>
          <div className="site-loader__track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
        </div>
      )}
    </>
  );
}
