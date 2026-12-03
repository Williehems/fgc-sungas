import Link from "next/link";
import { cookies } from "next/headers";
import { AdminDeleteConfirm } from "@/components/admin-delete-confirm";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { badge } from "@/lib/badge";
import { pickLocale } from "@/lib/i18n-content";
import { getRecord } from "@/lib/queries";
import { AUTH_COOKIE, issueCsrfToken } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Record — FGC Admin",
  description: "Preview a sermon record.",
};

export default async function AdminRecordView({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = await getRecord(id);
  if (!record) {
    notFound();
    return null;
  }
  const csrfToken = issueCsrfToken((await cookies()).get(AUTH_COOKIE)?.value ?? "");

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/admin/records"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Records
        </Link>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href={`/admin/records/${record.id}/edit`}
            className="text-white hover:text-brand-red"
          >
            edit
          </Link>
          <span className="text-white/50" aria-hidden>
            ·
          </span>
          <AdminDeleteConfirm
            action={`/admin/api/records/${record.id}/delete`}
            label="record"
            csrfToken={csrfToken}
          />
        </div>
      </header>

      {record.image_url && (
        <MediaFrame
          src={record.image_url}
          className="mb-6 overflow-hidden rounded-xl ring-1 ring-white/[0.06]"
          imgClassName="h-auto w-full object-cover"
          fallback="placeholder"
          placeholderLabel="This picture is missing from storage. Upload it again to show it here."
        />
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge[record.type]}`}
        >
          {record.type}
        </span>
        <time dateTime={record.date} className="font-accent italic text-white/70">
          {record.date}
        </time>
      </div>

      <h1 className="mt-3 text-2xl font-display text-white">
        {pickLocale(record.title, "en")}
      </h1>

      {record.video_url && (
        <div className="mt-4 overflow-hidden rounded-xl bg-ink ring-1 ring-white/[0.06]">
          <video
            src={record.video_url}
            controls
            preload="metadata"
            playsInline
            className="h-auto w-full"
          />
        </div>
      )}

      <div className="mt-4 text-white/80">
        <Markdown>{pickLocale(record.body, "en")}</Markdown>
      </div>
    </main>
  );
}
