import { Skeleton } from "@/components/ui/skeleton";

export function PortSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading port" role="status">
      <div className="space-y-3">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-8 w-40 rounded-full" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
