"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { TranslationBadges } from "@/components/translation-badges";
import { pickLocale } from "@/lib/i18n-content";
import type { EventRow } from "@/lib/queries";
import { normalizeEventStatus } from "@/lib/event-status";

interface AdminEventsListProps {
  initialEvents: EventRow[];
  csrfToken: string;
  now: number;
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    });
  } catch {
    return iso;
  }
}

export function AdminEventsList({
  initialEvents,
  csrfToken,
  now,
}: AdminEventsListProps) {
  const [query, setQuery] = useState("");
  const [timingFilter, setTimingFilter] = useState<"all" | "upcoming" | "past">("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const filteredEvents = useMemo(() => {
    let result = initialEvents;

    if (timingFilter === "upcoming") {
      result = result.filter((e) => new Date(e.event_date).getTime() >= now);
    } else if (timingFilter === "past") {
      result = result.filter((e) => new Date(e.event_date).getTime() < now);
    }

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter((e) => {
        const titleEn = pickLocale(e.title, "en").toLowerCase();
        const titleYo = (e.title.yo ?? "").toLowerCase();
        const titlePcm = (e.title.pcm ?? "").toLowerCase();
        const loc = (e.location ?? "").toLowerCase();
        return (
          titleEn.includes(q) ||
          titleYo.includes(q) ||
          titlePcm.includes(q) ||
          loc.includes(q)
        );
      });
    }

    return [...result].sort((a, b) => {
      const cmp = new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
      return sortOrder === "asc" ? cmp : -cmp;
    });
  }, [initialEvents, query, timingFilter, sortOrder, now]);

  const countsByTiming = useMemo(() => {
    let upcoming = 0;
    let past = 0;
    for (const e of initialEvents) {
      if (new Date(e.event_date).getTime() >= now) {
        upcoming++;
      } else {
        past++;
      }
    }
    return { all: initialEvents.length, upcoming, past };
  }, [initialEvents, now]);

  if (initialEvents.length === 0) {
    return <EmptyState>No events yet. Create one with the button above.</EmptyState>;
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white/[0.03] p-3.5 rounded-xl ring-1 ring-white/[0.06] shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by title or location…"
            aria-label="Search events"
            className="w-full rounded-lg bg-white/[0.04] pl-9 pr-3 py-1.5 text-sm text-white placeholder:text-white/70 ring-1 ring-white/[0.08] focus:bg-white/[0.03] focus:outline-none focus:ring-2 focus:ring-brand-goldDark/50 transition-colors"
          />
          <svg
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/70"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Timing Filter Pills & Sort */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTimingFilter("all")}
            aria-pressed={timingFilter === "all"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              timingFilter === "all"
                ? "bg-brand-goldDark text-white shadow-sm"
                : "bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            All ({countsByTiming.all})
          </button>
          <button
            type="button"
            onClick={() => setTimingFilter("upcoming")}
            aria-pressed={timingFilter === "upcoming"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              timingFilter === "upcoming"
                ? "bg-brand-goldDark text-white shadow-sm"
                : "bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            Upcoming ({countsByTiming.upcoming})
          </button>
          <button
            type="button"
            onClick={() => setTimingFilter("past")}
            aria-pressed={timingFilter === "past"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              timingFilter === "past"
                ? "bg-brand-goldDark text-white shadow-sm"
                : "bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            Past ({countsByTiming.past})
          </button>

          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
            title={sortOrder === "asc" ? "Sort: Soonest first" : "Sort: Furthest first"}
            aria-label={sortOrder === "asc" ? "Sort: Soonest first" : "Sort: Furthest first"}
            className="ml-auto sm:ml-1 rounded-lg px-2 py-1 text-xs font-medium bg-white/[0.05] text-white/65 hover:bg-white/10 transition-colors"
          >
            {sortOrder === "asc" ? "↑ Earliest" : "↓ Latest"}
          </button>
        </div>
      </div>

      {/* Results Count feedback */}
      <div className="flex items-center justify-between text-xs text-white/70 px-1">
        <span>
          Showing {filteredEvents.length} of {initialEvents.length} events
        </span>
        {(query || timingFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTimingFilter("all");
            }}
            className="inline-flex min-h-[24px] items-center text-brand-red hover:underline font-medium"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] p-8 text-center ring-1 ring-white/[0.06]">
          <p className="text-sm text-white/70">No events match your search criteria.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTimingFilter("all");
            }}
            className="mt-2 text-xs font-medium text-brand-red hover:underline"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredEvents.map((event) => {
            const isUpcoming = new Date(event.event_date).getTime() >= now;
            const status = normalizeEventStatus(event.status);
            return (
              <li
                key={event.id}
                className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06] shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${
                      isUpcoming
                        ? "bg-brand-goldDark/25 text-white ring-white/10"
                        : "bg-white/[0.06] text-white/70 ring-white/[0.08]"
                    }`}
                  >
                    {isUpcoming ? "Upcoming" : "Past"}
                  </span>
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
                  <time
                    dateTime={event.event_date}
                    className="font-accent italic text-white/70 text-xs"
                  >
                    {fmtDate(event.event_date)}
                    {event.ends_at ? ` - ${fmtDate(event.ends_at)}` : ""}
                  </time>
                  <TranslationBadges
                    fields={[event.title, event.description]}
                  />
                  {event.location && (
                    <span className="text-xs text-white/70 flex items-center gap-1">
                      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-6.5 7-11a7 7 0 10-14 0c0 4.5 7 11 7 11z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      <span>{event.location}</span>
                    </span>
                  )}
                  <span className="ml-auto flex items-center gap-3 text-sm">
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="inline-flex min-h-[24px] items-center text-white/70 hover:text-white text-xs font-medium"
                    >
                      view
                    </Link>
                    <span className="text-white/70" aria-hidden>
                      ·
                    </span>
                    <Link
                      href={`/admin/events/${event.id}/edit`}
                      className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-brand-red hover:underline text-xs font-medium"
                    >
                      edit
                    </Link>
                    <span className="text-white/70" aria-hidden>
                      ·
                    </span>
                    <span className="inline-flex items-center">
                      <AdminDeleteConfirm
                        action={`/admin/api/events/${event.id}/delete`}
                        label="event"
                        csrfToken={csrfToken}
                      />
                    </span>
                  </span>
                </div>
                <h2 className="mt-2 text-base font-medium text-white">
                  <Link
                    href={`/admin/events/${event.id}`}
                    className="inline-block min-h-[24px] hover:text-brand-red transition-colors"
                  >
                    {pickLocale(event.title, "en")}
                  </Link>
                </h2>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
