// ─────────────────────────────────────────────────────────────────────────────
// IMAGE REGISTRY
//
// Every photo on the site is declared here, so swapping a photo (for the
// church's own photography, say) is a one-file change. All files live in
// /public and are served locally, so there is no external dependency and no
// next.config remote-image allowlist to maintain.
//
// To swap in the church's own photo for any role, save it into /public and
// update the `src` and `alt`.
//
// Sizing: all six are landscape (4:3 to 3:2); overlays darken the photo to
// keep white text legible, so subjects that sit off-centre read best.
// ─────────────────────────────────────────────────────────────────────────────

export type SiteImage = {
  src: string;
  /** Empty string = decorative (a nearby heading carries the meaning). */
  alt: string;
};

export const images = {
  // Full-bleed home hero: a Nigerian church choir band. Decorative, because
  // the h1 carries the meaning.
  hero: {
    src: "/hero.webp",
    alt: "",
  },
  // "Plan a visit" CTA banner: a worship band leading a service.
  ctaVisit: {
    src: "/cta-visit.webp",
    alt: "A worship band playing on stage in front of lit crosses, seen from the congregation",
  },
  // Giving / generosity CTA banner: the offering basket passing through pews.
  ctaGive: {
    src: "/cta-give.webp",
    alt: "A woman carrying a woven offering basket through the pews during a church service",
  },
  // About page banner: a congregation standing in worship.
  pageAbout: {
    src: "/page-about.webp",
    alt: "A congregation standing in worship with hands raised during a church service",
  },
  // Worship / records / study banner: a hymn book and Bible on a church pew.
  pageWorship: {
    src: "/page-worship.webp",
    alt: "A hymn book and a Bible resting on a wooden pew during a church service",
  },
  // Contact / visit banner: an aerial view of Lagos Island.
  pageContact: {
    src: "/page-contact.webp",
    alt: "An aerial view of Lagos Island with busy roads and high-rise buildings",
  },
} satisfies Record<string, SiteImage>;
