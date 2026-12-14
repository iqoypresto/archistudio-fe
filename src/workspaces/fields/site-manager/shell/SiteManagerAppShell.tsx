"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { managerLoadingRoute } from "./manager-loading-route";
import { ManagerWorkspaceFrame } from "./ManagerWorkspaceFrame";
import { ManagerBackButton } from "./ManagerBackButton";
import { ManagerHeader } from "./ManagerHeader";
import { SiteManagerBottomNavigation } from "./SiteManagerBottomNavigation";

export function SiteManagerAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { title, showNavigation, home: isHome, centered: accountPage, hasPageHeader } = managerLoadingRoute(pathname);
  return (
    <ManagerWorkspaceFrame pageHeader={hasPageHeader} navigation={showNavigation && <SiteManagerBottomNavigation />} header={!hasPageHeader && <ManagerHeader home={isHome} title={title} centered={accountPage}>
        {accountPage ? <ManagerBackButton label="Kembali ke Beranda" onClick={() => router.replace("/fields/site-manager/home")} /> : !showNavigation && !pathname.endsWith("/reports/new") && <ManagerBackButton onClick={() => {
          if (window.history.length > 1) router.back();
          else router.push(pathname.includes("/supervisor-reports/") ? "/fields/site-manager/supervisor-reports" : pathname.includes("/reports/") ? "/fields/site-manager/reports?tab=history" : pathname.includes("/projects/") ? "/fields/site-manager/projects" : "/fields/site-manager/home");
        }} />}
      </ManagerHeader>}>{children}</ManagerWorkspaceFrame>
  );
}
