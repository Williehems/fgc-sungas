import type { SiteImage } from "@/lib/images";

// On-image attribution for the licensed photographs (Pexels plus the
// Creative Commons entries in lib/images.ts). The credit sits in a small dark
// pill at the bottom-right of the photo's nearest positioned ancestor, so the
// source and licence are honoured wherever the photo appears without a
// separate credits page. The pill itself is click-through; only the source
// link catches the pointer, so it never blocks the CTA underneath it.
export function PhotoCredit({
  image,
  className = "",
  placement = "bottom",
}: {
  image: SiteImage;
  className?: string;
  /** "top" keeps the hero credit clear of the Next Event card that overlaps it. */
  placement?: "top" | "bottom";
}) {
  if (!image.credit) return null;

  return (
    <span
      className={`pointer-events-none absolute ${
        placement === "top" ? "top-20" : "bottom-2"
      } right-3 z-10 max-w-[calc(100%-1.5rem)] rounded bg-ink/60 px-1.5 py-0.5 text-right text-[10px] leading-tight text-white/80 break-words ${className}`}
    >
      {image.creditUrl ? (
        <a
          href={image.creditUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto inline-flex min-h-[24px] items-center underline underline-offset-2"
        >
          {image.credit}
        </a>
      ) : (
        image.credit
      )}
    </span>
  );
}
