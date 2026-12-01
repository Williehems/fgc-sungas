"use client";

import { useEffect } from "react";

// Hand-rolled scroll-reveal. A single module-level IntersectionObserver (not
// one per mounted <Reveal>) adds `.is-visible` to every `.reveal` element the
// first time it enters the viewport, then stops observing it (reveal-once).
// No animation dependency — the motion itself lives in globals.css and is
// gated behind `prefers-reduced-motion: no-preference`, so when a user
// prefers reduced motion the base `.reveal` state is neutral and this hook
// simply marks everything visible with no transition.
//
// Every mounted <Reveal> calls useReveal(), which previously created its own
// IntersectionObserver and re-queried the whole document — on a
// content-heavy page (a records grid, a tile grid) that's one redundant
// observer instance per item. Instead, the observer is created lazily once
// at module scope and reused; a ref count disconnects it only once the last
// <Reveal> on the page unmounts.
let sharedObserver: IntersectionObserver | null = null;
let mountedCount = 0;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      // threshold 0 on purpose. A single .reveal wrapper can be far taller than
      // the screen (the hymns list is roughly 96,000px), and a 0.1 ratio would
      // require 10 percent of that element to be visible at once, which never
      // happens, leaving the content stuck at opacity 0. The rootMargin still
      // delays the reveal until the element is 10 percent into the viewport.
      { rootMargin: "0px 0px -10% 0px", threshold: 0 },
    );
  }
  return sharedObserver;
}

export function useReveal() {
  useEffect(() => {
    mountedCount += 1;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"),
    );

    // No IntersectionObserver (very old browser) or reduced motion: reveal
    // all immediately so content is never trapped in the hidden base state.
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const observer = prefersReduced ? null : getSharedObserver();

    if (!observer) {
      nodes.forEach((node) => node.classList.add("is-visible"));
    } else {
      // Observing an already-observed target is a no-op per spec, so late
      // <Reveal> mounts on the same page can safely re-scan for newly
      // rendered `.reveal` nodes without double-animating earlier ones.
      nodes.forEach((node) => observer.observe(node));
    }

    return () => {
      mountedCount -= 1;
      if (mountedCount === 0 && sharedObserver) {
        sharedObserver.disconnect();
        sharedObserver = null;
      }
    };
  }, []);
}
