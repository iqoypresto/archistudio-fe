import { Skeleton } from "@/shared/components/ui/skeleton";

export function OfficeRouteLoading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-7xl space-y-6">
      <span className="sr-only">Memuat halaman kantor...</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-56 motion-reduce:animate-none" />
        <Skeleton className="h-4 w-80 max-w-full motion-reduce:animate-none" />
      </div>
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-32 motion-reduce:animate-none" />
        <Skeleton className="h-10 w-32 motion-reduce:animate-none" />
      </div>
      <Skeleton className="h-56 w-full rounded-xl motion-reduce:animate-none" />
    </div>
  );
}
