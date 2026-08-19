"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 900;

/** Counts up from 0 to `value` once it scrolls into view. Plain
 * requestAnimationFrame, no library -- mirrors reveal.jsx's IntersectionObserver
 * approach and skips straight to the final value for prefers-reduced-motion. */
export default function AnimatedStat({ value }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const target = Number(value) || 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setDisplay(target);
          return;
        }
        const start = performance.now();
        function tick(now) {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          const eased = 1 - (1 - progress) ** 3;
          setDisplay(Math.round(eased * target));
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display}</span>;
}
