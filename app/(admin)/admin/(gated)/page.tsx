import Link from "next/link";
import type { SVGProps } from "react";
import {
  countOpenSubmissions,
  listAllEvents,
  listAllMedia,
  listAuditLog,
  listRecords,
  listPictures,
  listTrashedEvents,
  listTrashedMedia,
  listTrashedRecords,
  listTrashedPictures,
} from "@/lib/queries";
import { pickLocale } from "@/lib/i18n-content";
import { sortUpcoming } from "@/lib/upcoming";
import { isEventFinished, normalizeEventStatus } from "@/lib/event-status";
import { badge, mediaBadge } from "@/lib/badge";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Admin Dashboard — FGC 8th Kadiri",
  description: "Manage church records, media recordings, and event calendar.",
};

function IconSvg(p: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...p}
    />
  );
}
const RecordsIcon = (p: SVGProps<SVGSVGElement>) => (
  <IconSvg {...p}>
    <path d="M14 3v4a1 1 0 0 0 1 1h4" />
    <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" />
  </IconSvg>
);
const MediaIcon = (p: SVGProps<SVGSVGElement>) => (
  <IconSvg {...p}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </IconSvg>
);
const EventsIcon = (p: SVGProps<SVGSVGElement>) => (
  <IconSvg {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M3 10h18M8 2v4M16 2v4" />
  </IconSvg>
);
const PinIcon = (p: SVGProps<SVGSVGElement>) => (
  <IconSvg {...p}>
    <path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </IconSvg>
);
const TrashIcon = (p: SVGProps<SVGSVGElement>) => (
  <IconSvg {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
  </IconSvg>
);

function fmtEventDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    });
  } catch {
    return iso;
  }
}

/**
 * The feed already shows the start date, so a same-day end only needs the
 * clock time. A different Lagos day keeps its date, so a row never implies the
 * wrong day.
 */
function fmtEventEnd(startIso: string, endIso: string): string {
  try {
    const end = new Date(endIso);
    if (Number.isNaN(end.getTime())) return endIso;
    const sameDay =
      new Date(startIso).toLocaleDateString("en-CA", {
        timeZone: "Africa/Lagos",
      }) ===
      end.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
    if (sameDay) {
      return end.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      });
    }
    return end.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    });
  } catch {
    return endIso;
  }
}

type Lifecycle = "cancelled" | "postponed";

const lifecyclePill: Record<Lifecycle, string> = {
  cancelled: "bg-brand-red/25 text-white ring-brand-red/40",
  postponed: "bg-brand-goldDark/25 text-white ring-brand-goldDark/40",
};

