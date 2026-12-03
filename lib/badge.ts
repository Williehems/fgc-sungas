import type { MediaCategory, RecordType } from "@/lib/queries";

// One badge colour per record type, as literal Tailwind classes so the JIT
// compiler keeps them in the production build. Shared between the home page's
// latest-records preview strip and the records archive so a card reads the
// same in both lists (DRY — was previously duplicated verbatim).
export const badge: Record<RecordType, string> = {
  minutes:
    "bg-brand-blue/10 text-brand-blue ring-brand-blue/20 dark:bg-brand-blue/25 dark:text-white dark:ring-white/10",
  report:
    "bg-brand-gold/15 text-brand-goldDark ring-brand-gold/30 dark:bg-brand-goldDark/25 dark:text-white dark:ring-white/10",
  other:
    "bg-ink/[0.06] text-ink/60 ring-ink/10 dark:bg-white/10 dark:text-white dark:ring-white/10",
};

// Mirror for media: welcome messages and WhatsApp recordings get a distinct
// accent each so the media list is scannable.
export const mediaBadge: Record<MediaCategory, string> = {
  welcome_message:
    "bg-brand-blue/10 text-brand-blue ring-brand-blue/20 dark:bg-brand-blue/25 dark:text-white dark:ring-white/10",
  whatsapp_recording:
    "bg-brand-red/10 text-brand-red ring-brand-red/20 dark:bg-brand-red/25 dark:text-white dark:ring-white/10",
};
