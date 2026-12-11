"use client";

import { useEffect, useRef } from "react";

export function CustomCursor() {
  const dotRef   = useRef<HTMLDivElement>(null);
  const ringRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot  = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;
    let hasPointer = false;
    let raf: number;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!hasPointer) {
        hasPointer = true;
        ringX = mouseX;
        ringY = mouseY;
        ring.style.opacity = "1";
      }
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      // Keep a small, smooth trail without letting the outline drift far behind.
      ringX = lerp(ringX, mouseX, 0.32);
      ringY = lerp(ringY, mouseY, 0.32);
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(animate);
    };

    const onEnter = () => ring.classList.add("h-12", "w-12", "opacity-40");
    const onLeave = () => ring.classList.remove("h-12", "w-12", "opacity-40");

    document.addEventListener("mousemove", onMove);
    document.querySelectorAll("a, button, [data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    });

    raf = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      {/* Dot — snaps immediately */}
      <div
        ref={dotRef}
        className="site-custom-cursor pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-white mix-blend-difference transition-transform duration-[0ms]"
      />
      {/* Ring — lags behind for trail effect */}
      <div
        ref={ringRef}
        className="site-custom-cursor pointer-events-none fixed left-0 top-0 z-[9998] h-8 w-8 rounded-full border border-white/40 opacity-0 mix-blend-difference transition-[width,height,opacity] duration-200"
      />
    </>
  );
}
