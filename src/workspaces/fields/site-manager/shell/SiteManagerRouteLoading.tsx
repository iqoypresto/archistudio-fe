import { Skeleton } from "@/shared/components/ui/skeleton";

export function SiteManagerRouteLoading() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <span className="sr-only">Memuat data Site Manager...</span>
      <Skeleton className="h-14 w-48 rounded-xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
    </div>
  );
}
