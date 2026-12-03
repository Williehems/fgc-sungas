"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { MediaFrame } from "@/components/media-frame";
import { mediaBadge } from "@/lib/badge";
import { toDirectLink } from "@/lib/dropbox";
import { pickLocale } from "@/lib/i18n-content";
import type { MediaCategory, MediaRow } from "@/lib/queries";

interface AdminMediaListProps {
  initialMedia: MediaRow[];
  csrfToken: string;
}

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i;

const CATEGORY_FILTERS: Array<{ id: "all" | MediaCategory; label: string }> = [
  { id: "all", label: "All media" },
  { id: "welcome_message", label: "Welcome messages" },
  { id: "whatsapp_recording", label: "Bible Study recordings" },
];

export function AdminMediaList({
  initialMedia,
  csrfToken,
}: AdminMediaListProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | MediaCategory>("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const filteredMedia = useMemo(() => {
    let result = initialMedia;

    if (selectedCategory !== "all") {
      result = result.filter((m) => m.category === selectedCategory);
    }

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter((m) => {
        const titleEn = pickLocale(m.title, "en").toLowerCase();
        const titleYo = (m.title.yo ?? "").toLowerCase();
        const titlePcm = (m.title.pcm ?? "").toLowerCase();
        const dateStr = m.date.toLowerCase();
        return (
          titleEn.includes(q) ||
          titleYo.includes(q) ||
          titlePcm.includes(q) ||
          dateStr.includes(q)
        );
      });
    }

    return [...result].sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      return sortOrder === "desc" ? -cmp : cmp;
    });
  }, [initialMedia, query, selectedCategory, sortOrder]);

  const countsByCategory = useMemo(() => {
    const counts = { all: initialMedia.length, welcome_message: 0, whatsapp_recording: 0 };
    for (const m of initialMedia) {
      if (m.category in counts) {
        counts[m.category]++;
      }
    }
    return counts;
  }, [initialMedia]);

  if (initialMedia.length === 0) {
    return <EmptyState>No media yet. Create one with the button above.</EmptyState>;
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
            placeholder="Search media by title or date…"
            aria-label="Search media"
            className="w-full rounded-lg bg-white/[0.04] pl-9 pr-3 py-1.5 text-sm text-white placeholder:text-white/70 ring-1 ring-white/[0.08] focus:bg-white/[0.03] focus:outline-none focus:ring-2 focus:ring-brand-blue/50 transition-colors"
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

        {/* Category Filter Pills & Sort */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_FILTERS.map((f) => {
            const active = selectedCategory === f.id;
            const count = countsByCategory[f.id];
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedCategory(f.id)}
                aria-pressed={active}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-blue text-white shadow-sm"
                    : "bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSortOrder((o) => (o === "desc" ? "asc" : "desc"))}
            title={sortOrder === "desc" ? "Sort: Newest first" : "Sort: Oldest first"}
            aria-label={sortOrder === "desc" ? "Sort: Newest first" : "Sort: Oldest first"}
            className="ml-auto sm:ml-1 rounded-lg px-2 py-1 text-xs font-medium bg-white/[0.05] text-white/65 hover:bg-white/10 transition-colors"
          >
            {sortOrder === "desc" ? "↓ Newest" : "↑ Oldest"}
          </button>
        </div>
      </div>

      {/* Results Count feedback */}
      <div className="flex items-center justify-between text-xs text-white/70 px-1">
        <span>
          Showing {filteredMedia.length} of {initialMedia.length} media items
        </span>
        {(query || selectedCategory !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="inline-flex min-h-[24px] items-center text-brand-red hover:underline font-medium"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Media List */}
      {filteredMedia.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] p-8 text-center ring-1 ring-white/[0.06]">
          <p className="text-sm text-white/70">No media match your search criteria.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-2 text-xs font-medium text-brand-red hover:underline"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredMedia.map((item) => {
            const direct = item.media_url ? toDirectLink(item.media_url) : null;
            return (
              <li
                key={item.id}
                className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06] shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${mediaBadge[item.category]}`}
                  >
                    {item.category === "welcome_message" ? "Welcome Message" : "WhatsApp Recording"}
                  </span>
                  <time
                    dateTime={item.date}
                    className="font-accent italic text-white/70 text-xs"
                  >
                    {item.date}
                  </time>
                  <div className="ml-auto flex items-center gap-3 text-sm">
                    {direct && IMAGE_EXT.test(direct) ? (
                      <MediaFrame
                        src={direct}
                        className="h-8 w-8 overflow-hidden rounded ring-1 ring-white/[0.06]"
                        imgClassName="h-full w-full object-cover"
                      />
                    ) : direct ? (
                      <span className="text-xs text-white/70 bg-white/[0.05] px-2 py-0.5 rounded">
                        audio available
                      </span>
                    ) : null}

                    <Link
                      href={`/admin/media/${item.id}`}
                      className="text-white/70 hover:text-white text-xs font-medium"
                    >
                      view
                    </Link>
                    <span className="text-white/70" aria-hidden>
                      ·
                    </span>
                    <Link
                      href={`/admin/media/${item.id}/edit`}
                      className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center text-brand-red hover:underline text-xs font-medium"
                    >
                      edit
                    </Link>
                    <span className="text-white/70" aria-hidden>
                      ·
                    </span>
                    <span className="inline-flex items-center">
                      <AdminDeleteConfirm
                        action={`/admin/api/media/${item.id}/delete`}
                        label="media item"
                        csrfToken={csrfToken}
                      />
                    </span>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-medium text-white">
                  <Link
                    href={`/admin/media/${item.id}`}
                    className="inline-block min-h-[24px] hover:text-brand-red transition-colors"
                  >
                    {pickLocale(item.title, "en")}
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
