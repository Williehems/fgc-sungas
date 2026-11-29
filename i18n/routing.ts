import { defineRouting } from "next-intl/routing";

// English is the default and the fallback for any missing yo/pcm content.
export const routing = defineRouting({
  locales: ["en", "yo", "pcm"],
  defaultLocale: "en",
});

export type Locale = (typeof routing.locales)[number];
