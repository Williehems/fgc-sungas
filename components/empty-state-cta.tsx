import { Link } from "@/i18n/navigation";

/**
 * The button that sits under an empty panel. Every page with nothing to show
 * uses this one so the shape, size and colour never drift apart. It is at
 * least 44px tall for touch screens.
 */
export function EmptyStateCta({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {label}
    </Link>
  );
}
