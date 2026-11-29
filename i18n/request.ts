import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import en from "../messages/en.json";

// `requestLocale` is the [locale] segment matched by the middleware. If it is
// missing or unknown we fall back to English rather than 404 here; the layout
// does the real validity check so unknown segments still render notFound().
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale =
    requested && routing.locales.includes(requested as (typeof routing.locales)[number])
      ? requested
      : routing.defaultLocale;

  // English is the default and the fallback. We deep-merge the active locale
  // over the full English catalog so any key not yet translated in yo/pcm
  // renders its English string instead of throwing MISSING_MESSAGE. Real
  // translations still win because they overwrite the English base.
  const active =
    locale === routing.defaultLocale
      ? en
      : (await import(`../messages/${locale}.json`)).default;

  return {
    locale,
    messages: deepMerge(en as Dict, active as Dict),
  };
});

// A locale message tree: strings at the leaves, nested objects above. Matches
// the shape of messages/*.json (no arrays), and is assignable to next-intl's
// AbstractIntlMessages, unlike a Record of `unknown`.
type Dict = { [key: string]: string | Dict };

// Recursively overlay `override` onto `base`. Objects merge key-by-key; any
// string leaf in `override` replaces the base value. Missing keys keep the
// base (English) value.
function deepMerge(base: Dict, override: Dict): Dict {
  const out: Dict = { ...base };
  for (const key of Object.keys(override)) {
    const b = base[key];
    const o = override[key];
    if (isPlainObject(b) && isPlainObject(o)) {
      out[key] = deepMerge(b, o);
    } else {
      out[key] = o;
    }
  }
  return out;
}

function isPlainObject(v: unknown): v is Dict {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
