import Link from "next/link";
import { cookies } from "next/headers";
import { AdminPicturesGallery } from "@/components/admin-pictures-gallery";
import { AdminUndoToast } from "@/components/admin-undo-toast";
import { listPictures } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Pictures & Media Gallery — FGC Admin",
  description: "Upload and manage church photos, sermon banners, and event flyers.",
};

export default async function AdminPicturesPage({
  searchParams,
}: {
  // Next 16 hands search params over as a Promise.
  searchParams?: Promise<{ trashed?: string; restored?: string }>;
}) {
  const trashed = (await searchParams)?.trashed;
  const pictures = await listPictures();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-magentaDark/25 text-white">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8a2 2 0 012-2h2l1.5-2h7L17 6h2a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
            </span>
            <h1 className="text-2xl font-display font-semibold text-white">
              Pictures &amp; Media Gallery
            </h1>
          </div>
          <p className="mt-1 text-xs text-white/70">
            Upload and organize church photography, Sunday service albums, event flyers, and sermon graphics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/pictures/trash"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13" /></svg> Trash
          </Link>
          <span className="text-xs font-semibold text-white/70 bg-white/[0.05] px-3 py-1.5 rounded-lg ring-1 ring-white/[0.06]">
            {pictures.length} photos in library
          </span>
        </div>
      </header>

      {/* Screen-reader feedback */}
      <span aria-live="polite" className="sr-only">
        {trashed
          ? `Picture moved to trash. ${pictures.length} pictures shown.`
          : `${pictures.length} pictures shown.`}
      </span>

      {trashed ? (
        <AdminUndoToast
          kind="pictures"
          trashedId={trashed}
          csrfToken={csrfToken}
        />
      ) : null}

      {/* Uploader and gallery share one surface; the gallery owns uploads so
          there is only one place to add a photo. */}
      <AdminPicturesGallery initialPictures={pictures} csrfToken={csrfToken} />
    </main>
  );
}
