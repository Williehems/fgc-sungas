import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { pickLocale } from "@/lib/i18n-content";
import { getEvent } from "@/lib/queries";
import { normalizeEventStatus } from "@/lib/event-status";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Event — FGC Admin",
  description: "Preview an event.",
};

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Admin is English-only: a same-day end repeats just the clock time. */
function fmtRange(startIso: string, endIso: string | null): string {
  const start = fmtDate(startIso);
  if (!endIso) return start;
  const sameDay =
    new Date(startIso).toLocaleDateString("en-CA", {
      timeZone: "Africa/Lagos",
    }) ===
    new Date(endIso).toLocaleDateString("en-CA", {
      timeZone: "Africa/Lagos",
    });
  const end = sameDay
    ? new Date(endIso).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : fmtDate(endIso);
  return `${start} - ${end}`;
}

export default async function AdminEventView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEvent(id);
  if (!event) {
    notFound();
    return null;
  }
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");
  const status = normalizeEventStatus(event.status);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/admin/events"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Events
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href={`/admin/events/${event.id}/edit`}
            className="text-white hover:text-brand-red"
          >
            edit
          </Link>
          <span className="text-white/50" aria-hidden>
            ·
          </span>
          <AdminDeleteConfirm
            action={`/admin/api/events/${event.id}/delete`}
            label="event"
            csrfToken={csrfToken}
          />
        </div>
      </header>

      {event.image_url && (
        <MediaFrame
          src={event.image_url}
          className="mb-6 overflow-hidden rounded-xl ring-1 ring-white/[0.06]"
          imgClassName="h-auto w-full object-cover"
          fallback="placeholder"
          placeholderLabel="This picture is missing from storage. Upload it again to show it here."
        />
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <time dateTime={event.event_date} className="font-accent italic text-white/70">
          {fmtRange(event.event_date, event.ends_at)}
        </time>
        {status !== "scheduled" && (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
              status === "cancelled"
                ? "bg-brand-red/25 text-white ring-brand-red/40"
                : "bg-brand-goldDark/25 text-white ring-brand-goldDark/40"
            }`}
          >
            {status === "cancelled" ? "Cancelled" : "Postponed"}
          </span>
        )}
        {event.location && (
          <span className="inline-flex items-center gap-1 text-white/70">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {event.location}
          </span>
        )}
      </div>

      <h1 className="mt-3 text-2xl font-display text-white">
        {pickLocale(event.title, "en")}
      </h1>

      {status !== "scheduled" && (
        <p className="mt-2 text-sm text-white/70">
          {event.status_note ||
            (status === "cancelled"
              ? "This event has been cancelled."
              : "A new date will be announced.")}
        </p>
      )}

      {event.description && pickLocale(event.description, "en") && (
        <div className="mt-4 text-white/80">
          <Markdown>{pickLocale(event.description, "en")}</Markdown>
        </div>
      )}
    </main>
  );
}
