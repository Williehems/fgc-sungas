import { Skeleton } from "@/components/ui/Skeleton";

// Admin lists are server-rendered and unbounded; a skeleton keeps the panel from
// looking frozen while the query runs.
export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-8 w-52" />
      <Skeleton className="mt-3 h-4 w-72" />
      <div className="mt-8 space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-3 h-5 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
