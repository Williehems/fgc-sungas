import type { Translatable } from "@/lib/i18n-content";

// Static hymn collection, rendered on /hymns.
//
// Empty at launch by design (a friendly empty state shows until Williams adds
// hymns). Same pattern as lib/leadership.ts and lib/tenets.ts: add entries here,
// no schema change and no migration. `number` is the optional hymnal number;
// `title` and `lyrics` are translatable (English required; yo/pcm optional and
// fall back to English via pickLocale). `lyrics` is markdown (rendered via
// components/markdown.tsx) — use blank lines between verses.
export type Hymn = {
  number?: number;
  title: Translatable;
  lyrics: Translatable;
};

export const hymns: Hymn[] = [];
