import type { Translatable } from "@/lib/i18n-content";

// Static leadership roster, rendered on the About page.
//
// Empty at launch by design (bios/photos are a deferred, non-blocking item).
// When bios arrive, add entries here — no schema change, no migration. `role`
// and `bio` are translatable (English required; yo/pcm optional and fall back
// to English via pickLocale). `photo` is an optional path under /public.
export type Leader = {
  name: string;
  role: Translatable;
  bio: Translatable;
  photo?: string;
};

export const leadership: Leader[] = [];
