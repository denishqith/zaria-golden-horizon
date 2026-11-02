import { Skeleton } from "@/components/ui/skeleton";

export function RowsSkeleton() {
  return <div role="status" aria-label="Loading records" className="space-y-3">
    {[0, 1, 2].map(i => <Skeleton key={i} className="h-24 w-full" />)}
  </div>;
}

export function PageSkeleton() {
  return <main role="status" aria-label="Loading page" className="mx-auto w-full min-w-0 max-w-6xl space-y-8 px-5 py-10">
    <Skeleton className="h-10 w-2/3 max-w-sm" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-28" />)}</div>
    <RowsSkeleton />
  </main>;
}