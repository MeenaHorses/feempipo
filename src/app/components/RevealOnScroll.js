"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Slow, one-time reveal: content starts invisible and drifts up into place
 * when it enters the viewport (or on load, if it is already on screen).
 *
 * The motion lives in `.reveal` / `.reveal-in` in `globals.css` (opacity +
 * transform only, strong ease-out, reduced-motion = gentle fade). `delayMs`
 * staggers siblings.
 */
export default function RevealOnScroll({ children, className = "", delayMs = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    // threshold 0: very tall blocks (legal pages) still trigger as soon as their
    // top edge is 10% inside the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal${shown ? " reveal-in" : ""} ${className}`.trim()}
      style={delayMs ? { "--reveal-delay": `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}
