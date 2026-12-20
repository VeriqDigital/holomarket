"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function FilterPanel({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const resize = () => {
      if (panel.current) panel.current.open = media.matches;
    };
    resize();
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  return (
    <details ref={panel} className="filter-panel" open>
      <summary>
        Refine selection <span aria-hidden="true">±</span>
      </summary>
      {children}
    </details>
  );
}
