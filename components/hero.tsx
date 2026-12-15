import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/reveal";
import { images } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";
import { liveServiceAt } from "@/lib/service-live";
import type { PublicService } from "@/lib/service-schedule";

// Full-bleed photo hero in the "My Religion" idiom: a landscape photo fills the
// band, a slate colour overlay (`.overlay-photo::after`) keeps white text
// legible, and the content sits above it. Playfair italic eyebrow, heavy
// Poppins display headline, then the two theme CTAs (solid accent + outline).
export function Hero({
  services = siteConfig.services,
  livestreamUrl,
}: {
  /** Admin-saved schedule (see lib/site-settings.ts); static config if omitted. */
  services?: readonly PublicService[];
  /** Watch link, shown only while a service is live. Null hides it. */
  livestreamUrl?: string | null;
}) {
  const t = useTranslations();
  // The page revalidates every 60 seconds. Only a service with a confirmed
  // end time can be live, so this never guesses.
  const live = liveServiceAt(new Date(), services);

  const livePill =
    "mb-5 inline-flex max-w-full items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white ring-1 ring-white/25";
  const liveContent = live ? (
    <>
      <span
        className="h-2 w-2 shrink-0 rounded-full bg-white motion-safe:animate-pulse"
        aria-hidden
      />
      <span className="min-w-0 sm:hidden">
        {t("services.liveNowShort", { end: live.endTime ?? "" })}
      </span>
      <span className="hidden min-w-0 sm:inline">
        {t("services.liveNow", {
          name: t(`services.${live.serviceKey}`),
          end: live.endTime ?? "",
        })}
      </span>
    </>
  ) : null;

  return (
    <section className="overlay-photo relative isolate flex min-h-[34rem] items-center overflow-hidden sm:min-h-[40rem] lg:min-h-[44rem]">
      <Image
        src={images.hero.src}
        alt={images.hero.alt}
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-28 sm:pb-20 sm:pt-36 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          {live ? (
            livestreamUrl ? (
              <a
                href={livestreamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${livePill} transition hover:bg-accent-dark`}
              >
                {liveContent}
                <span className="underline underline-offset-2">
                  {t("services.watchLive")}
                </span>
              </a>
            ) : (
              <p className={livePill}>{liveContent}</p>
            )
          ) : null}

          <p className="eyebrow text-lg text-white/90 sm:text-xl">
            {t("site.tagline")}
          </p>

          <h1 className="display mt-4 text-balance text-5xl text-white sm:text-7xl lg:text-8xl">
            {t("hero.heading")}
          </h1>

          <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-white/85 sm:text-lg">
            {t("hero.subheading")}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/visit" className="btn-donate group">
              {t("hero.ctaPrimary")}
              <span
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              >
                &rarr;
              </span>
            </Link>
            <a href="#services" className="pill-ghost pill-ghost-invert">
              {t("hero.ctaSecondary")}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
