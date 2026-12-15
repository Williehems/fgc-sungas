import Link from "next/link";
import { listAuditLog } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Activity log — FGC Admin",
  description: "Every create, delete, restore and permanent delete made in the admin.",
};

const TABLES = ["records", "media", "events", "pictures", "hymns", "leaders"];
const ACTIONS = ["create", "delete", "restore", "permanent_delete"];

const ACTION_STYLE: Record<string, string> = {
  create: "bg-brand-blue/15 text-brand-blue ring-brand-blue/30",
  delete: "bg-brand-red/15 text-accent ring-brand-red/30",
  restore: "bg-brand-gold/15 text-brand-gold ring-brand-gold/30",
  permanent_delete: "bg-white/[0.06] text-white/70 ring-white/10",
};

function formatStamp(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

export default async function AdminActivityPage({
  searchParams,
}: {
  // Next 16 hands search params over as a Promise.
  searchParams?: Promise<{ table?: string; action?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const table = TABLES.includes(params.table ?? "") ? params.table : undefined;
  const action = ACTIONS.includes(params.action ?? "")
    ? params.action
    : undefined;
  const entries = await listAuditLog({ table, action });

  const select =
    "mt-1 rounded-lg border border-white/[0.10] bg-neutral-900 px-3 py-1.5 text-xs text-white focus:border-accent focus:outline-none";

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-display font-semibold text-white">
          Activity log
        </h1>
        <p className="mt-1 text-xs text-white/70">
          Every create, delete, restore and permanent delete, newest first.
          This is what the audit trail records, nothing more.
        </p>
      </header>

      <form method="get" className="mb-5 flex flex-wrap items-end gap-3">
        <label className="text-xs font-medium text-white/70">
          Table
          <select name="table" defaultValue={table ?? ""} className={select}>
            <option value="">All</option>
            {TABLES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-white/70">
          Action
          <select name="action" defaultValue={action ?? ""} className={select}>
            <option value="">All</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 transition hover:bg-white/85"
        >
          Filter
        </button>
        {(table || action) && (
          <Link
            href="/admin/activity"
            className="text-xs text-white/60 underline-offset-4 hover:text-white hover:underline"
          >
            Clear
          </Link>
        )}
      </form>

      {entries.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-8 text-center text-sm text-white/60">
          No activity matches this filter.
        </p>
      ) : (
        <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-sm"
            >
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${
                  ACTION_STYLE[entry.action] ?? ACTION_STYLE.permanent_delete
                }`}
              >
                {entry.action.replace("_", " ")}
              </span>
              <span className="font-medium text-white/85">{entry.table}</span>
              <span className="font-mono text-[11px] text-white/40">
                {entry.row_id.slice(0, 8)}
              </span>
              <span className="ml-auto text-xs text-white/50">
                {entry.user} · {formatStamp(entry.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
