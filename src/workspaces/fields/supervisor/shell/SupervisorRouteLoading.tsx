import { Skeleton } from "@/shared/components/ui/skeleton";

export function SupervisorRouteLoading() {
  return (
    <div role="status" aria-busy="true" className="mx-auto w-full max-w-md space-y-5">
      <span className="sr-only">Memuat halaman Supervisor...</span>
      <Skeleton className="h-8 w-48 motion-reduce:animate-none" />
      <Skeleton className="h-4 w-64 max-w-full motion-reduce:animate-none" />
      <Skeleton className="h-32 w-full rounded-xl motion-reduce:animate-none" />
      <Skeleton className="h-32 w-full rounded-xl motion-reduce:animate-none" />
    </div>
  );
}
