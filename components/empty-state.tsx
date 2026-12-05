import type { ReactNode } from "react";

// The "nothing published yet" panel, shared by every content page so the empty
// state reads as deliberate rather than broken. An opaque card with a calm
// accent glyph above the message. `action` is optional: a page with nothing to
// show should still give the visitor somewhere to go.
export function EmptyState({
  children,
  action,
}: {
  children: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white px-6 py-12 text-center shadow-lg shadow-ink/5 ring-1 ring-ink/10 dark:bg-white/[0.03] dark:shadow-none dark:ring-white/10">
      <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-white shadow-md shadow-ink/10 dark:shadow-none">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden className="h-7 w-7">
          <path
            d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="m5 8 1.8-4h10.4L19 8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M10 12.5h4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <p className="text-ink/65 dark:text-white/70">{children}</p>
      {action ? (
        <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
      ) : null}
    </div>
  );
}
