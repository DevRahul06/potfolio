// hooks/useScrollReveal.ts
"use client";

import { useEffect, useRef } from "react";

// Lightweight scroll reveal using IntersectionObserver.
// Call on any container — children with data-reveal get animated in.
// GSAP ScrollTrigger is imported lazily only in components that need it.

export function useScrollReveal(options?: { threshold?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const threshold = options?.threshold ?? 0.15;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold }
    );

    const targets = el.querySelectorAll("[data-reveal]");
    targets.forEach((t) => observer.observe(t));

    // Also observe the element itself
    observer.observe(el);

    return () => observer.disconnect();
  }, [threshold]);

  return ref;
}
