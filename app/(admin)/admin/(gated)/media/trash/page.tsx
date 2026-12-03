import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { MediaFrame } from "@/components/media-frame";
import { toDirectLink } from "@/lib/dropbox";
import { mediaBadge } from "@/lib/badge";
import { pickLocale } from "@/lib/i18n-content";
import { listTrashedMedia } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i;

export const metadata = {
  title: "Trash — Media — FGC Admin",
  description: "Trashed media items.",
};

export default async function AdminMediaTrashPage() {
  const trashed = await listTrashedMedia();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">Media — Trash</h1>
        <Link
          href="/admin/media"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Back to Media
        </Link>
      </header>

      {trashed.length === 0 ? (
        <EmptyState>Trash is empty.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {trashed.map((item) => {
            const direct = item.media_url ? toDirectLink(item.media_url) : null;
            return (
              <li
                key={item.id}
                className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${mediaBadge[item.category]}`}
                  >
                    {item.category}
                  </span>
                  <time
                    dateTime={item.date}
                    className="font-accent italic text-white/70"
                  >
                    {item.date}
                  </time>
                  <div className="ml-auto flex items-center gap-3 text-sm">
                    {direct && IMAGE_EXT.test(direct) ? (
                      <MediaFrame
                        src={direct}
                        className="h-10 w-10 overflow-hidden rounded ring-1 ring-white/[0.06]"
                        imgClassName="h-full w-full object-cover"
                      />
                    ) : direct ? (
                      <audio controls src={direct} className="h-8 w-20" />
                    ) : null}
                    <form
                      method="post"
                      action={`/admin/api/media/${item.id}/restore`}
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
                      action={`/admin/api/media/${item.id}/delete/permanent`}
                      label="media item"
                      verb="Delete forever"
                      csrfToken={csrfToken}
                    />
                  </div>
                </div>
                <h2 className="mt-1 text-white">
                  {pickLocale(item.title, "en")}
                </h2>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
