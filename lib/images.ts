// ─────────────────────────────────────────────────────────────────────────────
// IMAGE REGISTRY
//
// Every photo on the site is declared here, so swapping a photo (for the
// church's own photography, say) is a one-file change. All files live in
// /public and are served locally, so there is no external dependency and no
// next.config remote-image allowlist to maintain.
//
// The current set is curated free stock from Unsplash (Unsplash License, no
// attribution legally required but credited below out of courtesy). To swap in
// the church's own photo for any role, save it into /public and update the
// `src` (and clear `credit`, since our own photos need none).
//
// Sizing: hero and full-bleed banners want a landscape crop (roughly 3:2 or
// wider); portrait crops (cta-give, page-contact) suit tall banner columns.
// Overlays darken the photo to keep white text legible, so subjects that sit
// off-centre read best.
// ─────────────────────────────────────────────────────────────────────────────

export type SiteImage = {
  src: string;
  /** Empty string = decorative (a nearby heading carries the meaning). */
  alt: string;
  /** Courtesy credit, shown small and low-contrast where the photo appears. */
  credit?: string;
};

export const images = {
  // Full-bleed home hero. Decorative: the h1 carries the meaning.
  hero: {
    src: "/hero.webp",
    alt: "",
    credit: "Photo: Terren Hurst on Unsplash",
  },
  // "Plan a visit" CTA banner: warm African community gathering.
  ctaVisit: {
    src: "/cta-visit.webp",
    alt: "A colourful outdoor gathering of an African community, people in beaded ornaments and traditional robes",
    credit: "Photo: Ian Macharia on Unsplash",
  },
  // Giving / generosity CTA banner (portrait): African cultural celebration.
  ctaGive: {
    src: "/cta-give.webp",
    alt: "A group gathered outdoors at an African cultural celebration with drummers and dancers",
    credit: "Photo: Ayano Tosin on Unsplash",
  },
  // About page banner: a man seated on a wooden bench during a church service.
  pageAbout: {
    src: "/page-about.webp",
    alt: "A man in a white dress shirt seated on a wooden bench during a church service",
    credit: "Photo: Clive Thibela on Unsplash",
  },
  // Worship / records / study banner: a hand raised in worship.
  pageWorship: {
    src: "/page-worship.webp",
    alt: "A man standing before a stage with one hand raised in worship",
    credit: "Photo: Hanna Morris on Unsplash",
  },
  // Contact / visit banner (portrait): a Lagos street scene.
  pageContact: {
    src: "/page-contact.webp",
    alt: "A woman in a blue coat and patterned headwrap on a street in Lagos, Nigeria",
    credit: "Photo: Ben Iwara on Unsplash",
  },
} satisfies Record<string, SiteImage>;
