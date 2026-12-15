import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { TranscribeButton } from "@/components/transcribe-button";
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
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Media
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href={`/admin/media/${media.id}/edit`}
            className="text-white hover:text-brand-red"
          >
            edit
          </Link>
          <span className="text-white/50" aria-hidden>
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
        <time dateTime={media.date} className="font-accent italic text-white/70">
          {media.date}
        </time>
      </div>

      <h1 className="mt-3 text-2xl font-display text-white">
        {pickLocale(media.title, "en")}
      </h1>

      {direct && IMAGE_EXT.test(direct) ? (
        <MediaFrame
          src={direct}
          alt={pickLocale(media.title, "en")}
          className="mt-4 max-w-full overflow-hidden rounded-md ring-1 ring-white/[0.06]"
          imgClassName="max-w-full"
          fallback="placeholder"
          placeholderLabel="Picture file is missing"
        />
      ) : direct ? (
        <audio controls src={direct} className="mt-4 max-w-full" />
      ) : null}

      {media.description && pickLocale(media.description, "en") && (
        <div className="mt-6 text-white/80">
          <Markdown>{pickLocale(media.description, "en")}</Markdown>
        </div>
      )}

      {media.media_url && (
        <TranscribeButton
          mediaId={media.id}
          csrfToken={csrfToken}
          hasTranscript={Boolean(
            media.transcript && pickLocale(media.transcript, "en"),
          )}
        />
      )}

      {media.transcript && pickLocale(media.transcript, "en") && (
        <section className="mt-8 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
          <h2 className="text-sm font-semibold text-white">
            Transcript (machine)
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-white/80">
            {pickLocale(media.transcript, "en")}
          </p>
        </section>
      )}
    </main>
  );
}
