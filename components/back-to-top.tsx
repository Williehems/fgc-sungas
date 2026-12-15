"use client";

import { useEffect, useState } from "react";

// Fixed accent "back to top" arrow. Appears once the page is scrolled past a
// screenful; smooth-scrolls to the top (honouring the browser's reduced-motion
// preference automatically since it uses the CSS `scroll-behavior` set on
// <html>, but we also pass behavior explicitly). Sits bottom-left so it never
// collides with the bottom-right WhatsApp button.
//
// Hidden on phones: there is no side gutter at that width, so the floating
// circle sat on top of hymn lyrics and body text. A swipe (or the browser's own
// scroll-to-top) already covers the gesture on a small screen; from `sm` up the
// page has margins and the button never covers content.
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toTop = () => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      style={{ bottom: "max(1.5rem, calc(env(safe-area-inset-bottom) + 1rem))" }}
      className={`no-print fixed left-6 z-40 hidden h-11 w-11 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-all duration-300 hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
