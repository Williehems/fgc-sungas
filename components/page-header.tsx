import type { ReactNode } from "react";
import Image from "next/image";
import { PhotoCredit } from "@/components/photo-credit";
import type { SiteImage } from "@/lib/images";

// Shared banner for the static content pages, in the "My Religion" idiom: a
// full-bleed dark slate band (optionally topped with a photo under a slate
// overlay) that begins at the very top of the page. The internal top padding
// clears the fixed site header, so the header's white text stays legible over
// this band. Playfair italic eyebrow, thin accent flourish, heavy Poppins
// display title, then the intro. Keeps About / Visit / Contact / Tenets /
// Events / Records visually of one piece.
export function PageHeader({
  title,
  intro,
  eyebrow,
  image,
}: {
  title: string;
  intro?: string;
  eyebrow?: ReactNode;
  image?: SiteImage;
}) {
  return (
    <div className="relative isolate overflow-hidden bg-[#1f2a37]">
      {image ? (
        <>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="100vw"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
          <span
            className="absolute inset-0 -z-10 bg-[#1f2a37]/80"
            aria-hidden
          />
        </>
      ) : null}

      <div className="mx-auto max-w-3xl px-4 pb-14 pt-32 text-center sm:pb-16 sm:pt-36">
        {eyebrow ? (
          <p className="eyebrow mb-3 flex items-center justify-center gap-2 text-lg text-white/85">
            {eyebrow}
          </p>
        ) : null}
        <span
          className="mx-auto block h-1 w-14 rounded-full bg-accent"
          aria-hidden
        />
        <h1 className="display mt-5 text-balance text-4xl leading-none text-white sm:text-5xl">
          {title}
        </h1>
        {intro ? (
          <p className="mx-auto mt-5 max-w-2xl text-balance text-lg text-white/80">
            {intro}
          </p>
        ) : null}
      </div>

      {image ? <PhotoCredit image={image} /> : null}
    </div>
  );
}
