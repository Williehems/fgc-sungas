import { useTranslations } from "next-intl";
import { siteConfig } from "@/lib/site-config";

// Keyless Google Maps embed pointed at the church's real pin. The coordinates
// come from the church's own Maps place (site-config `map`), so the marker
// lands on the building rather than a fuzzy address match. The reliable keyless
// form is the bare `maps.google.com/maps?q=lat,lng&output=embed`: adding a
// `(label)` parenthetical or using the www host makes the frame render blank.
// This needs no API key, fine at congregation scale; swap for the official Maps
// Embed API if traffic ever warrants it. Reused by Visit and Contact.
export function MapEmbed({ title }: { title: string }) {
  const t = useTranslations("common");
  const { lat, lng, url } = siteConfig.map;

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-ink/5 ring-1 ring-ink/10">
      <iframe
        title={title}
        src={`https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-72 w-full border-0 sm:h-80"
      />
      <div className="flex flex-col items-start justify-between gap-3 border-t border-ink/[0.07] bg-cloud/40 p-5 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-sm font-bold text-ink">{siteConfig.address.line}</p>
          <p className="text-xs text-ink/70">
            {siteConfig.address.city}, {siteConfig.address.country}
          </p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand-blue px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-brand-blue/20 transition hover:bg-brand-blue/90 active:scale-95"
        >
          {t("openInMaps")}
          <span aria-hidden>&rarr;</span>
        </a>
      </div>
    </div>
  );
}
