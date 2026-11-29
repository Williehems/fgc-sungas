import type { MediaCategory, RecordType } from "@/lib/queries";

// One badge colour per record type, as literal Tailwind classes so the JIT
// compiler keeps them in the production build. Shared between the home page's
// latest-records preview strip and the records archive so a card reads the
// same in both lists (DRY — was previously duplicated verbatim).
export const badge: Record<RecordType, string> = {
  minutes: "bg-brand-blue/10 text-brand-blue ring-brand-blue/20",
  report: "bg-brand-gold/15 text-brand-goldDark ring-brand-gold/30",
  other: "bg-ink/[0.06] text-ink/60 ring-ink/10",
};

// Mirror for media: welcome messages and WhatsApp recordings get a distinct
// accent each so the media list is scannable.
export const mediaBadge: Record<MediaCategory, string> = {
  welcome_message: "bg-brand-blue/10 text-brand-blue ring-brand-blue/20",
  whatsapp_recording: "bg-brand-red/10 text-brand-red ring-brand-red/20",
};
