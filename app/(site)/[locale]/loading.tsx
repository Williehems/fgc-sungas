import { Skeleton } from "@/components/ui/Skeleton";

// Route-level loading state for the public site. DB-backed pages (home, records,
// events, welcome messages) wait on Postgres; without this the router keeps the
// previous page frozen on screen and a tap reads as "nothing happened".
export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-4 h-10 w-3/4 max-w-xl" />
      <Skeleton className="mt-3 h-4 w-full max-w-lg" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rounded-3xl bg-white p-5 ring-1 ring-ink/10">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-6 w-full" />
            <Skeleton className="mt-2 h-6 w-2/3" />
            <Skeleton className="mt-6 h-3 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
