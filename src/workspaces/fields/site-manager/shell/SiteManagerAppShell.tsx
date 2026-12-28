"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { managerLoadingRoute } from "./manager-loading-route";
import { ManagerWorkspaceFrame } from "./ManagerWorkspaceFrame";
import { ManagerBackButton } from "./ManagerBackButton";
import { ManagerHeader } from "./ManagerHeader";
import { SiteManagerBottomNavigation } from "./SiteManagerBottomNavigation";
import { ManagerReportInfoButton } from "../features/reports/components/ManagerReportInfoButton";

export function SiteManagerAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { title, showNavigation, home: isHome, centered: accountPage, hasPageHeader, reports } = managerLoadingRoute(pathname);
  const goHomeOnBack = pathname === "/fields/site-manager/account" || pathname === "/fields/site-manager/help" || pathname === "/fields/site-manager/projects";
  return (
    <ManagerWorkspaceFrame pageHeader={hasPageHeader} navigation={showNavigation && <SiteManagerBottomNavigation />} header={!hasPageHeader && <ManagerHeader home={isHome} title={title} centered={accountPage} action={reports ? <ManagerReportInfoButton /> : undefined}>
        {goHomeOnBack ? <ManagerBackButton label="Kembali ke Beranda" onClick={() => router.replace("/fields/site-manager/home")} /> : !showNavigation && !pathname.endsWith("/reports/new") && <ManagerBackButton onClick={() => {
          if (window.history.length > 1) router.back();
          else router.push(pathname.includes("/supervisor-reports/") ? "/fields/site-manager/supervisor-reports" : pathname.includes("/reports/") ? "/fields/site-manager/reports?tab=history" : pathname.includes("/projects/") ? "/fields/site-manager/projects" : "/fields/site-manager/home");
        }} />}
      </ManagerHeader>}>{children}</ManagerWorkspaceFrame>
  );
}
