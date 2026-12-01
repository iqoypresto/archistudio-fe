"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { SiteManagerBottomNavigation } from "./SiteManagerBottomNavigation";

const TITLES: Array<[string, string]> = [
  ["/site-manager/home", "Beranda Site Manager"],
  ["/site-manager/reports", "Laporan Area"],
  ["/site-manager/supervisor-reports", "Laporan Supervisor"],
  ["/site-manager/finance", "Laporan Keuangan"],
  ["/site-manager/history", "Riwayat Laporan"],
  ["/site-manager/projects", "Project Kelolaan"],
];

export function SiteManagerAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const title = TITLES.find(([path]) => pathname.startsWith(path))?.[1] ?? "Site Manager";
  const isHome = pathname === "/site-manager/home";
  return (
    <div className="site-manager-shell mx-auto flex min-h-dvh w-full max-w-md flex-col bg-slate-50 text-slate-950 shadow-sm">
      <header className="bg-blue-950 px-5 pb-8 pt-[calc(env(safe-area-inset-top)+1.5rem)] text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-200">ArchiStudio · Site Manager</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{isHome ? `Halo, ${user?.name ?? "Site Manager"}` : title}</h1>
      </header>
      <main className="-mt-4 flex-1 rounded-t-3xl bg-slate-50 px-4 pb-28 pt-5">{children}</main>
      <SiteManagerBottomNavigation />
    </div>
  );
}
