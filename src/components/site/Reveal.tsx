"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Fades and lifts its children in once they scroll into view.
// The hidden state only applies after JavaScript has run (the `js` class),
// and motion is skipped for users who prefer reduced motion (see globals.css).
export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add("js");
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      // Old browsers: show immediately. The class is set on the element, since
      // the className prop never changes, so React will not overwrite it.
      el.classList.add("is-shown");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-shown" : ""} ${className}`}
      style={{ ["--delay" as string]: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
