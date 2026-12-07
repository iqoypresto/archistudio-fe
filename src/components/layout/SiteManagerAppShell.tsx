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
    <div className="site-manager-shell supervisor-mobile relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas text-text-primary shadow-sm">
      <header className="border-b border-border bg-surface px-5 pb-6 pt-[calc(env(safe-area-inset-top)+1.25rem)] text-text-primary">
        <p className="text-xs font-medium text-text-secondary">ArchiStudio · Site Manager</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{isHome ? `Halo, ${user?.name ?? "Site Manager"}` : title}</h1>
      </header>
      <main className="flex-1 bg-canvas px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))]">{children}</main>
      <SiteManagerBottomNavigation />
    </div>
  );
}
