// Accessible, progressive-enhancement confirm dialog for destructive row
// actions in the admin panel.
//
// Design rationale (principles, not decoration):
// 1. GOV.UK Design System: a destructive action must be a distinct control that
//    makes the user think carefully. We keep the trigger visually distinct from
//    neutral navigation (red, font-medium) *and* gate the side effect behind a
//    confirmation step, so the consequence is deliberate rather than accidental.
// 2. WAI-ARIA "Dialog (Modal)" Pattern: the dialog is `role="dialog"` with
//    `aria-modal="true"` and an `aria-labelledby`/`aria-describedby` pair; Tab is
//    trapped inside; Escape closes it; on open focus moves into the dialog on
//    the least-destructive action (Cancel); on close focus returns to the
//    invoking element. A visible close path is always in the tab order.
// 3. Progressive enhancement: the trigger is a real `<form method="post">`. With
//    JS disabled the form POSTs directly (GOV.UK's position: don't rely on the
//    native confirm(), which is unreliable on mobile). With JS enabled we
//    preventDefault and gate the POST through the accessible dialog. Either way
//    the action works and never degrades to a dead button.
"use client";

import { useEffect, useId, useRef, useState } from "react";

export function AdminDeleteConfirm({
  action,
  label = "item",
  verb = "Move to trash",
  csrfToken,
}: {
  // The server-side POST target the confirm button submits to.
  action: string;
  // Human-readable noun used in the dialog title, e.g. "record".
  label?: string;
  // Caption for the destructive submit button. Defaults to the soft-delete
  // verb ("Move to trash"). Pass "Delete forever" for a hard delete.
  verb?: string;
  // Double-submit CSRF token rendered into a hidden <input>. Required: routes
  // hosting this component verify it. Omit only for unauthenticated previews.
  csrfToken?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  const wasOpen = useRef(false);

  // On open: move focus into the dialog, preferring the least-destructive
  // action (Cancel) per the WAI-ARIA Dialog pattern.
  useEffect(() => {
    if (!open) return;
    wasOpen.current = true;
    const t = window.setTimeout(() => cancelRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  // On close: return focus to the element that invoked the dialog. Guard with
  // `wasOpen` so mounting the list does not steal focus (or scroll the page).
  useEffect(() => {
    if (open || !wasOpen.current) return;
    wasOpen.current = false;
    // The trigger is already on screen (the user just clicked it); focusing
    // without scrolling stops the page from jumping after the dialog closes.
    triggerRef.current?.focus({ preventScroll: true });
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;

    const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])",
    );
    const list = Array.from(focusable);
    if (list.length === 0) return;

    const first = list[0]!;
    const last = list[list.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      {/* Fallback for no-JS: a real POST form so delete never becomes a dead
          button. With JS we intercept and confirm instead. */}
      <form method="post" action={action}>
        <input type="hidden" name="csrf" value={csrfToken ?? ""} />
        <button
          ref={triggerRef}
          type="submit"
          onClick={(e) => {
            e.preventDefault();
            setOpen(true);
          }}
          className="inline-flex min-h-[24px] items-center text-xs font-medium text-brand-red hover:text-brand-red/85 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
        >
          {verb.toLowerCase()}
        </button>
      </form>

      {open && (
        <div
          // Overlay: visually obscures the inert background; aria-modal="true"
          // tells assistive tech the rest of the page is not interactive.
          className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-4 sm:items-center sm:p-0"
          onMouseDown={(e) =>
            // Clicking the backdrop dismisses the dialog.
            e.target === e.currentTarget && setOpen(false)
          }
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
        >
          <div
            ref={dialogRef}
            onKeyDown={onKeyDown}
            // Match the admin list-page visual language (white card, same
            // ring/shadow tokens); nothing invented.
            className="w-full max-w-md rounded-xl bg-white/[0.03] p-6 shadow-lg shadow-black/20 ring-1 ring-white/[0.06] focus:outline-none"
          >
            <h2 id={titleId} className="text-lg font-semibold text-white">
              {verb.toLowerCase().startsWith("delete")
                ? `Delete this ${label} forever?`
                : `Move this ${label} to trash?`}
            </h2>
            <p id={descId} className="mt-2 text-sm text-white/70">
              {verb.toLowerCase().startsWith("delete")
                ? "This cannot be undone."
                : "Hidden from live views. You can restore it from the Trash view."}
            </p>

            <div className="mt-5 flex justify-end gap-3">
              {/* Least-destructive action, focused first on open. */}
              <button
                ref={cancelRef}
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md px-4 py-2 text-sm font-medium text-white/70 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
              >
                Cancel
              </button>
              {/* The actual destructive submit, reusing the existing POST
                  target so server-side auth + redirect are unchanged. */}
              <form method="post" action={action}>
                <input type="hidden" name="csrf" value={csrfToken ?? ""} />
                <button
                  type="submit"
                  className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-cloud hover:bg-brand-red/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                >
                  {verb}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
