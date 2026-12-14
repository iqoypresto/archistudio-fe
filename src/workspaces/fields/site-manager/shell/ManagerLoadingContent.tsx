import { Skeleton } from "@/shared/components/ui/skeleton";
import type { ManagerSkeletonVariant } from "./manager-loading-route";
export function ManagerLoadingContent({ variant = "cards", announce = true }: { variant?: ManagerSkeletonVariant; announce?: boolean }) {
  return <div className={`manager-loading-shapes manager-loading-${variant}`} role={announce ? "status" : undefined} aria-busy="true" data-manager-skeleton={variant}>
    {announce && <span className="sr-only">Memuat data Site Manager…</span>}<div aria-hidden="true" className="manager-loading-stack"><LoadingShapes variant={variant} /></div>
  </div>;
}
export function ManagerLoadingCard({ lines = 3 }: { lines?: number }) {
  return <div className="manager-loading-card"><Skeleton className="h-5 w-2/3" />
    {Array.from({ length: lines }, (_, index) => <Skeleton key={index} className={`h-4 ${index === lines - 1 ? "w-1/2" : "w-full"}`} />)}
  </div>;
}
function LoadingShapes({ variant }: { variant: ManagerSkeletonVariant }) {
  if (variant === "control") return <Skeleton className="h-12 w-full rounded-xl" />;
  if (variant === "home") return <><ManagerLoadingCard lines={3} /><Skeleton className="h-5 w-40" />
    <div className="manager-loading-shortcuts">{Array.from({ length: 6 }, (_, i) => <div key={i}><Skeleton className="size-14 rounded-full" /><Skeleton className="h-4 w-full" /></div>)}</div><ManagerLoadingCard lines={3} /></>;
  if (variant === "finance") return <><ManagerLoadingCard lines={2} /><div className="manager-loading-card"><Skeleton className="h-5 w-2/3" /><Skeleton className="manager-loading-donut" />
    {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-7 w-full" />)}</div><ManagerLoadingCard lines={2} /></>;
  if (variant === "detail") return <><ManagerLoadingCard lines={4} /><ManagerLoadingCard lines={5} /><div className="manager-loading-card"><Skeleton className="h-5 w-1/2" /><Skeleton className="h-44 w-full rounded-xl" /></div></>;
  if (variant === "transactions") return <>{[0, 1].map(i => <div className="manager-loading-card" key={i}><Skeleton className="h-4 w-2/3" /><Skeleton className="h-7 w-1/2" /><Skeleton className="h-4 w-full" />
    <div className="flex gap-2"><Skeleton className="h-16 w-14 rounded-lg" /><Skeleton className="h-16 w-14 rounded-lg" /></div><Skeleton className="h-11 w-36 rounded-xl" /></div>)}</>;
  if (variant === "form") return <><ManagerLoadingCard lines={2} /><ManagerLoadingCard lines={5} /><Skeleton className="h-40 w-full rounded-2xl" /><Skeleton className="h-12 w-full rounded-xl" /></>;
  if (variant === "profile") return <><div className="manager-loading-profile"><Skeleton className="size-24 rounded-full" /><Skeleton className="h-6 w-40" /><Skeleton className="h-4 w-28" /></div><ManagerLoadingCard lines={4} /></>;
  if (variant === "project-detail") return <><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-12 w-full rounded-xl" /><ManagerLoadingCard /><ManagerLoadingCard /></>;
  if (variant === "help") return <><Skeleton className="h-6 w-2/3" />{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</>;
  return <><ManagerLoadingCard /><ManagerLoadingCard /><ManagerLoadingCard lines={2} /></>;
}
