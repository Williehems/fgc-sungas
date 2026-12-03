import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { pickLocale } from "@/lib/i18n-content";
import { listTrashedEvents } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export const metadata = {
  title: "Trash — Events — FGC Admin",
  description: "Trashed events.",
};

export default async function AdminEventsTrashPage() {
  const trashed = await listTrashedEvents();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">Events — Trash</h1>
        <Link
          href="/admin/events"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Back to Events
        </Link>
      </header>

      {trashed.length === 0 ? (
        <EmptyState>Trash is empty.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {trashed.map((event) => (
            <li
              key={event.id}
              className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <time
                  dateTime={event.event_date}
                  className="font-accent italic text-white/70"
                >
                  {fmtDate(event.event_date)}
                </time>
                <span className="ml-auto flex items-center gap-3 text-sm">
                  <form
                    method="post"
                    action={`/admin/api/events/${event.id}/restore`}
                  >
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
                  <AdminDeleteConfirm
                    action={`/admin/api/events/${event.id}/delete/permanent`}
                    label="event"
                    verb="Delete forever"
                    csrfToken={csrfToken}
                  />
                </span>
              </div>
              <h2 className="mt-1 text-white">
                {pickLocale(event.title, "en")}
              </h2>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
