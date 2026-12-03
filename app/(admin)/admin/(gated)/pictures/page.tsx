import Link from "next/link";
import { cookies } from "next/headers";
import { AdminPicturesGallery } from "@/components/admin-pictures-gallery";
import { AdminUndoToast } from "@/components/admin-undo-toast";
import { listPictures } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";
import { PictureUpload } from "@/components/admin/PictureUpload";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Pictures & Media Gallery — FGC Admin",
  description: "Upload and manage church photos, sermon banners, and event flyers.",
};

export default async function AdminPicturesPage({
  searchParams,
}: {
  searchParams?: { trashed?: string; restored?: string };
}) {
  const pictures = await listPictures();
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-magenta/10 text-brand-magentaDark text-sm">
              📸
            </span>
            <h1 className="text-2xl font-display font-semibold text-ink">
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
            className="rounded-lg border border-white/[0.10] px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] hover:text-white transition-colors"
          >
            🗑 Trash
          </Link>
          <span className="text-xs font-semibold text-white/70 bg-ink/5 px-3 py-1.5 rounded-lg ring-1 ring-white/[0.06]">
            {pictures.length} photos in library
          </span>
        </div>
      </header>

      {/* Screen-reader feedback */}
      <span aria-live="polite" className="sr-only">
        {searchParams?.trashed
          ? `Picture moved to trash. ${pictures.length} pictures shown.`
          : `${pictures.length} pictures shown.`}
      </span>

      {searchParams?.trashed ? (
        <AdminUndoToast
          kind="pictures"
          trashedId={searchParams.trashed}
          csrfToken={csrfToken}
        />
      ) : null}

      {/* Upload component. It refreshes the server component itself after a
          successful upload — passing a callback here would cross the RSC
          boundary and throw (that prop is what made this page 500). */}
      <PictureUpload />
      
      <AdminPicturesGallery initialPictures={pictures} csrfToken={csrfToken} />
    </main>
  );
}
