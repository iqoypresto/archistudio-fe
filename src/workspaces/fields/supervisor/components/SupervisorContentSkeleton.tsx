import { Skeleton } from "@/shared/components/ui/skeleton";

export type SupervisorSkeletonVariant = "recent" | "home-summary" | "home" | "reports" | "history" | "detail" | "project" | "project-detail" | "files" | "form" | "finance" | "summary";

function Block({ className }: { className: string }) {
  return <Skeleton aria-hidden="true" className={`rounded-xl bg-[var(--project-skeleton)] motion-reduce:animate-none ${className}`} />;
}
function Summary() {
  return <div className="space-y-4 rounded-2xl border border-border p-5">
    <Block className="mx-auto h-5 w-3/4" /><Block className="mx-auto h-9 w-1/2" />
    <Block className="mx-auto my-5 size-44 rounded-full" />
    {[0, 1, 2, 3, 4].map(index => <Block key={index} className="h-10 w-full" />)}
  </div>;
}
export function SupervisorContentSkeleton({ variant }: { variant: SupervisorSkeletonVariant }) {
  if (variant === "home") return <div className="space-y-6"><SupervisorContentSkeleton variant="home-summary" /><section className="space-y-3"><Block className="h-10 w-48" /><SupervisorContentSkeleton variant="recent" /></section></div>;
  return <div role="status" aria-busy="true" aria-label="Memuat konten halaman" data-supervisor-skeleton={variant} className="space-y-4">
    {variant === "home-summary" ? <>
      <Block className="h-48 w-full" /><Block className="h-6 w-48" />
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map(index => <Block key={index} className="h-24" />)}</div>

    </> : variant === "recent" ? <>{[0, 1, 2].map(index => <Block key={index} className="h-16 w-full" />)}</> : variant === "summary" ? <Summary /> : variant === "finance" ? <>
      <Block className="h-14 w-full" /><Summary /><Block className="h-36 w-full" />
    </> : variant === "form" ? <>
      <Block className="h-24 w-full" />{[0, 1, 2, 3].map(index => <div key={index} className="space-y-2"><Block className="h-4 w-28" /><Block className="h-12 w-full" /></div>)}
      <Block className="h-32 w-full" /><Block className="h-12 w-full" />
    </> : variant === "detail" || variant === "project-detail" ? <>
      <Block className="h-8 w-3/4" /><Block className="h-24 w-full" />
      <Block className="h-36 w-full" /><Block className="h-36 w-full" />
      <div className="grid grid-cols-2 gap-3"><Block className="aspect-square" /><Block className="aspect-square" /></div>
    </> : <>
      <Block className="h-8 w-2/3" />
      {[0, 1, 2].map(index => <Block key={index} className={`${variant === "reports" ? "h-40" : variant === "project" ? "min-h-[13.8125rem]" : "h-28"} w-full`} />)}
    </>}
  </div>;
}
