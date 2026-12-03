import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { EmptyState } from "@/components/empty-state";
import { MediaFrame } from "@/components/media-frame";
import { listTrashedPictures } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Trash — Pictures — FGC Admin",
  description: "Trashed church photography and pictures.",
};

export default async function AdminPicturesTrashPage() {
  const trashed = await listTrashedPictures();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">Pictures — Trash</h1>
        <Link
          href="/admin/pictures"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Back to Pictures Gallery
        </Link>
      </header>

      {trashed.length === 0 ? (
        <EmptyState>Trash is empty.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {trashed.map((pic) => (
            <div
              key={pic.id}
              className="flex flex-col overflow-hidden rounded-xl bg-white/[0.03] ring-1 ring-white/[0.06] p-3 shadow-sm"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-white/[0.05] mb-3">
                <MediaFrame
                  src={pic.url}
                  alt={pic.title || pic.filename}
                  className="h-full w-full"
                  imgClassName="h-full w-full object-cover grayscale opacity-75"
                  fallback="placeholder"
                  placeholderLabel="File missing"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-white truncate">
                    {pic.title || pic.filename}
                  </h3>
                  <span className="text-[11px] text-white/70 capitalize">
                    {pic.category}
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  <form
                    method="post"
                    action={`/admin/api/pictures/${pic.id}/restore`}
                  >
                    <input type="hidden" name="csrf" value={csrfToken} />
                    <button
                      type="submit"
                      className="inline-flex min-h-[24px] items-center text-brand-red hover:underline font-medium"
                    >
                      Restore
                    </button>
                  </form>

                  <AdminDeleteConfirm
                    action={`/admin/api/pictures/${pic.id}/delete/permanent`}
                    label="picture"
                    verb="Delete forever"
                    csrfToken={csrfToken}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
