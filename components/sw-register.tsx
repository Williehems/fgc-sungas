"use client";

import { useEffect } from "react";

/**
 * Registers the service worker (public/sw.js) so the site is installable and
 * an already-opened page survives going offline. Production only: in dev the
 * cache would hide edits. Renders nothing.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Registration is a progressive enhancement; the site works without it.
    });
  }, []);

  return null;
}
