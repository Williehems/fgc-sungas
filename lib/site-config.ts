// Church-wide constants. Proper nouns (name, address) live here as literals;
// day labels and section headings are translated via messages/*.json.
//
// NOTE: service names/times and social handles below are best-guess placeholders
// pending confirmation from the church. `serviceKey` maps to `services.*` in the
// message catalogs.

import type { ScheduledService } from "@/lib/service-live";

export type Social = {
  facebook: string;
  youtube: string;
  whatsapp: string;
  email: string;
  phone: string;
};

// Defined as plain strings (not `""` literals) so the empty placeholders are
// real `string` values, so `if (s.whatsapp)` type-checks without casts. Typed
// separately from `siteConfig` so the parent `as const` can still narrow the
// `services[]` entries to literal `serviceKey` values (needed by t()).
const social: Social = {
  facebook: "",
  youtube: "",
  whatsapp: "",
  email: "",
  phone: "",
};

export const siteConfig = {
  name: "Foursquare Gospel Church, Sungas",
  shortName: "FGC Sungas",
  // Motto, kept as a literal; rendered under the logo.
  tagline: "Land of Fulfilled Destiny",

  address: {
    line: "8th Kadiri Street, Bariga",
    city: "Shomolu, Lagos",
    country: "Nigeria",
  },

  // Real Google Maps pin for the church ("Foursquare Gospel Church, Sungas").
  // Coordinates are taken from the church's own Maps place so the embedded map
  // lands on the building itself, not a fuzzy address match. `url` is the short
  // link the church shared, used for the map card's "open in Maps" button.
  map: {
    lat: 6.5338921,
    lng: 3.3868083,
    url: "https://maps.app.goo.gl/vgQVcyjoiBNVcJgJ7",
  },

  // Rendered day-by-day. `serviceKey` resolves to a translated name.
  // `weekday` is 0 = Sunday ... 6 = Saturday and is formatted with the visitor's
  // locale, so "Midweek Service" now says Tuesday instead of showing only a time.
  // `endTime` is set only where the church confirmed it. It lets the site show
  // a service as running now; services without one are never marked live.
  // All three were confirmed by Williams on 2026-12-06: Sunday 8:00 AM to
  // 12:00 PM, Tuesday 6:00 PM plus two hours, Thursday 7:00 PM plus one hour.
  services: [
    {
      serviceKey: "sunday",
      weekday: 0,
      time: "8:00 AM",
      endTime: "12:00 PM",
      online: false,
    },
    {
      serviceKey: "midweek",
      weekday: 2,
      time: "6:00 PM",
      endTime: "8:00 PM",
      online: false,
    },
    {
      serviceKey: "bibleStudy",
      weekday: 4,
      time: "7:00 PM",
      endTime: "8:00 PM",
      online: true,
    },
  ] as ReadonlyArray<ScheduledService & { online: boolean }>,

  // Friday and any other services the church runs are not listed yet because
  // Williams has not supplied their names and times. Add them here when known;
  // empty entries are never rendered.
  otherServices: [] as Array<{
    name: string;
    weekday: number;
    time: string;
  }>,

  // Only entries with a non-empty value are rendered. `social` is declared
  // just above as a typed (`Social`) plain-string object, so the parent `as
  // const` keeps services/name literal while social stays widened, so no
  // downstream `as string` casts required for the empty placeholders.
  social,
} as const;

export type SiteConfig = typeof siteConfig;
