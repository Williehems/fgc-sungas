import { missingTranslations } from "@/lib/i18n-content";
import type { Translatable } from "@/lib/i18n-content";

/**
 * Admin-only flag: "yo / pcm" pills for a title/body that is still
 * English-only. Renders nothing when every locale has text.
 */
export function TranslationBadges({
  fields,
  className = "",
}: {
  fields: Array<Translatable | null | undefined>;
  className?: string;
}) {
  const missing = missingTranslations(...fields);
  if (missing.length === 0) return null;

  return (
    <span
      title="English is saved; these translations are missing"
      className={`rounded-full bg-brand-gold/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-gold ring-1 ring-brand-gold/30 ${className}`}
    >
      Missing {missing.join(" / ")}
    </span>
  );
}
