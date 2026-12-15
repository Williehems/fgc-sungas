import { useTranslations } from "next-intl";
import { googleCalendarUrl } from "@/lib/ics";

/**
 * "Add to calendar" pair for an event: a Google Calendar template link and a
 * download of the RFC 5545 feed served at `<url>/calendar` (Apple Calendar,
 * Outlook and anything else that opens .ics).
 *
 * Both are plain anchors, so they work before hydration and inside the cached
 * server render.
 */
export function AddToCalendar({
  title,
  description,
  location,
  start,
  end,
  url,
}: {
  title: string;
  description?: string;
  location?: string;
  /** ISO instant. */
  start: string;
  end?: string | null;
  /** Absolute URL of the event page (the .ics lives at `${url}/calendar`). */
  url: string;
}) {
  const t = useTranslations("events");
  const google = googleCalendarUrl({ title, description, location, start, end });

  const pill =
    "inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={google}
        target="_blank"
        rel="noopener noreferrer"
        className={pill}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        {t("googleCalendar")}
      </a>
      <a href={`${url}/calendar`} className={pill}>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        {t("downloadIcs")}
      </a>
    </div>
  );
}
