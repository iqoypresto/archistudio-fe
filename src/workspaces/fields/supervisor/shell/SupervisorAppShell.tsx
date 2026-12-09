"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SupervisorPageContent, SupervisorPageHeader } from "./SupervisorPageLayout";
import { cn } from "@/shared/lib/cn";
import { SupervisorBottomNavigation } from "./SupervisorBottomNavigation";
import { useSupervisorModalBack } from "../hooks/use-supervisor-modal-back";

export function SupervisorAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useSupervisorModalBack(pathname);
  const isHome = pathname === "/fields/supervisor/home";
  const isProjectsHome = pathname === "/fields/supervisor/projects";
  const isReportDetail = /^\/fields\/supervisor\/reports\/[^/]+$/.test(pathname);
  const isMainPage = isHome
    || isProjectsHome
    || pathname === "/fields/supervisor/reports"
    || pathname === "/fields/supervisor/history"
    || pathname === "/fields/supervisor/finance";
  const showNavigation = isMainPage || isReportDetail;

  return (
    <div className="supervisor-mobile project-mobile-shell relative isolate mx-auto flex min-h-dvh w-full min-w-0 max-w-md overflow-x-clip flex-col bg-canvas shadow-xs">
      {!isMainPage && (
        <SupervisorPageHeader variant="child" prominentTitle={pathname === "/fields/supervisor/reports/new"}>
          {getChildPageTitle(pathname)}
        </SupervisorPageHeader>
      )}

      <main className={cn(
        "min-w-0 max-w-full flex-1 text-base text-text-primary",
        isMainPage ? "bg-[var(--project-canvas)] p-0" : "p-0",
        showNavigation
          ? isProjectsHome
            ? "pb-[calc(7rem+env(safe-area-inset-bottom))]"
            : "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
          : "pb-0",
      )}>
        {isMainPage
          ? children
          : (
            <SupervisorPageContent overlap={pathname === "/fields/supervisor/reports/new" ? "extra-raised" : "standard"}>
              {children}
            </SupervisorPageContent>
          )}
      </main>

      {showNavigation && <SupervisorBottomNavigation />}
    </div>
  );
}

function getChildPageTitle(pathname: string): string {
  if (pathname === "/fields/supervisor/reports/new") return "Laporan Baru";
  if (pathname === "/fields/supervisor/finance/new") return "Catat Pengeluaran";
  if (pathname === "/fields/supervisor/finance") return "Laporan Keuangan";
  if (pathname.startsWith("/fields/supervisor/reports/")) return "Detail Laporan";
  if (pathname.endsWith("/drawings")) return "Gambar";
  if (pathname.endsWith("/comms") || pathname.startsWith("/fields/supervisor/projects/") && pathname.includes("/comms/")) return "Comms";
  if (/^\/fields\/supervisor\/projects\/[^/]+$/.test(pathname)) return "Detail Project";
  return "Halaman Lapangan";
}
