import { cache } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { PrintButton } from "@/components/print-button";
import { QrCode } from "@/components/qr-code";
import { ReadAloud } from "@/components/read-aloud";
import { ShareLinks } from "@/components/share-links";
import { formatDay } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import { buildPageMetadata } from "@/lib/metadata";
import { markdownToPlainText } from "@/lib/plain-text";
import { getRecord } from "@/lib/queries";
import { siteUrl } from "@/lib/site-url";

export const revalidate = 60;

// generateMetadata and the page both need the record. React's cache dedupes
// them into one query per request (unlike fetch, a raw pg call is not deduped).
const loadRecord = cache(getRecord);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const record = await loadRecord(id);
  if (!record) {
    const t = await getTranslations({ locale, namespace: "records" });
    return { title: t("heading") };
  }
  const title = pickLocale(record.title, locale as Locale);
  // The layout canonical is the locale root, so without this every record
  // declared itself a duplicate of the homepage and was effectively de-indexed.
  // The body's first paragraph makes a better description than the heading.
  const description =
    pickLocale(record.body, locale as Locale).replace(/[#*_>`]/g, "").trim().slice(0, 160) ||
    title;

  return buildPageMetadata(locale, {
    title,
    description,
    path: `records/${id}`,
    type: "article",
  });
}

export default async function RecordPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const record = await loadRecord(id);
  if (!record) notFound();

  const t = await getTranslations({ locale, namespace: "records" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tr = await getTranslations({ locale, namespace: "reading" });
  const activeLocale = locale as Locale;
  const title = pickLocale(record.title, activeLocale);
  const body = pickLocale(record.body, activeLocale);
  // Bilingual reading: when the visitor is on yo/pcm, the English original
  // stays one tap away (never duplicated when it is already what they see).
  const englishBody = record.body.en?.trim() ?? "";
  const showEnglish = activeLocale !== "en" && englishBody.length > 0;

  return (
    <article className="mx-auto max-w-3xl px-4 pb-16 pt-24 sm:pb-24 sm:pt-28">
      <Link
        href="/records"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 transition hover:text-ink"
      >
        <span aria-hidden>&larr;</span>
        {tc("back")}
      </Link>

      {record.image_url && (
        <MediaFrame
          src={record.image_url}
          className="fade-in mt-6 overflow-hidden rounded-2xl ring-1 ring-ink/10"
          imgClassName="h-auto w-full object-cover"
        />
      )}

      <header className="fade-in mt-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-xs font-medium text-brand-blue ring-1 ring-brand-blue/20">
            {t(`types.${record.type}`)}
          </span>
          <time dateTime={record.date} className="text-ink/70">
            {formatDay(record.date, activeLocale)}
          </time>
        </div>

        <h1 className="mt-4 text-balance display text-3xl leading-tight sm:text-4xl">
          {title}
        </h1>
        <span
          className="mt-5 block h-1 w-10 rounded-full bg-accent"
          aria-hidden
        />

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <ShareLinks url={`${siteUrl}/${locale}/records/${id}`} title={title} />
          <ReadAloud text={markdownToPlainText(body)} />
          <PrintButton />
        </div>
      </header>

      {record.video_url && (
        <div className="fade-in mt-8 overflow-hidden rounded-2xl bg-ink ring-1 ring-ink/10">
          <video
            src={record.video_url}
            controls
            preload="metadata"
            playsInline
            className="h-auto w-full"
          />
        </div>
      )}

      <div className="mt-6">
        <Markdown>{body}</Markdown>
      </div>

      {showEnglish ? (
        <details className="mt-10 rounded-2xl border border-ink/10 bg-cloud/40 p-4 sm:p-5">
          <summary className="cursor-pointer text-sm font-semibold text-ink/80 marker:text-accent">
            {tr("alsoEnglish")}
          </summary>
          <div className="mt-4">
            <Markdown>{englishBody}</Markdown>
          </div>
        </details>
      ) : null}

      <div className="mt-10">
        <QrCode
          url={`${siteUrl}/${locale}/records/${id}`}
          label={tr("scanToOpen")}
        />
      </div>
    </article>
  );
}
