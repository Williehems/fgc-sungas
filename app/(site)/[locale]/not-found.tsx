import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";

// Rendered inside the locale root layout, so header, footer and the locale-aware
// Link all work here, and the copy follows the visitor's language (it used to be
// hardcoded English on all three locales).
export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#1f2a37] px-4 pb-24 pt-32 text-center">
      <span className="mx-auto block h-1 w-14 rounded-full bg-accent" aria-hidden />

      <p className="display mt-6 text-6xl text-white/20 sm:text-7xl" aria-hidden>
        404
      </p>

      <h1 className="display mt-3 text-balance text-3xl leading-tight text-white sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-balance text-lg text-white/70">
        {t("body")}
      </p>

      <Link href="/" className="btn-donate group mt-8">
        {t("cta")}
        <span
          className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
          aria-hidden
        >
          &rarr;
        </span>
      </Link>
    </div>
  );
}
