import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { mediaBadge } from "@/lib/badge";
import { toDirectLink } from "@/lib/dropbox";
import { pickLocale } from "@/lib/i18n-content";
import { getMedia } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Media — FGC Admin",
  description: "Preview a media item.",
};

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i;

export default async function AdminMediaView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const media = await getMedia(id);
  if (!media) {
    notFound();
    return null;
  }
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  const direct = media.media_url ? toDirectLink(media.media_url) : null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/admin/media"
          className="text-sm text-ink/60 hover:text-accent"
        >
          ← Media
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href={`/admin/media/${media.id}/edit`}
            className="text-ink hover:text-accent"
          >
            edit
          </Link>
          <span className="text-ink/30" aria-hidden>
            ·
          </span>
          <AdminDeleteConfirm
            action={`/admin/api/media/${media.id}/delete`}
            label="media item"
            csrfToken={csrfToken}
          />
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${mediaBadge[media.category]}`}
        >
          {media.category}
        </span>
        <time dateTime={media.date} className="font-accent italic text-ink/55">
          {media.date}
        </time>
      </div>

      <h1 className="mt-3 text-2xl font-display text-ink">
        {pickLocale(media.title, "en")}
      </h1>

      {direct && IMAGE_EXT.test(direct) ? (
        // eslint-disable-next-line @next/next/no-img-element -- admin-only preview from an untrusted Dropbox URL; next/image would need remotePatterns + dimensions and would needlessly proxy church recordings
        <img
          src={direct}
          alt={pickLocale(media.title, "en")}
          className="mt-4 max-w-full rounded-md ring-1 ring-ink/10"
        />
      ) : direct ? (
        <audio controls src={direct} className="mt-4 max-w-full" />
      ) : null}

      {media.description && pickLocale(media.description, "en") && (
        <div className="mt-6 text-ink/90">
          <Markdown>{pickLocale(media.description, "en")}</Markdown>
        </div>
      )}
    </main>
  );
}
