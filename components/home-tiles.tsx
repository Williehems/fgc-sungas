import { useTranslations } from "next-intl";
import type { SVGProps } from "react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/reveal";

// The logo's four quadrants as the site's primary navigation, rebuilt as a
// solid four-colour band borrowed from the reference church theme: each quadrant
// is a flat brand-coloured panel with a heavy display heading, a thin line
// glyph, and a ghost-pill call to action that surfaces on hover. Two columns
// even on a phone so the four-square identity survives. The gold panel carries
// ink text (white on gold fails contrast); the darker panels carry white.
//
// Tailwind cannot see interpolated class names, so every colour is a literal.

function DocGlyph(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
      <path d="M6 3h8l4 4v14H6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 3v4h4M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function ChatGlyph(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
      <path d="M4 5h16v11H8l-4 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 9h8M8 12h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function BookGlyph(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
      <path d="M12 6c-2-1.3-4-1.6-6-1.4V18c2-.2 4 .1 6 1.4 2-1.3 4-1.6 6-1.4V4.6c-2-.2-4 .1-6 1.4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 6v13.4" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
function PinGlyph(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...p}>
      <path d="M12 21c4-4.5 6-7.6 6-10.5A6 6 0 0 0 6 10.5C6 13.4 8 16.5 12 21z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="10.5" r="2.2" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

const tiles = [
  {
    key: "bibleStudy",
    href: "/bible-study",
    panel: "bg-brand-red",
    fg: "text-white",
    sub: "text-white",
    scrim: "bg-black/15",
    glyphBg: "bg-white/20",
    pill: "pill-ghost-invert",
    Glyph: BookGlyph,
  },
  {
    key: "records",
    href: "/records",
    panel: "bg-brand-blue",
    fg: "text-white",
    sub: "text-white",
    scrim: "bg-black/10",
    glyphBg: "bg-white/20",
    pill: "pill-ghost-invert",
    Glyph: DocGlyph,
  },
  {
    key: "welcomeMessages",
    href: "/welcome-messages",
    panel: "bg-brand-gold",
    fg: "text-ink",
    sub: "text-ink/80",
    scrim: "bg-transparent",
    glyphBg: "bg-ink/10",
    pill: "border-ink/25 text-ink hover:bg-ink/10",
    Glyph: ChatGlyph,
  },
  {
    key: "visit",
    href: "/visit",
    panel: "bg-brand-magenta",
    fg: "text-white",
    sub: "text-white",
    scrim: "bg-black/15",
    glyphBg: "bg-white/20",
    pill: "pill-ghost-invert",
    Glyph: PinGlyph,
  },
] as const;

export function HomeTiles() {
  const t = useTranslations();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      {/* One column on phones so each quadrant has room to breathe; back to
          the 2-column logo geometry from sm up. */}
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl shadow-xl shadow-ink/10 ring-1 ring-ink/10 sm:grid-cols-2">
        {tiles.map((tile, i) => (
          <Reveal key={tile.key} delay={i * 70}>
            <Link
              href={tile.href}
              className={`group relative flex min-h-[12rem] flex-col p-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:min-h-[16rem] sm:p-9 ${tile.panel} ${tile.fg} focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
            >
              {/* Contrast scrim: keeps white copy at AA on the bright brand
                  panels without changing the logo colours. */}
              <div
                className={`pointer-events-none absolute inset-0 ${tile.scrim}`}
                aria-hidden
              />

              {/* Soft sheen on hover */}
              <div
                className="pointer-events-none absolute inset-0 bg-white/0 transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:bg-white/10"
                aria-hidden
              />

              <span
                className={`relative inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-110 sm:h-14 sm:w-14 ${tile.glyphBg} shadow-sm`}
              >
                <tile.Glyph className="h-6 w-6 sm:h-7 sm:w-7" />
              </span>

              <h2 className="display relative mt-5 text-xl leading-tight sm:text-3xl">
                {t(`tiles.${tile.key}.title`)}
              </h2>
              <p className={`relative mt-2 text-xs leading-relaxed sm:text-sm ${tile.sub}`}>
                {t(`tiles.${tile.key}.subtitle`)}
              </p>

              <span
                className={`relative mt-auto inline-flex w-fit translate-y-1 items-center gap-2 pt-6 text-xs font-semibold tracking-wider uppercase opacity-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 motion-safe:group-hover:translate-y-0 ${tile.pill}`}
              >
                {t("common.readMore")}
                <span
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  aria-hidden
                >
                  &rarr;
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
