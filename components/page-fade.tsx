"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";

// Re-keys the content by the locale-stripped pathname so every route change (and
// locale switch) remounts the content, retriggering globals.css's `.fade-in`
// keyframe instead of hard-cutting straight to the new page. `.fade-in` is
// already gated behind `prefers-reduced-motion: no-preference`, so this adds
// no motion for a user who has asked for less of it.
//
// It also moves focus to the new content after navigation: in a client-side
// transition the only thing that changes is the DOM below a persistent header,
// so without this a keyboard/screen-reader user is left on the nav link they
// clicked with no announcement that the page changed.
export function PageFade({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const main = document.getElementById("main-content");
    main?.focus({ preventScroll: false });
  }, [pathname]);

  return (
    <div key={pathname} ref={ref} className="fade-in">
      {children}
    </div>
  );
}
