import Link from "next/link";
import { cookies } from "next/headers";
import { AdminEventsList } from "@/components/admin-events-list";
import { AdminUndoToast } from "@/components/admin-undo-toast";
import { listAllEvents } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

// Admin is locale-free: content is shown in English (the source of truth).
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Events — FGC Admin",
  description: "Manage church programs and events calendar.",
};

export default async function AdminEventsPage({
  searchParams,
}: {
  // Next 16 hands search params over as a Promise.
  searchParams?: Promise<{ trashed?: string }>;
}) {
  const trashed = (await searchParams)?.trashed;
  const events = await listAllEvents();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display text-white">Events</h1>
          <p className="text-xs text-white/70 mt-0.5">
            Schedule and manage upcoming church services, vigils, and programs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/events/trash"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13" /></svg> Trash
          </Link>
          <Link
            href="/admin/events/new"
            className="inline-flex items-center rounded-lg bg-accent px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-brand-red/90 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            + New event
          </Link>
        </div>
      </header>

      {/* a11y: screen-reader feedback for delete/restore/reload transitions. */}
      <span aria-live="polite" className="sr-only">
        {trashed
          ? `Event moved to trash. ${events.length} shown.`
          : `${events.length} events shown.`}
      </span>

      {trashed ? (
        <AdminUndoToast
          kind="events"
          trashedId={trashed}
          csrfToken={csrfToken}
        />
      ) : null}

      <AdminEventsList
        initialEvents={events}
        csrfToken={csrfToken}
        // Force-dynamic server component: the clock is read per request so the
        // client hydrates with the same value it was rendered with.
        // eslint-disable-next-line react-hooks/purity
        now={Date.now()}
      />
    </main>
  );
}
