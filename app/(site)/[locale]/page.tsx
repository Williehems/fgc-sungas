import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { Hero } from "@/components/hero";
import { NextEvent } from "@/components/next-event";
import { ServiceTimes } from "@/components/service-times";
import { HomeTiles } from "@/components/home-tiles";
import { Reveal } from "@/components/reveal";
import { formatDay } from "@/lib/dates";
import { verseForDate } from "@/lib/daily-verse";
import { pickLocale } from "@/lib/i18n-content";
import { badge } from "@/lib/badge";
import { listEvents, listRecords } from "@/lib/queries";
import { images } from "@/lib/images";
import { getLivestreamUrl, getServices } from "@/lib/site-settings";

// Content is admin-published (the latest-records strip), so the home page must
// not freeze at build time. A minute is a fine ceiling.
export const revalidate = 60;

// The "My Religion" home rhythm: a full-bleed photo hero, then alternating
// light content sections and full-bleed photographic CTA banners, each an
// emotional beat that also surfaces an inner page. No four-colour quadrant
// band — the theme leads with photography and editorial type instead.
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const activeLocale = locale as Locale;
  const [latest, events, services, livestreamUrl] = await Promise.all([
    listRecords(3),
    listEvents(),
    getServices(),
    getLivestreamUrl(),
  ]);
  const verse = verseForDate(new Date());

  return (
    <>
      <Hero services={services} livestreamUrl={livestreamUrl} />

      {/* The soonest event, tucked under the hero so a first-time visitor sees
          the next dated invitation before the welcome copy. Renders nothing
          when the events table has nothing upcoming. */}
      <NextEvent events={events} />

      {/* Verse of the day: a quiet band, one scripture per day from a curated
          list (no DB, no network). Same verse for every visitor that day. */}
      {verse ? (
        <section
          aria-labelledby="verse-of-the-day"
          className="border-b border-ink/5 bg-cloud/40"
        >
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <p className="eyebrow text-sm">{t("dailyVerse.heading")}</p>
            <blockquote id="verse-of-the-day" className="mt-3 max-w-3xl">
              <p className="font-accent text-xl italic leading-relaxed text-ink/85 sm:text-2xl">
                &ldquo;{pickLocale(verse.text, activeLocale)}&rdquo;
              </p>
              <cite className="mt-2 block text-sm font-semibold not-italic text-accent">
                {verse.reference}
              </cite>
            </blockquote>
          </div>
        </section>
      ) : null}

      {/* Hello & welcome: image beside a warm intro, linking to About. */}
      <section className="mx-auto max-w-6xl px-4 py-[var(--section-space)]">
        <Reveal className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-xl shadow-ink/10 ring-1 ring-ink/10">
            <Image
              src={images.pageAbout.src}
              alt={images.pageAbout.alt}
              fill
              sizes="(min-width: 1024px) 40rem, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="eyebrow text-lg">{t("home.welcomeEyebrow")}</p>
            <h2 className="display mt-3 text-balance text-3xl text-ink sm:text-4xl">
              {t("home.welcomeHeading")}
            </h2>
            <span
              className="mt-5 block h-1 w-10 rounded-full bg-accent"
              aria-hidden
            />
            <p className="mt-6 text-ink/75">{t("about.intro")}</p>
            <p className="mt-4 text-ink/75">{t("about.foursquareBody")}</p>
            <Link href="/about" className="btn-donate group mt-8">
              {t("home.welcomeCta")}
              <span
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              >
                &rarr;
              </span>
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Fourfold Gospel logo pathways: Bible Study, Records, Welcome, Visit.
          Staggered per-tile reveal lives inside HomeTiles itself. */}
      <HomeTiles />

      {/* Full-bleed photo CTA banner: plan your visit. */}
      <section className="overlay-photo relative isolate flex min-h-[24rem] items-center overflow-hidden sm:min-h-[28rem]">
        <Image
          src={images.ctaVisit.src}
          alt={images.ctaVisit.alt}
          fill
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-lg text-white/90">
              {t("home.visitEyebrow")}
            </p>
            <h2 className="display mt-3 text-balance text-4xl text-white sm:text-5xl">
              {t("home.visitHeading")}
            </h2>
            <p className="mt-6 max-w-xl text-balance text-white/85 sm:text-lg">
              {t("home.visitBody")}
            </p>
            <Link href="/visit" className="btn-donate group mt-9">
              {t("hero.ctaPrimary")}
              <span
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              >
                &rarr;
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Latest records: three photo-free preview cards. Hidden when the
          archive is empty (e.g. before DATABASE_URL is set) so the home page
          never shows a bare heading over nothing. */}
      {latest.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-[var(--section-space)]">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-lg">{t("home.latestEyebrow")}</p>
                <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">
                  {t("home.latestHeading")}
                </h2>
              </div>
              <Link
                href="/records"
                className="pill-ghost shrink-0"
              >
                {t("home.latestViewAll")}
              </Link>
            </div>
          </Reveal>

          <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((record, i) => (
              <Reveal key={record.id} as="li" delay={i * 80}>
                <Link
                  href={`/records/${record.id}`}
                  className="group flex h-full flex-col rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10 transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink/10 hover:ring-accent/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge[record.type]}`}
                    >
                      {t(`records.types.${record.type}`)}
                    </span>
                    <time
                      dateTime={record.date}
                      className="font-accent italic text-ink/70"
                    >
                      {formatDay(record.date, activeLocale)}
                    </time>
                  </div>

                  <h3 className="mt-3 text-balance display text-lg leading-snug text-ink">
                    {pickLocale(record.title, activeLocale)}
                  </h3>

                  <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    {t("common.readMore")}
                    <span
                      className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                      aria-hidden
                    >
                      &rarr;
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      ) : null}

      {/* id matches the hero's secondary CTA anchor. */}
      <ServiceTimes
        id="services"
        services={services}
        className="pb-[var(--section-space)]"
      />

      {/* Full-bleed photo CTA banner: come and see / about the church. */}
      <section className="overlay-photo relative isolate flex min-h-[24rem] items-center overflow-hidden sm:min-h-[28rem]">
        <Image
          src={images.ctaGive.src}
          alt={images.ctaGive.alt}
          fill
          sizes="100vw"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <p className="eyebrow text-lg text-white/90">
              {t("home.communityEyebrow")}
            </p>
            <h2 className="display mt-3 text-balance text-4xl text-white sm:text-5xl">
              {t("home.communityHeading")}
            </h2>
            <p className="mt-6 max-w-xl text-balance text-white/85 sm:text-lg">
              {t("home.communityBody")}
            </p>
            <Link href="/about" className="btn-donate group mt-9">
              {t("home.communityCta")}
              <span
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              >
                &rarr;
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
