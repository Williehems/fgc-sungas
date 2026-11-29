// Church-wide constants. Proper nouns (name, address) live here as literals;
// day labels and section headings are translated via messages/*.json.
//
// NOTE: service names/times and social handles below are best-guess placeholders
// pending confirmation from the church. `serviceKey` maps to `services.*` in the
// message catalogs.

export type Social = {
  facebook: string;
  youtube: string;
  whatsapp: string;
  email: string;
  phone: string;
};

// Defined as plain strings (not `""` literals) so the empty placeholders are
// real `string` values — `if (s.whatsapp)` type-checks without casts. Typed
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
  // Motto — kept as a literal; rendered under the logo.
  tagline: "Land of Fulfilled Destiny",

  address: {
    line: "8th Kadiri Street, Bariga",
    city: "Shomolu, Lagos",
    country: "Nigeria",
  },

  // Real Google Maps pin for the church ("Foursquare Gospel Church, Sungas").
  // Coordinates are taken from the church's own Maps place so the embedded map
  // lands on the building itself, not a fuzzy address match. `url` is the short
  // link the church shared, used for the "open in Maps" / directions affordance.
  map: {
    lat: 6.5338921,
    lng: 3.3868083,
    url: "https://maps.app.goo.gl/vgQVcyjoiBNVcJgJ7",
  },

  // Rendered day-by-day. `serviceKey` resolves to a translated name.
  services: [
    { serviceKey: "sunday", time: "8:00 AM", online: false },
    { serviceKey: "midweek", time: "6:00 PM", online: false },
    { serviceKey: "bibleStudy", time: "7:00 PM", online: true },
  ],

  // Only entries with a non-empty value are rendered. `social` is declared
  // just above as a typed (`Social`) plain-string object, so the parent `as
  // const` keeps services/name literal while social stays widened — no
  // downstream `as string` casts required for the empty placeholders.
  social,
} as const;

export type SiteConfig = typeof siteConfig;