function LifecyclePill({ status }: { status: Lifecycle }) {
  return (
    <span
      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${lifecyclePill[status]}`}
    >
      {status === "cancelled" ? "Cancelled" : "Postponed"}
    </span>
  );
}

export default async function AdminHome() {
  const [
    records,
    media,
    events,
    pictures,
    trashedRecords,
    trashedMedia,
    trashedEvents,
    trashedPictures,
    openSubmissions,
    latestActivity,
  ] = await Promise.all([
    listRecords(),
    listAllMedia(),
    listAllEvents(),
    listPictures(),
    listTrashedRecords(),
    listTrashedMedia(),
    listTrashedEvents(),
    listTrashedPictures(),
    countOpenSubmissions(),
    listAuditLog({ limit: 1 }),
  ]);

  const trashTotal =
    trashedRecords.length +
    trashedMedia.length +
    trashedEvents.length +
    trashedPictures.length;
  const lastActivity = latestActivity[0];

  const sections = [
    {
      name: "Records",
      description: "Meeting minutes, pastor reports, and sermons.",
      href: "/admin/records",
      count: records.length,
      trashedCount: trashedRecords.length,
      accentColor: "border-l-brand-red",
      gradientClass: "admin-card-accent-red",
      badgeColor: "bg-brand-red/25 text-white",
    },
    {
      name: "Media",
      description: "Welcome messages, audio recordings, and voice notes.",
      href: "/admin/media",
      count: media.length,
      trashedCount: trashedMedia.length,
      accentColor: "border-l-brand-blue",
      gradientClass: "admin-card-accent-blue",
      badgeColor: "bg-brand-blue/25 text-white",
    },
    {
      name: "Events",
      description: "Church services, weekly vigils, and special programs.",
      href: "/admin/events",
      count: events.length,
      trashedCount: trashedEvents.length,
      accentColor: "border-l-brand-goldDark",
      gradientClass: "admin-card-accent-gold",
      badgeColor: "bg-brand-goldDark/25 text-white",
    },
    {
      name: "Pictures",
      description: "Gallery of uploaded photos, banners, and media assets.",
      href: "/admin/pictures",
      count: pictures.length,
      trashedCount: trashedPictures.length,
      accentColor: "border-l-brand-magenta",
      gradientClass: "admin-card-accent-magenta",
      badgeColor: "bg-brand-magentaDark/25 text-white",
    },
  ];

  const recentRecords = records.slice(0, 4);
  const recentMedia = media.slice(0, 4);
  // This is a force-dynamic server component, re-rendered per request, so
  // reading the clock here is intentional (not a client render-purity hazard).
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  // An event that is still running belongs in the feed until its end time.
  // sortUpcoming only knows about starts, so drop finished rows first.
  const upcomingEvents = sortUpcoming(
    events.filter((event) => !isEventFinished(event, now)),
    now,
    4,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-white/50 mb-2">
          Foursquare Gospel Church
        </p>
        <h1 className="text-[28px] font-bold tracking-tight text-white">
          8th Kadiri, Bariga
        </h1>
        <p className="mt-1.5 text-[15px] text-white/55 leading-relaxed max-w-xl">
          Manage records, media, events and the picture gallery for your church community.
        </p>
      </div>

      {/* Quick actions */}
      <div className="mb-10 flex flex-wrap items-center gap-2">
        {[
          { label: "New Record", href: "/admin/records/new", bg: "bg-accent hover:bg-accent/90", ring: "ring-accent/30" },
          { label: "New Media", href: "/admin/media/new", bg: "bg-brand-blue hover:bg-brand-blue/90", ring: "ring-brand-blue/30" },
          { label: "New Event", href: "/admin/events/new", bg: "bg-brand-goldDark hover:bg-brand-goldDark/90", ring: "ring-brand-goldDark/30" },
          { label: "Upload Picture", href: "/admin/pictures", bg: "bg-brand-magentaDark hover:bg-brand-magentaDark/90", ring: "ring-brand-magentaDark/30" },
        ].map((b) => (
          <Link
            key={b.label}
            href={b.href}
            className={`inline-flex items-center gap-1.5 rounded-xl ${b.bg} px-4 py-2.5 text-[13px] font-semibold text-white shadow-lg ${b.ring} ring-1 transition-all duration-150 hover:shadow-xl active:scale-[0.98] admin-btn-press`}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
            {b.label}
          </Link>
        ))}
      </div>

      {/* Needs attention: what is waiting on a person, not what exists. */}
      <div className="mb-10 grid gap-3 sm:grid-cols-3">
        <Link
          href="/admin/submissions"
          className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/[0.06] transition hover:bg-white/[0.06]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-white/55">Open messages</p>
            <span
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                openSubmissions > 0
                  ? "bg-brand-gold/25 text-white"
                  : "bg-white/[0.06] text-white/50"
              }`}
            >
              {openSubmissions === 0 ? "All clear" : "Inbox"}
            </span>
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
            {openSubmissions}
          </p>
          <p className="mt-1 text-[12px] text-white/50">
            Prayer requests, visitors and enquiries from the site
          </p>
        </Link>

        <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-white/55">In trash</p>
            <TrashIcon className="h-3.5 w-3.5 text-white/35" />
          </div>
          <p className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
            {trashTotal}
          </p>
          <p className="mt-1 text-[12px] text-white/50">
            Restorable until deleted for good
          </p>
        </div>

        <Link
          href="/admin/activity"
          className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/[0.06] transition hover:bg-white/[0.06]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-white/55">Activity log</p>
            <span aria-hidden className="text-white/35">
              &rarr;
            </span>
          </div>
          <p className="mt-1 text-[13px] font-medium text-white/85">
            {lastActivity
              ? `${lastActivity.action.replace("_", " ")} · ${lastActivity.table}`
              : "Nothing recorded yet"}
          </p>
          <p className="mt-1 text-[12px] text-white/50">
            Every create, delete and restore in the admin
          </p>
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {sections.map((s) => (
          <Link
            key={s.name}
            href={s.href}
            className={`admin-stagger-card admin-card-lift group relative overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/[0.06]`}
          >
            <div className={`absolute top-0 left-0 h-1 w-full ${s.gradientClass}`} />
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-medium text-white/55">{s.name}</p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
                    {s.count}
                  </p>
                </div>
                <span className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${s.badgeColor}`}>
                  {s.count === 1 ? "1 item" : `${s.count} items`}
                </span>
              </div>
              {s.trashedCount > 0 && (
                <div className="mt-3 flex items-center gap-1.5 text-[12px] text-white/50">
                  <TrashIcon className="h-3 w-3" />
                  {s.trashedCount} in trash
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Records */}
        <section className="admin-feed-section rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.06] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <RecordsIcon className="h-4 w-4 text-brand-red" />
              Recent Records
            </h3>
            {recentRecords.length > 0 && (
              <Link href="/admin/records" className="inline-flex min-h-[24px] items-center text-[13px] font-medium text-brand-red hover:underline">
                View all
              </Link>
            )}
          </div>
          {recentRecords.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                <RecordsIcon className="h-5 w-5 text-white/15" />
              </div>
              <p className="text-[13px] text-white/50">No records yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {recentRecords.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/records/${r.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.03] transition-colors"
                  >
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${badge[r.type]}`}>
                      {r.type}
                    </span>
                    <span className="flex-1 text-[13px] font-medium text-white/80 truncate">
                      {pickLocale(r.title, "en")}
                    </span>
                    <time className="shrink-0 text-[12px] text-white/50 tabular-nums">
                      {r.date}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Media */}
        <section className="admin-feed-section rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.06] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <MediaIcon className="h-4 w-4 text-brand-red" />
              Recent Media
            </h3>
            {recentMedia.length > 0 && (
              <Link href="/admin/media" className="inline-flex min-h-[24px] items-center text-[13px] font-medium text-brand-red hover:underline">
                View all
              </Link>
            )}
          </div>
          {recentMedia.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                <MediaIcon className="h-5 w-5 text-white/15" />
              </div>
              <p className="text-[13px] text-white/50">No media yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {recentMedia.map((m) => (
                <li key={m.id}>
                  <Link
                    href={`/admin/media/${m.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.03] transition-colors"
                  >
                    <span className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ${mediaBadge[m.category]}`}>
                      {m.category === "welcome_message" ? "Welcome" : "Recording"}
                    </span>
                    <span className="flex-1 text-[13px] font-medium text-white/80 truncate">
                      {pickLocale(m.title, "en")}
                    </span>
                    <time className="shrink-0 text-[12px] text-white/50 tabular-nums">
                      {m.date}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming Events */}
        <section className="admin-feed-section rounded-2xl bg-white/[0.03] ring-1 ring-white/[0.06] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <EventsIcon className="h-4 w-4 text-brand-red" />
              Upcoming
            </h3>
            {upcomingEvents.length > 0 && (
              <Link href="/admin/events" className="inline-flex min-h-[24px] items-center text-[13px] font-medium text-brand-red hover:underline">
                View all
              </Link>
            )}
          </div>
          {upcomingEvents.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                <EventsIcon className="h-5 w-5 text-white/15" />
              </div>
              <p className="text-[13px] text-white/50">No upcoming events</p>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.04]">
              {upcomingEvents.map((e) => {
                const status = normalizeEventStatus(e.status);
                return (
                  <li key={e.id}>
                    <Link
                      href={`/admin/events/${e.id}`}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.03] transition-colors"
                    >
                      <time className="shrink-0 text-[12px] font-semibold text-brand-red tabular-nums">
                        {fmtEventDate(e.event_date)}
                        {e.ends_at ? ` - ${fmtEventEnd(e.event_date, e.ends_at)}` : ""}
                      </time>
                      <span className="flex-1 text-[13px] font-medium text-white/80 truncate">
                        {pickLocale(e.title, "en")}
                      </span>
                      {status !== "scheduled" && <LifecyclePill status={status} />}
                      {e.location && (
                        <span className="shrink-0 text-[12px] text-white/50 flex items-center gap-1">
                          <PinIcon className="h-3 w-3" />
                          {e.location}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
