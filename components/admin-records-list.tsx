"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { badge } from "@/lib/badge";
import { pickLocale } from "@/lib/i18n-content";
import type { RecordRow, RecordType } from "@/lib/queries";

interface AdminRecordsListProps {
  initialRecords: RecordRow[];
  csrfToken: string;
}

const TYPE_FILTERS: Array<{ id: "all" | RecordType; label: string }> = [
  { id: "all", label: "All types" },
  { id: "minutes", label: "Minutes" },
  { id: "report", label: "Reports" },
  { id: "other", label: "Other" },
];

export function AdminRecordsList({
  initialRecords,
  csrfToken,
}: AdminRecordsListProps) {
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | RecordType>("all");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const filteredRecords = useMemo(() => {
    let result = initialRecords;

    if (selectedType !== "all") {
      result = result.filter((r) => r.type === selectedType);
    }

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter((r) => {
        const titleEn = pickLocale(r.title, "en").toLowerCase();
        const titleYo = (r.title.yo ?? "").toLowerCase();
        const titlePcm = (r.title.pcm ?? "").toLowerCase();
        const dateStr = r.date.toLowerCase();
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
  }, [initialRecords, query, selectedType, sortOrder]);

  const countsByType = useMemo(() => {
    const counts = { all: initialRecords.length, minutes: 0, report: 0, other: 0 };
    for (const r of initialRecords) {
      if (r.type in counts) {
        counts[r.type]++;
      }
    }
    return counts;
  }, [initialRecords]);

  if (initialRecords.length === 0) {
    return <EmptyState>No records yet. Create one with the button above.</EmptyState>;
  }

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white p-3.5 rounded-xl ring-1 ring-ink/10 shadow-sm">
        {/* Search Input */}
        <div className="relative flex-1">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search records by title or date…"
            aria-label="Search records"
            className="w-full rounded-lg bg-ink/[0.03] pl-9 pr-3 py-1.5 text-sm text-ink placeholder:text-ink/40 ring-1 ring-ink/15 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-red/50 transition-colors"
          />
          <svg
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink/40"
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

        {/* Type Filter Pills & Sort */}
        <div className="flex flex-wrap items-center gap-1.5">
          {TYPE_FILTERS.map((f) => {
            const active = selectedType === f.id;
            const count = countsByType[f.id];
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedType(f.id)}
                aria-pressed={active}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "bg-brand-red text-white shadow-sm"
                    : "bg-ink/[0.04] text-ink/70 hover:bg-ink/[0.08] hover:text-ink"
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
            className="ml-auto sm:ml-1 rounded-lg px-2 py-1 text-xs font-medium bg-ink/[0.04] text-ink/65 hover:bg-ink/[0.08] transition-colors"
          >
            {sortOrder === "desc" ? "↓ Newest" : "↑ Oldest"}
          </button>
        </div>
      </div>

      {/* Results Count feedback */}
      <div className="flex items-center justify-between text-xs text-ink/55 px-1">
        <span>
          Showing {filteredRecords.length} of {initialRecords.length} records
        </span>
        {(query || selectedType !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedType("all");
            }}
            className="text-brand-red hover:underline font-medium"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Record List */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center ring-1 ring-ink/10">
          <p className="text-sm text-ink/60">No records match your search criteria.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedType("all");
            }}
            className="mt-2 text-xs font-medium text-brand-red hover:underline"
          >
            Reset search &amp; filters
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredRecords.map((record) => (
            <li
              key={record.id}
              className="rounded-xl bg-white p-4 ring-1 ring-ink/10 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge[record.type]}`}
                >
                  {record.type}
                </span>
                <time
                  dateTime={record.date}
                  className="font-accent italic text-ink/55 text-xs"
                >
                  {record.date}
                </time>
                <span className="ml-auto flex items-center gap-3 text-sm">
                  <Link
                    href={`/admin/records/${record.id}`}
                    className="text-ink/70 hover:text-ink text-xs font-medium"
                  >
                    view
                  </Link>
                  <span className="text-ink/20" aria-hidden>
                    ·
                  </span>
                  <Link
                    href={`/admin/records/${record.id}/edit`}
                    className="text-accent hover:underline text-xs font-medium"
                  >
                    edit
                  </Link>
                  <span className="text-ink/20" aria-hidden>
                    ·
                  </span>
                  <AdminDeleteConfirm
                    action={`/admin/api/records/${record.id}/delete`}
                    label="record"
                    csrfToken={csrfToken}
                  />
                </span>
              </div>
              <h2 className="mt-2 text-base font-medium text-ink">
                <Link
                  href={`/admin/records/${record.id}`}
                  className="hover:text-accent transition-colors"
                >
                  {pickLocale(record.title, "en")}
                </Link>
              </h2>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
