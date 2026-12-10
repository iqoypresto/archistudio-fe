"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/shared/components/ui/button";
import { ManagerHeader } from "./ManagerHeader";
import { SiteManagerBottomNavigation } from "./SiteManagerBottomNavigation";

const TITLES: Array<[string, string]> = [
  ["/fields/site-manager/home", "Beranda Site Manager"],
  ["/fields/site-manager/reports", "Laporan Area"],
  ["/fields/site-manager/supervisor-reports", "Laporan Supervisor"],
  ["/fields/site-manager/finance", "Laporan Keuangan"],
  ["/fields/site-manager/history", "Riwayat Laporan"],
  ["/fields/site-manager/projects", "Project Kelolaan"],
];

export function SiteManagerAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const title = pathname.endsWith("/reports/new") ? "Buat Laporan" : pathname.endsWith("/account") ? "Akun Saya" : pathname.endsWith("/help") ? "Bantuan" : pathname.endsWith("/drawings") ? "Drawing" : pathname.endsWith("/comms") ? "Comms" : TITLES.find(([path]) => pathname.startsWith(path))?.[1] ?? "Site Manager";
  const showNavigation = ["/fields/site-manager/home", "/fields/site-manager/reports", "/fields/site-manager/supervisor-reports", "/fields/site-manager/finance"].includes(pathname);
  const isHome = pathname === "/fields/site-manager/home";
  return (
    <div className="min-h-dvh bg-slate-200"><div className="site-manager-shell relative isolate mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas text-text-primary shadow-sm [&_button]:min-h-11 [&_input]:min-h-11 [&_a[data-slot=button]]:min-h-11">
      <ManagerHeader home={isHome} title={title}>
        {!showNavigation && !pathname.endsWith("/reports/new") && <Button type="button" variant="outline" className="mb-3" onClick={() => {
          if (window.history.length > 1) router.back();
          else router.push(pathname.includes("/supervisor-reports/") ? "/fields/site-manager/supervisor-reports" : pathname.includes("/reports/") ? "/fields/site-manager/reports?tab=history" : pathname.includes("/projects/") ? "/fields/site-manager/projects" : "/fields/site-manager/home");
        }}>← Kembali</Button>}
      </ManagerHeader>
      <main className={`relative flex-1 px-5 ${isHome ? "-mt-12 pt-0" : "pt-5"} ${showNavigation ? "pb-[calc(6rem+env(safe-area-inset-bottom))]" : "pb-[calc(1.5rem+env(safe-area-inset-bottom))]"}`}>{children}</main>
      {showNavigation && <SiteManagerBottomNavigation />}
    </div></div>
  );
}
