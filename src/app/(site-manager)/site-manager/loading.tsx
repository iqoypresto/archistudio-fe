import { Skeleton } from "@/components/ui/skeleton";

export default function SiteManagerLoading() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <Skeleton className="h-14 w-48 rounded-xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <Skeleton className="h-32 rounded-2xl" />
      <span className="sr-only">Memuat data Site Manager...</span>
    </div>
  );
}
