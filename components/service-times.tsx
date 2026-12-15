import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site-config";
import { liveServiceAt } from "@/lib/service-live";
import type { PublicService } from "@/lib/service-schedule";
import { weekdayName } from "@/lib/weekday";

function ServiceIcon({ serviceKey }: { serviceKey: string }) {
  if (serviceKey === "sunday") {
    return (
      <svg className="h-5 w-5 text-brand-red" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (serviceKey === "midweek") {
    return (
      <svg className="h-5 w-5 text-brand-goldDark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5 text-brand-blue" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

// Shared between Home and Plan Your Visit.
export function ServiceTimes({
  className = "",
  id,
  services = siteConfig.services,
}: {
  className?: string;
  id?: string;
  /** Admin-saved schedule (see lib/site-settings.ts); static config if omitted. */
  services?: readonly PublicService[];
}) {
  const t = useTranslations("services");
  const th = useTranslations("hero");
  const locale = useLocale();

  // The schedule is admin-editable now, so guard it the same way as the home
  // page's "latest records" strip: a heading over a blank card is worse than
  // no section at all.
  if (!services.length) return null;

  // The page is revalidated every 60 seconds, so "on now" can be at most a
  // minute stale. A service without a confirmed end time is never marked live.
  const live = liveServiceAt(new Date(), services);

  return (
    <section id={id} className={`scroll-mt-24 ${className}`}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="eyebrow text-center text-sm font-semibold tracking-wider uppercase text-accent">
          {t("eyebrow")}
        </p>
        <h2 className="display mt-2 text-center text-3xl text-ink sm:text-4xl">
          {t("heading")}
        </h2>

        <div className="mt-8 overflow-hidden rounded-3xl bg-white shadow-xl shadow-ink/5 ring-1 ring-ink/10">
          <ul className="divide-y divide-ink/[0.07]">
            {services.map((s) => {
              const isSunday = s.serviceKey === "sunday";
              const isLive = live?.serviceKey === s.serviceKey;
              return (
                <li
                  key={s.serviceKey}
                  className={`flex flex-col gap-3 p-5 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5 ${
                    isLive
                      ? "bg-brand-red/[0.07]"
                      : isSunday
                        ? "bg-brand-red/[0.03]"
                        : "hover:bg-cloud/50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cloud shadow-inner ring-1 ring-ink/10">
                      <ServiceIcon serviceKey={s.serviceKey} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-base font-bold ${isSunday ? "text-ink" : "text-ink/90"}`}>
                          {t(s.serviceKey)}
                        </span>
                        {isLive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-white motion-safe:animate-pulse"
                              aria-hidden
                            />
                            {t("live")}
                          </span>
                        ) : isSunday ? (
                          <span className="rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent-dark">
                            {t("featured")}
                          </span>
                        ) : null}
                        {s.online ? (
                          <span className="rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-blue ring-1 ring-brand-blue/20">
                            {t("online")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <span className="self-start rounded-full bg-cloud px-4 py-1.5 text-sm font-bold tabular-nums text-ink shadow-sm ring-1 ring-ink/10 sm:self-auto">
                    {weekdayName(locale, s.weekday)} · {s.time}
                    {s.endTime ? ` - ${s.endTime}` : ""}
                  </span>
                </li>
              );
            })}
          </ul>

          {siteConfig.otherServices.length > 0 && (
            <ul className="divide-y divide-ink/[0.07] border-t border-ink/[0.07]">
              {siteConfig.otherServices.map((s) => (
                <li
                  key={s.name}
                  className="flex items-center justify-between gap-3 p-5 sm:px-6 sm:py-5"
                >
                  <span className="text-base font-bold text-ink/90">
                    {s.name}
                  </span>
                  <span className="rounded-full bg-cloud px-4 py-1.5 text-sm font-bold tabular-nums text-ink shadow-sm ring-1 ring-ink/10">
                    {weekdayName(locale, s.weekday)} · {s.time}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col items-center justify-between gap-3 border-t border-ink/[0.07] bg-cloud/50 px-6 py-4 sm:flex-row">
            <span className="text-xs text-ink/70">
              📍 {siteConfig.address.line}, {siteConfig.address.city}
            </span>
            <Link
              href="/visit"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent transition hover:text-accent-dark hover:underline"
            >
              {th("ctaPrimary")} &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
