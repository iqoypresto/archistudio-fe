"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ManagerWorkspaceFrame } from "./ManagerWorkspaceFrame";
import { ManagerLoadingHeader, ManagerLoadingNavigation } from "./ManagerLoadingHeader";
import { ManagerPageLoading } from "./ManagerPageLoading";
import { managerLoadingRoute } from "./manager-loading-route";
/** No account queries or interactive controls are mounted until the session is authorized. */
export function SiteManagerBootstrapSkeleton() {
  return <div aria-hidden="true"><Suspense fallback={<ManagerWorkspaceFrame pageHeader><span className="sr-only" role="status">Menyiapkan halaman Site Manager…</span></ManagerWorkspaceFrame>}><ResolvedBootstrapSkeleton /></Suspense></div>;
}
function ResolvedBootstrapSkeleton() {
  const pathname = usePathname();
  const route = managerLoadingRoute(pathname, new URLSearchParams(useSearchParams()));
  return <ManagerWorkspaceFrame pageHeader={route.hasPageHeader} header={!route.hasPageHeader && <ManagerLoadingHeader route={route} />}
    navigation={route.showNavigation && <ManagerLoadingNavigation pathname={pathname} />}><ManagerPageLoading route={route} /></ManagerWorkspaceFrame>;
}
