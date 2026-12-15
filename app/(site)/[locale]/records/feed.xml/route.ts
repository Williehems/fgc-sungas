import { pickLocale } from "@/lib/i18n-content";
import { listRecords } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";
import { siteUrl } from "@/lib/site-url";
import { escapeXml } from "@/lib/xml";
import type { Locale } from "@/i18n/routing";

// GET /[locale]/records/feed.xml -> RSS 2.0 of the records archive, so the
// church's minutes and reports can be followed in a reader or piped into
// something else. English is the feed language; each item carries the title and
// excerpt in the requested locale with the English fallback.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string }> },
) {
  const { locale } = await params;
  const activeLocale = locale as Locale;
  const records = await listRecords(50);
  const now = new Date().toUTCString();

  const items = records
    .map((record) => {
      const title = pickLocale(record.title, activeLocale);
      const body = pickLocale(record.body, activeLocale)
        .replace(/[#*_>`]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 400);
      const link = `${siteUrl}/${locale}/records/${record.id}`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${new Date(`${record.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(body)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)} - Records</title>
    <link>${escapeXml(`${siteUrl}/${locale}/records`)}</link>
    <description>${escapeXml("Meeting minutes, ministry reports and church summaries.")}</description>
    <language>${locale}</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${escapeXml(`${siteUrl}/${locale}/records/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
