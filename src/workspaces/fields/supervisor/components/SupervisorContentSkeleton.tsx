import type { ReactNode } from "react";
import { Skeleton } from "@/shared/components/ui/skeleton";
export type SupervisorSkeletonVariant = "recent" | "home-summary" | "home" | "reports" | "history" | "detail" | "project" | "project-detail" | "files" | "form" | "expense-form" | "expense-detail" | "expenses" | "periods" | "profile" | "assignment" | "static" | "finance" | "summary";
function Block({ className }: { className: string }) { return <Skeleton aria-hidden="true" className={`spv-radius-control bg-[var(--project-skeleton)] motion-reduce:animate-none ${className}`} />; }
function Card({ children }: { children: ReactNode }) { return <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">{children}</div>; }
function Lines() { return <><Block className="h-5 w-3/4" /><Block className="h-5 w-full" /><Block className="h-5 w-2/3" /></>; }
function Summary() { return <div className="space-y-5 py-4"><Block className="mx-auto h-10 w-1/2" /><div className="spv-finance-donut-skeleton mx-auto size-44 rounded-full border-[28px] border-[var(--project-skeleton)]" />{[0, 1].map(i => <div key={i} className="flex justify-between gap-4"><Block className="h-6 w-1/2" /><Block className="h-6 w-1/3" /></div>)}</div>; }
function ReportList({ history }: { history: boolean }) {
  return <>{history && <Block className="my-4 h-5 w-24" />}{[0, 1, 2].map(i => history ? <div key={i} className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="flex justify-between gap-4 bg-[var(--spv-history-date-bg)] p-4"><Block className="h-5 w-1/2" /><Block className="h-6 w-20" /></div><div className="space-y-4 p-4"><Block className="h-6 w-4/5" /><Block className="h-5 w-3/4" /><div className="flex justify-between"><Block className="h-5 w-1/2" /><Block className="h-8 w-16" /></div></div></div>
    : <Card key={i}><Block className="h-8 w-2/3" /><Block className="h-6 w-4/5" /><div className="border-t border-border pt-4 space-y-3"><Block className="h-5 w-3/4" /><Block className="h-5 w-full" /></div><Block className="h-12 w-full" /></Card>)}</>;
}
function ExpenseRows() { return <Card>{[0, 1, 2].map(i => <div key={i} className="flex items-center gap-3 border-b border-border pb-4 last:border-0 last:pb-0"><Block className="size-12 shrink-0 rounded-full" /><div className="flex-1 space-y-2"><Block className="h-5 w-3/4" /><Block className="h-4 w-1/2" /></div><Block className="h-6 w-20" /></div>)}</Card>; }
function Detail({ expense }: { expense: boolean }) {
  return <>{expense ? <div className="space-y-3">{[0,1].map(i => <div key={i} className="space-y-1"><Block className="h-5 w-16" /><Block className="h-6 w-4/5" /></div>)}</div> : <Block className="h-5 w-3/4" />}{expense ? <Card><Block className="mx-auto size-16 rounded-full" /><Block className="mx-auto h-6 w-28" /><Block className="mx-auto h-10 w-48" /><Block className="mx-auto h-7 w-40" />{[0,1,2].map(i => <div key={i} className="border-t border-border pt-4"><Lines /></div>)}</Card>
    : <><Block className="h-9 w-4/5" /><Block className="h-6 w-3/4" /><Block className="h-16 w-full" />{[0,1].map(i => <Card key={i}><Block className="h-7 w-1/2" /><div className="border-t border-border pt-4"><Lines /></div></Card>)}</>}
    <Block className="h-6 w-1/2" /><div className="grid grid-cols-2 gap-3"><Block className="aspect-[4/3]" /><Block className="aspect-[4/3]" /></div>{!expense && <Card><div className="flex items-center gap-4"><Block className="size-14 shrink-0 rounded-full" /><Block className="h-10 w-2/3" /></div></Card>}</>;
}
function Content({ variant }: { variant: SupervisorSkeletonVariant }) {
  switch (variant) {
    case "home-summary": return <><Card><Block className="h-6 w-36" /><Block className="h-8 w-4/5" /><Lines /><Block className="h-12 w-full" /></Card><Block className="h-6 w-48" /><div className="grid grid-cols-3 gap-2">{[0,1,2].map(i => <Block key={i} className="h-[120px]" />)}</div></>;
    case "home": return <><Content variant="home-summary" /><Block className="h-6 w-48" /><Content variant="recent" /></>;
    case "recent": return <>{[0,1,2].map(i => <Card key={i}><div className="flex gap-3"><Block className="size-12 shrink-0" /><div className="flex-1 space-y-2"><Block className="h-5 w-4/5" /><Block className="h-4 w-2/3" /></div></div></Card>)}</>;
    case "summary": return <Summary />;
    case "finance": return <><Card><Block className="h-5 w-32" /><Block className="h-6 w-4/5" /><Block className="h-5 w-3/4" /></Card><Card><div className="flex justify-between gap-4"><Block className="h-6 w-1/2" /><Block className="h-12 w-28" /></div><Block className="h-5 w-2/3" /><Summary /></Card><Block className="h-12 w-full" /><Block className="h-6 w-48" /><ExpenseRows /></>;
    case "expenses": return <ExpenseRows />;
    case "periods": return <>{[0,1,2,3].map(i => <Block key={i} className="h-20 w-full" />)}</>;
    case "expense-form": case "form": return <><Card><Block className="h-5 w-32" /><Block className="h-7 w-4/5" /><Block className="h-5 w-2/3" /></Card>{variant === "form" && <Block className="h-16 w-full" />}{[0,1,2,3].map(i => <div key={i} className="space-y-2"><Block className="h-5 w-36" /><Block className={`${i === 3 ? "h-28" : "h-12"} w-full`} /></div>)}<Block className="h-6 w-48" /><Block className="h-36 w-full" /><div className="grid grid-cols-2 gap-3"><Block className="h-12" /><Block className="h-12" /></div></>;
    case "detail": return <Detail expense={false} />;
    case "expense-detail": return <Detail expense />;
    case "reports": return <ReportList history={false} />;
    case "history": return <ReportList history />;
    case "project-detail": return <><Block className="h-9 w-4/5" /><Block className="h-7 w-24" /><Card><Lines /></Card><div className="grid grid-cols-2 gap-3"><Block className="h-28" /><Block className="h-28" /></div><Card><Lines /></Card></>;
    case "assignment": return <>{[0,1,2].map(i => <div key={i} className="flex justify-between gap-4 border-b border-border py-3"><Block className="h-5 w-20" /><Block className="h-5 w-1/2" /></div>)}</>;
    case "profile": return <><Card><Block className="mx-auto size-20 rounded-full" /><Block className="mx-auto h-6 w-48" /></Card><Card>{[0,1,2,3].map(i => <Block key={i} className="h-10 w-full" />)}</Card></>;
    case "files": return <>{[0,1,2].map(i => <Card key={i}><div className="flex gap-3"><Block className="size-12 shrink-0" /><div className="flex-1 space-y-3"><Block className="h-5 w-4/5" /><Block className="h-4 w-1/2" /></div></div><Block className="h-12 w-full" /></Card>)}</>;
    default: return <>{[0,1,2].map(i => <Card key={i}><Block className="h-7 w-3/4" /><Block className="h-6 w-28" /><Lines /><Block className="h-12 w-full" /></Card>)}</>;
  }
}
export function SupervisorContentSkeleton({ variant }: { variant: SupervisorSkeletonVariant }) {
  if (variant === "static") return null;
  return <div role="status" aria-busy="true" aria-label="Memuat konten halaman" data-supervisor-skeleton={variant} className="space-y-4"><Content variant={variant} /></div>;
}
