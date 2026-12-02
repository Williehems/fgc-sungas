import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { pickLocale } from "@/lib/i18n-content";
import { listLeaders } from "@/lib/queries";
import { images } from "@/lib/images";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/metadata";

// Leaders are edited in /admin, so refresh periodically.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  const title = t("heading");
  const description = t("intro");
  const path = "about";
  return buildPageMetadata(locale, { title, description, path });
}

// The four brand colors, echoing the emblem's quadrants beside the Foursquare
// section. Literal classes so Tailwind keeps them.
const emblem = [
  "bg-brand-red",
  "bg-brand-blue",
  "bg-brand-gold",
  "bg-brand-magenta",
];

const pillars = [
  {
    title: { en: "Jesus the Savior", yo: "Jésù Olùgbàlà", pcm: "Jesus our Savior" },
    symbol: { en: "The Cross", yo: "Àgbélébùú", pcm: "The Cross" },
    scripture: "Acts 4:12",
    color: "border-brand-red/30 hover:border-brand-red",
    badge: "bg-accent text-white",
    iconColor: "text-brand-red bg-brand-red/10",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 2v20M7 7h10" />
      </svg>
    ),
  },
  {
    title: { en: "Jesus the Baptizer", yo: "Jésù Olùbatisí", pcm: "Jesus wey dey Baptize" },
    symbol: { en: "The Dove", yo: "Àdàbà", pcm: "The Dove" },
    scripture: "Luke 3:16",
    color: "border-brand-gold/40 hover:border-brand-gold",
    badge: "bg-brand-gold text-ink font-bold",
    iconColor: "text-brand-goldDark bg-brand-gold/15",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M19 14c1.5-1 3-3 3-5 0-3-2.5-4-5-2-2 1.5-4 4-6 4H8C5 11 3 8 2 5c0 4 2 8 6 9l-4 4 5-1c3 2 7 2 10-3z" />
      </svg>
    ),
  },
  {
    title: { en: "Jesus the Healer", yo: "Jésù Olùwòsàn", pcm: "Jesus our Healer" },
    symbol: { en: "The Cup", yo: "Ife", pcm: "The Cup" },
    scripture: "1 Peter 2:24",
    color: "border-brand-blue/30 hover:border-brand-blue",
    badge: "bg-brand-blue text-white",
    iconColor: "text-brand-blue bg-brand-blue/10",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M6 3h12v7a6 6 0 0 1-12 0V3z" />
        <path d="M12 16v5M8 21h8" />
      </svg>
    ),
  },
  {
    title: { en: "Jesus the Coming King", yo: "Jésù Ọba Tí Ń Bọ̀", pcm: "Jesus the King wey dey come" },
    symbol: { en: "The Crown", yo: "Adé", pcm: "The Crown" },
    scripture: "1 Thess. 4:16-17",
    color: "border-brand-magenta/30 hover:border-brand-magenta",
    badge: "bg-brand-magentaDark text-white",
    iconColor: "text-brand-magenta bg-brand-magenta/10",
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
      </svg>
    ),
  },
];

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const loc = locale as "en" | "yo" | "pcm";
  const leadership = await listLeaders();

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageAbout}
      />

      <div className="mx-auto max-w-4xl space-y-16 px-4 pb-16 pt-12 sm:pb-24">
        <Reveal as="section">
          <div className="text-center sm:text-left">
            <h2 className="display text-3xl text-ink sm:text-4xl">{t("foursquareHeading")}</h2>
            <div className="mt-3 flex gap-1.5 justify-center sm:justify-start" aria-hidden>
              {emblem.map((c) => (
                <span key={c} className={`h-2.5 w-6 rounded-full ${c}`} />
              ))}
            </div>
            <p className="mt-5 text-lg leading-relaxed text-ink/80">{t("foursquareBody")}</p>
          </div>

          {/* 4-Pillar Grid honoring the 4 logo quadrants */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {pillars.map((p) => (
              <div
                key={p.scripture}
                className={`flex flex-col justify-between rounded-3xl border bg-white p-6 shadow-md shadow-ink/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${p.color}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${p.iconColor}`}>
                      {p.icon}
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink/70">
                      {p.symbol[loc] ?? p.symbol.en}
                    </span>
                  </div>

                  <h3 className="display mt-4 text-xl text-ink">
                    {p.title[loc] ?? p.title.en}
                  </h3>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-ink/[0.07] pt-4">
                  <span className="font-accent text-sm italic text-ink/70">
                    {p.scripture}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${p.badge}`}>
                    Doctrine
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal as="section">
          <h2 className="display text-2xl text-ink">{t("leadershipHeading")}</h2>
          {leadership.length === 0 ? (
            <p className="mt-4 rounded-lg border border-dashed border-ink/15 bg-white/60 px-5 py-6 text-center text-ink/70">
              {t("leadershipEmpty")}
            </p>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2">
              {leadership.map((leader) => (
                <li
                  key={leader.id}
                  className="rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10"
                >
                  <p className="display text-lg text-ink">{leader.name}</p>
                  <p className="font-accent italic text-accent">
                    {pickLocale(leader.role, locale as Locale)}
                  </p>
                  <p className="mt-2 text-sm text-ink/75">
                    {pickLocale(leader.bio, locale as Locale)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </>
  );
}
