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
// Provenance. No credit is rendered on the site: the hero was supplied locally
// and the rest are Pexels or CC0, none of which requires attribution. Keep this
// list accurate so a later editor can check a licence or fetch a clean copy.
// - /hero-church.jpg: the church building (front entrance, Fourfold Gospel
//   emblem), photographed by the church and supplied locally on 2026-12-18,
//   from 20261213_160712.jpg (resized to 2400px wide, quality 82). Replaces
//   /hero.webp (a drumming group in the church hall, also supplied locally).
// - /cta-visit.webp: Pexels 12044265, Brett Sayles, Pexels licence.
// - /cta-give.webp: Wikimedia Commons, "Passing a basket for Giving ritual",
//   Mawakhiwe, CC0.
// - /page-about.webp: Pexels 35555152, Caleb Oquendo, Pexels licence.
// - /page-worship.webp: Pexels 32632182, Zeal Creative Studios, Pexels licence.
// - /page-contact.webp: Pexels 41086845, Taiwo Samson, Pexels licence.
//
// Sizing: all six are landscape (4:3 to 3:2); overlays darken the photo to
// keep white text legible, so subjects that sit off-centre read best. The hero
// fills a tall phone slot (about 390 by 544), so a 4:3 photo is cropped and
// scaled there; check the phone crop, not only the desktop one.
// ─────────────────────────────────────────────────────────────────────────────

export type SiteImage = {
  src: string;
  /** Empty string = decorative (a nearby heading carries the meaning). */
  alt: string;
};

export const images = {
  // Full-bleed home hero: the church building itself, seen from the street.
  // Decorative, because the h1 carries the meaning.
  hero: {
    src: "/hero-church.jpg",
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
