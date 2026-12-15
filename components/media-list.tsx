import type { Locale } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { AudioPlayer } from "@/components/audio-player";
import { Markdown } from "@/components/markdown";
import { formatDay } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import type { MediaRow } from "@/lib/queries";

// Welcome Messages and Thursday Bible Study are the same shape of thing: a
// dated item with a title, an optional recording and an optional body. One
// component, one accent colour per page, so the two pages cannot drift apart.
//
// Styled to the reference theme's sermon-card idiom: an opaque white card with
// an accent top rule, a media-type icon row (audio / written), a Playfair
// italic date meta line and a heavy Poppins title.
export async function MediaList({
  items,
  locale,
  accent,
}: {
  items: MediaRow[];
  locale: Locale;
  /** Full Tailwind background class for the card's top rule, e.g. "bg-brand-gold". */
  accent: string;
}) {
  const t = await getTranslations({ locale, namespace: "reading" });

  return (
    <ul className="space-y-5">
      {items.map((item) => {
        const description = pickLocale(item.description, locale);
        const transcript = item.transcript
          ? pickLocale(item.transcript, locale)
          : "";

        return (
          <li
            key={item.id}
            className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-ink/5 ring-1 ring-ink/10"
          >
            <div className={`h-1 ${accent}`} aria-hidden />

            <div className="p-5 sm:p-6">
              {/* Media-type icons, mirroring the reference cards' small glyph
                  row above the title. */}
              <div className="flex items-center gap-3 text-ink/70">
                {item.media_url ? (
                  <AudioGlyph className="h-4 w-4" />
                ) : null}
                {description || transcript ? (
                  <DocGlyph className="h-4 w-4" />
                ) : null}
                <time
                  dateTime={item.date}
                  className="font-accent text-sm italic text-ink/70"
                >
                  {formatDay(item.date, locale)}
                </time>
              </div>

              <h2 className="display mt-2 text-balance text-xl leading-snug text-ink">
                {pickLocale(item.title, locale)}
              </h2>

              {item.media_url ? (
                <AudioPlayer src={item.media_url} className="mt-4" />
              ) : null}

              {description ? (
                <div className="mt-1">
                  <Markdown>{description}</Markdown>
                </div>
              ) : null}

              {transcript ? (
                <details className="mt-4 rounded-xl border border-ink/10 bg-cloud/40 p-3">
                  <summary className="cursor-pointer text-sm font-medium text-ink/80 marker:text-accent">
                    {t("transcript")}
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/70">
                    {transcript}
                  </p>
                </details>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function AudioGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M3 10v4h4l5 5V5L7 10H3z" />
      <path d="M16 8a5 5 0 0 1 0 8" />
    </svg>
  );
}

function DocGlyph({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}
