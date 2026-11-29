import { revalidatePath } from "next/cache";

/**
 * Drop the ISR cache for the public site after an admin mutation.
 *
 * Public pages are `revalidate = 60`, and nothing used to invalidate them on
 * write, so a deleted record stayed live (and a new event stayed invisible) for
 * up to a minute. The site is small enough that purging the whole public cache
 * on a content change is cheaper than maintaining a per-content-type tag map —
 * only admin writes call this.
 */
export function revalidateSiteContent() {
  revalidatePath("/", "layout");
}
