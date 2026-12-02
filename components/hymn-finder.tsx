"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

export type HymnMeta = { number: string; title: string };

// One matcher shared by the render-time count and the effect that hides rows,
// so the "Showing X of Y" figure can never disagree with what is on screen.
// A numeric query matches the exact number first ("57" -> hymn 57) and then any
// number starting with it ("5" -> 5, 50-59); anything else is a title search.
function parseQuery(raw: string) {
  const q = raw.trim().toLowerCase();
  const digits = q.replace(/^0+/, "");
  return { q, digits, numeric: digits.length > 0 && /^\d+$/.test(digits) };
}

function isMatch(
  hymn: HymnMeta,
  { q, digits, numeric }: ReturnType<typeof parseQuery>,
) {
  if (!q) return true;
  const number = hymn.number.replace(/^0+/, "");
  if (numeric && (number === digits || hymn.number.startsWith(digits))) {
    return true;
  }
  return hymn.title.toLowerCase().includes(q);
}

/**
 * Filters the server-rendered hymn list in place. The page ships all hymns for
 * search engines and offline reading; this bar only toggles `hidden` on rows,
 * so it needs no copy of the lyrics and no re-render of 98 cards.
 *
 * `hymns` is the same number/title data the cards render, passed from the
 * server page. Counting from that data (instead of from the DOM) keeps the
 * result figure correct on the first render, before any effect has run.
 */
export function HymnFinder({
  hymns,
  total,
}: {
  hymns: HymnMeta[];
  total: number;
}) {
  const t = useTranslations("hymns");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const parsed = parseQuery(query);
  const shown = parsed.q
    ? hymns.filter((hymn) => isMatch(hymn, parsed)).length
    : total;

  useEffect(() => {
    const { q, digits, numeric } = parseQuery(query);
    const parsedQuery = { q, digits, numeric };
    for (const el of document.querySelectorAll<HTMLElement>("[data-hymn]")) {
      el.hidden = !isMatch(
        {
          number: el.dataset.hymnNumber ?? "",
          title: el.dataset.hymnTitle ?? "",
        },
        parsedQuery,
      );
    }

    // Keep the result in view: filtering shortens the document, so without
    // this the browser clamps the scroll position and drops the visitor in the
    // middle of the remaining hymn instead of at its title.
    if (q) {
      document
        .querySelector<HTMLElement>("[data-hymn]:not([hidden])")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [query]);

  const jumpToFirstMatch = () => {
    document
      .querySelector<HTMLElement>("[data-hymn]:not([hidden])")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    // The strip is painted with the page colour and spans the full content
    // column, so hymn cards scroll *under* it instead of peeking through the
    // gap between the fixed header (71-77px tall) and the sticky bar.
    <div className="sticky top-[78px] z-30 -mx-4 mb-8 bg-cloud px-4 pb-2 pt-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:top-[72px]">
      <div className="rounded-2xl bg-white p-2 shadow-lg shadow-ink/10 ring-1 ring-ink/10">
        <div className="flex items-center gap-2">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="ml-2 shrink-0 text-ink/50"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            id="hymn-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              jumpToFirstMatch();
            }}
            placeholder={t("searchPlaceholder")}
            aria-label={t("search")}
            autoComplete="off"
            className="min-h-[44px] w-full min-w-0 bg-transparent px-1 text-sm text-ink placeholder:text-ink/70 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label={t("clear")}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink/50 transition hover:bg-ink/5 hover:text-ink"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
      <p
        className="mt-2 text-center text-xs font-medium text-ink/70"
        aria-live="polite"
      >
        {shown === total
          ? t("countAll", { total })
          : shown === 0
            ? t("noResults")
            : t("showing", { shown, total })}
      </p>
    </div>
  );
}
