import { getTranslations, setRequestLocale } from "next-intl/server";
import { EmptyState } from "@/components/empty-state";
import { MediaFrame } from "@/components/media-frame";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { listPictures } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

// Pictures are uploaded in /admin, so refresh periodically.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "gallery" });
  const title = t("heading");
  const description = t("intro");
  const path = "gallery";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "gallery" });
  const pictures = await listPictures();

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {pictures.length === 0 ? (
          <EmptyState>{t("empty")}</EmptyState>
        ) : (
          <Reveal
            as="ul"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {pictures.map((picture) => {
              const alt = picture.alt || picture.title || t("photoAlt");
              return (
                <li key={picture.id}>
                  <a
                    href={picture.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("openPhoto")}: ${alt}`}
                    className="group block overflow-hidden rounded-2xl bg-ink/[0.04] ring-1 ring-ink/10 transition hover:ring-ink/25"
                  >
                    <MediaFrame
                      src={picture.url}
                      alt={alt}
                      className="aspect-square"
                      imgClassName="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {picture.title && (
                      <p className="truncate px-3 py-2 text-xs text-ink/70">
                        {picture.title}
                      </p>
                    )}
                  </a>
                </li>
              );
            })}
          </Reveal>
        )}
      </div>
    </>
  );
}
