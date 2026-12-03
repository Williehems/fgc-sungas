import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { badge } from "@/lib/badge";
import { pickLocale } from "@/lib/i18n-content";
import { listTrashedRecords } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Trash — Records — FGC Admin",
  description: "Trashed sermon records.",
};

export default async function AdminRecordsTrashPage() {
  const trashed = await listTrashedRecords();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">Records — Trash</h1>
        <Link
          href="/admin/records"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Back to Records
        </Link>
      </header>

      {trashed.length === 0 ? (
        <EmptyState>Trash is empty.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {trashed.map((record) => (
            <li
              key={record.id}
              className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge[record.type]}`}
                >
                  {record.type}
                </span>
                <time
                  dateTime={record.date}
                  className="font-accent italic text-white/70"
                >
                  {record.date}
                </time>
                <span className="ml-auto flex items-center gap-3 text-sm">
                  <form method="post" action={`/admin/api/records/${record.id}/restore`}>
                    <input type="hidden" name="csrf" value={csrfToken} />
                    <button
                      type="submit"
                      className="inline-flex min-h-[24px] items-center text-brand-red hover:underline"
                    >
                      Restore
                    </button>
                  </form>
                  <span className="text-white/50" aria-hidden>
                    ·
                  </span>
                  {/* double-confirm hard delete via soft-delete wording re-use: verb="Delete forever" */}
                  <AdminDeleteConfirm
                    action={`/admin/api/records/${record.id}/delete/permanent`}
                    label="record"
                    verb="Delete forever"
                    csrfToken={csrfToken}
                  />
                </span>
              </div>
              <h2 className="mt-1 text-white">
                {pickLocale(record.title, "en")}
              </h2>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
