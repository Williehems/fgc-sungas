// ─────────────────────────────────────────────────────────────────────────────
// IMAGE REGISTRY
//
// Every photo on the site is declared here, so swapping a photo (for the
// church's own photography, say) is a one-file change. All files live in
// /public and are served locally, so there is no external dependency and no
// next.config remote-image allowlist to maintain.
//
// The current set is licensed gospel-church photography: five Pexels photos
// (free licence, no attribution required) and one Wikimedia Commons photo
// released under CC0. None of them legally needs a credit, but we credit every
// photo anyway so the source is visible wherever it appears; keep
// <PhotoCredit> rendered while a `credit` is set. To swap in the church's own
// photo for any role, save it into /public and update the `src` (and clear
// `credit`, since our own photos need none).
//
// Sizing: all six are landscape (4:3 to 3:2); overlays darken the photo to
// keep white text legible, so subjects that sit off-centre read best.
// ─────────────────────────────────────────────────────────────────────────────

export type SiteImage = {
  src: string;
  /** Empty string = decorative (a nearby heading carries the meaning). */
  alt: string;
  /** Attribution shown small and low-contrast where the photo appears. */
  credit?: string;
  /** Licence/source page for the credit; renders the credit as a link. */
  creditUrl?: string;
};

export const images = {
  // Full-bleed home hero: a Lagos church choir singing. Decorative, because
  // the h1 carries the meaning.
  hero: {
    src: "/hero.webp",
    alt: "",
    credit: "Photo: Megwara Favour / Pexels",
    creditUrl:
      "https://www.pexels.com/photo/energetic-church-choir-singing-in-lagos-30550589/",
  },
  // "Plan a visit" CTA banner: a worship band leading a service.
  ctaVisit: {
    src: "/cta-visit.webp",
    alt: "A worship band playing on stage in front of lit crosses, seen from the congregation",
    credit: "Photo: Brett Sayles / Pexels",
    creditUrl:
      "https://www.pexels.com/photo/musicians-and-singers-on-stage-12044265/",
  },
  // Giving / generosity CTA banner: the offering basket passing through pews.
  ctaGive: {
    src: "/cta-give.webp",
    alt: "A woman carrying a woven offering basket through the pews during a church service",
    credit: "Photo: Mawakhiwe / Wikimedia Commons / CC0",
    creditUrl:
      "https://commons.wikimedia.org/wiki/File:Passing_a_basket_for_Giving_ritual.jpg",
  },
  // About page banner: a congregation standing in worship.
  pageAbout: {
    src: "/page-about.webp",
    alt: "A congregation standing in worship with hands raised during a church service",
    credit: "Photo: Caleb Oquendo / Pexels",
    creditUrl:
      "https://www.pexels.com/photo/crowd-engaging-in-live-worship-event-indoors-35555152/",
  },
  // Worship / records / study banner: a hymn book and Bible on a church pew.
  pageWorship: {
    src: "/page-worship.webp",
    alt: "A hymn book and a Bible resting on a wooden pew during a church service",
    credit: "Photo: Zeal Creative Studios / Pexels",
    creditUrl:
      "https://www.pexels.com/photo/church-interior-with-hymn-book-and-bible-in-focus-32632182/",
  },
  // Contact / visit banner: an aerial view of Lagos Island.
  pageContact: {
    src: "/page-contact.webp",
    alt: "An aerial view of Lagos Island with busy roads and high-rise buildings",
    credit: "Photo: Taiwo Samson / Pexels",
    creditUrl:
      "https://www.pexels.com/photo/aerial-view-of-lagos-city-skyline-and-urban-landscape-41086845/",
  },
} satisfies Record<string, SiteImage>;
