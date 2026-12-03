"use client";

import { useRef, useState } from "react";

type MediaFrameProps = {
  /** Image address. Any http(s) or site-relative path works. */
  src: string;
  /** Empty is correct for decorative photos. */
  alt?: string;
  /** Classes for the wrapper that holds the image. */
  className?: string;
  /** Classes for the image itself. */
  imgClassName?: string;
  /**
   * "hide" removes the wrapper when the file cannot load. Use this on public
   * pages, where a missing photo should simply not take up space.
   * "placeholder" keeps the wrapper and shows a labelled box. Use this in the
   * admin, where the person needs to see that something is wrong.
   */
  fallback?: "hide" | "placeholder";
  placeholderLabel?: string;
};

/**
 * An image that fails quietly.
 *
 * A photo can disappear for many reasons: a file was never uploaded, an
 * Internet Archive link was removed, or a path was saved from a local machine.
 * The browser would otherwise draw a broken-image icon. This component catches
 * that and either hides the photo or shows a plain, readable box.
 */
export function MediaFrame({
  src,
  alt = "",
  className = "",
  imgClassName = "",
  fallback = "hide",
  placeholderLabel = "Image could not load",
}: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const checkedOnce = useRef(false);

  // A file can fail before React finishes loading (hydrating) the page. When
  // that happens onError never fires. This check runs once when the image node
  // mounts and catches that case.
  const attach = (node: HTMLImageElement | null) => {
    if (!node || checkedOnce.current) return;
    checkedOnce.current = true;
    if (node.complete && node.naturalWidth === 0) setFailed(true);
  };

  if (failed && fallback === "hide") return null;

  return (
    <div className={className}>
      {failed ? (
        <div
          role="img"
          aria-label={placeholderLabel}
          className="flex h-full w-full flex-col items-center justify-center gap-1 bg-ink/[0.03] p-2 text-center dark:bg-white/[0.06]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-ink/50 dark:text-white/50"
            aria-hidden
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path d="m21 15-4.5-4.5L9 18" />
          </svg>
          <span className="text-[11px] font-medium leading-tight text-ink/70 dark:text-white/70">
            {placeholderLabel}
          </span>
        </div>
      ) : (
        // The site allows photos from any host, so the plain img element is
        // deliberate. next/image would need a fixed allowlist of hosts.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={attach}
          src={src}
          alt={alt}
          className={imgClassName}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
