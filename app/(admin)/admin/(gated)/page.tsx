import Link from "next/link";
import type { SVGProps } from "react";
import {
  listAllEvents,
  listAllMedia,
  listRecords,
  listPictures,
  listTrashedEvents,
  listTrashedMedia,
  listTrashedRecords,
  listTrashedPictures,
} from "@/lib/queries";
import { pickLocale } from "@/lib/i18n-content";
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
    });
  } catch {
    return iso;
  }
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
  ] = await Promise.all([
    listRecords(),
    listAllMedia(),
    listAllEvents(),
    listPictures(),
    listTrashedRecords(),
    listTrashedMedia(),
    listTrashedEvents(),
    listTrashedPictures(),
  ]);

  const sections = [
    {
      name: "Records",
      description: "Meeting minutes, pastor reports, and sermons.",
      href: "/admin/records",
      count: records.length,
      trashedCount: trashedRecords.length,
      accentColor: "border-l-brand-red",
      badgeColor: "bg-brand-red/10 text-brand-red",
    },
    {
      name: "Media",
      description: "Welcome messages, audio recordings, and voice notes.",
      href: "/admin/media",
      count: media.length,
      trashedCount: trashedMedia.length,
      accentColor: "border-l-brand-blue",
      badgeColor: "bg-brand-blue/10 text-brand-blue",
    },
    {
      name: "Events",
      description: "Church services, weekly vigils, and special programs.",
      href: "/admin/events",
      count: events.length,
      trashedCount: trashedEvents.length,
      accentColor: "border-l-brand-goldDark",
      badgeColor: "bg-brand-goldDark/10 text-brand-goldDark",
    },
    {
      name: "Pictures",
      description: "Gallery of uploaded photos, banners, and media assets.",
      href: "/admin/pictures",
      count: pictures.length,
      trashedCount: trashedPictures.length,
      accentColor: "border-l-brand-magenta",
      badgeColor: "bg-brand-magenta/10 text-brand-magenta",
    },
  ];

  const recentRecords = records.slice(0, 4);
  const recentMedia = media.slice(0, 4);
  // This is a force-dynamic server component, re-rendered per request, so
  // reading the clock here is intentional (not a client render-purity hazard).
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const upcomingEvents = events
    .filter((e) => new Date(e.event_date).getTime() >= now)
    .slice(0, 4);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Welcome Banner */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display text-ink font-semibold">
            Dashboard
          </h1>
          <p className="text-sm text-ink/65 mt-1">
            Foursquare Gospel Church, 8th Kadiri, Bariga — Content Management
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/records/new"
            className="inline-flex items-center rounded-lg bg-brand-red px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-red/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            + Record
          </Link>
          <Link
            href="/admin/media/new"
            className="inline-flex items-center rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-blue/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            + Media
          </Link>
          <Link
            href="/admin/events/new"
            className="inline-flex items-center rounded-lg bg-brand-goldDark px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-goldDark/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-goldDark"
          >
            + Event
          </Link>
          <Link
            href="/admin/pictures"
            className="inline-flex items-center rounded-lg bg-brand-magenta px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-magenta/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-magenta"
          >
            + Picture
          </Link>
        </div>
      </div>

      {/* Section Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {sections.map((s) => (
          <div
            key={s.name}
            className={`rounded-xl bg-white p-5 ring-1 ring-ink/10 shadow-sm border-l-4 ${s.accentColor} flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-semibold text-ink">{s.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badgeColor}`}
                >
                  {s.count} item{s.count === 1 ? "" : "s"}
                </span>
              </div>
              <p className="text-xs text-ink/70 mb-4">{s.description}</p>
            </div>

            <div className="pt-3 border-t border-ink/5 flex items-center justify-between text-xs">
              {s.trashedCount > 0 ? (
                <Link
                  href={`${s.href}/trash`}
                  className="inline-flex items-center gap-1 text-brand-red hover:underline font-medium"
                >
                  <TrashIcon className="h-3.5 w-3.5" /> {s.trashedCount} in trash
                </Link>
              ) : (
                <span className="text-ink/40">Trash empty</span>
              )}

              <div className="flex items-center gap-2">
                <Link
                  href={`${s.href}/new`}
                  className="font-medium text-ink/70 hover:text-ink hover:underline"
                >
                  + Add
                </Link>
                <span className="text-ink/20">·</span>
                <Link
                  href={s.href}
                  className="font-semibold text-accent hover:underline"
                >
                  View all →
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Activity Feeds Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Records */}
        <section className="rounded-xl bg-white p-5 ring-1 ring-ink/10 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
              <RecordsIcon className="h-4 w-4 text-brand-red" />
              <span>Recent Records</span>
            </h3>
            <Link
              href="/admin/records"
              className="text-xs text-accent hover:underline"
            >
              All records
            </Link>
          </div>

          {recentRecords.length === 0 ? (
            <p className="text-xs text-ink/50 py-4 text-center">No records created yet.</p>
          ) : (
            <ul className="space-y-2.5 flex-1">
              {recentRecords.map((r) => (
                <li
                  key={r.id}
                  className="rounded-lg bg-ink/[0.02] p-2.5 ring-1 ring-ink/5 hover:bg-ink/[0.04] transition-colors"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ring-1 ${badge[r.type]}`}
                    >
                      {r.type}
                    </span>
                    <time className="text-[11px] font-accent italic text-ink/50">
                      {r.date}
                    </time>
                  </div>
                  <Link
                    href={`/admin/records/${r.id}`}
                    className="text-xs font-medium text-ink hover:text-accent line-clamp-1"
                  >
                    {pickLocale(r.title, "en")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent Media */}
        <section className="rounded-xl bg-white p-5 ring-1 ring-ink/10 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
              <MediaIcon className="h-4 w-4 text-brand-blue" />
              <span>Recent Media</span>
            </h3>
            <Link
              href="/admin/media"
              className="text-xs text-accent hover:underline"
            >
              All media
            </Link>
          </div>

          {recentMedia.length === 0 ? (
            <p className="text-xs text-ink/50 py-4 text-center">No media recorded yet.</p>
          ) : (
            <ul className="space-y-2.5 flex-1">
              {recentMedia.map((m) => (
                <li
                  key={m.id}
                  className="rounded-lg bg-ink/[0.02] p-2.5 ring-1 ring-ink/5 hover:bg-ink/[0.04] transition-colors"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-medium ring-1 ${mediaBadge[m.category]}`}
                    >
                      {m.category === "welcome_message" ? "Welcome" : "Recording"}
                    </span>
                    <time className="text-[11px] font-accent italic text-ink/50">
                      {m.date}
                    </time>
                  </div>
                  <Link
                    href={`/admin/media/${m.id}`}
                    className="text-xs font-medium text-ink hover:text-accent line-clamp-1"
                  >
                    {pickLocale(m.title, "en")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming Events */}
        <section className="rounded-xl bg-white p-5 ring-1 ring-ink/10 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
              <EventsIcon className="h-4 w-4 text-brand-goldDark" />
              <span>Upcoming Events</span>
            </h3>
            <Link
              href="/admin/events"
              className="text-xs text-accent hover:underline"
            >
              All events
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-ink/50 py-4 text-center">No upcoming events scheduled.</p>
          ) : (
            <ul className="space-y-2.5 flex-1">
              {upcomingEvents.map((e) => (
                <li
                  key={e.id}
                  className="rounded-lg bg-ink/[0.02] p-2.5 ring-1 ring-ink/5 hover:bg-ink/[0.04] transition-colors"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <time className="text-[11px] font-accent italic text-brand-goldDark font-medium">
                      {fmtEventDate(e.event_date)}
                    </time>
                    {e.location && (
                      <span className="text-[10px] text-ink/50 truncate max-w-[120px]">
                        <PinIcon className="inline h-3 w-3 -mt-0.5" /> {e.location}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/admin/events/${e.id}`}
                    className="text-xs font-medium text-ink hover:text-accent line-clamp-1"
                  >
                    {pickLocale(e.title, "en")}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
