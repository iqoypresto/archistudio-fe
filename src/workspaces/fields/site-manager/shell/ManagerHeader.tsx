"use client";
import Link from "next/link";
import { Building2, UserRound } from "lucide-react";
import { useAuthStore } from "@/core/auth/auth.store";
import { buttonVariants } from "@/shared/components/ui/button";
export function ManagerHeader({ home, title, children }: { home: boolean; title: string; children?: React.ReactNode }) {
  const user = useAuthStore(s => s.user);
  const initials = user?.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase() ?? "SM";
  return <header className={home ? "rounded-b-[32px] bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 px-5 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-20 text-white shadow-md" : "border-b border-slate-200 bg-white px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-5"}>
    {children}
    <div className="flex items-center justify-between gap-3"><p className={`flex items-center gap-2 text-[13px] font-semibold ${home ? "text-indigo-200" : "text-slate-500"}`}><Building2 className="size-4" aria-hidden />ArchiStudio · Site Manager</p>
      {home && <Link href="/fields/site-manager/account" aria-label="Buka akun" className={buttonVariants({ variant: "ghost", className: "min-h-11 rounded-full border border-white/25 bg-white/15 px-3 text-white hover:bg-white/25 hover:text-white" })}><UserRound className="size-4" />Akun</Link>}
    </div>
    {home ? <div className="mt-4 flex items-center gap-3.5"><span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-indigo-300/60 bg-indigo-500/40 text-xl font-extrabold">{initials}</span><div className="min-w-0"><h1 className="break-words text-[22px] leading-tight font-extrabold tracking-tight">Halo, {user?.name ?? "Site Manager"}</h1><p className="mt-1 text-sm font-medium text-indigo-200">Pantau project dan laporan lapangan</p></div></div> : <h1 className="mt-2 text-[22px] font-extrabold tracking-tight text-slate-900">{title}</h1>}
  </header>;
}
