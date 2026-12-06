import Link from "next/link";
import { cookies } from "next/headers";
import { AdminRecordsList } from "@/components/admin-records-list";
import { AdminUndoToast } from "@/components/admin-undo-toast";
import { listRecords } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

// Admin is locale-free: content is shown in English (the source of truth).
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Records — FGC Admin",
  description: "Manage sermon records and reports.",
};

export default async function AdminRecordsPage({
  searchParams,
}: {
  // Next 16 hands search params over as a Promise.
  searchParams?: Promise<{ trashed?: string }>;
}) {
  const trashed = (await searchParams)?.trashed;
  const records = await listRecords();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display text-white">Records</h1>
          <p className="text-xs text-white/70 mt-0.5">
            Manage sermon notes, meeting minutes, and annual reports.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/records/trash"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13" /></svg> Trash
          </Link>
          <Link
            href="/admin/records/new"
            className="inline-flex items-center rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-red/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            + New record
          </Link>
        </div>
      </header>

      {/* a11y: screen-reader feedback for delete/restore/reload transitions. */}
      <span aria-live="polite" className="sr-only">
        {trashed
          ? `Record moved to trash. ${records.length} records shown.`
          : `${records.length} records shown.`}
      </span>

      {trashed ? (
        <AdminUndoToast
          kind="records"
          trashedId={trashed}
          csrfToken={csrfToken}
        />
      ) : null}

      <AdminRecordsList initialRecords={records} csrfToken={csrfToken} />
    </main>
  );
}
