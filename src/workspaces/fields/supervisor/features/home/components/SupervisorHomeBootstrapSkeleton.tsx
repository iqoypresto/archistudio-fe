"use client";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { SupervisorRouteLoading } from "../../../shell/SupervisorRouteLoading";
import { SupervisorWorkspaceFrame } from "../../../shell/SupervisorWorkspaceFrame";
import { SupervisorPageHeader } from "../../../shell/SupervisorPageLayout";
import { SupervisorBottomNavigation } from "../../../shell/SupervisorBottomNavigation";
import { supervisorLoadingRoute } from "../../../shell/supervisor-loading-route";
export function SupervisorHomeBootstrapSkeleton() {
  return <div aria-hidden="true"><Suspense fallback={<div className="supervisor-mobile min-h-dvh bg-[var(--project-canvas)]" />}><ResolvedBootstrapSkeleton /></Suspense></div>;
}
function ResolvedBootstrapSkeleton() {
  const route = supervisorLoadingRoute(usePathname());
  return <SupervisorWorkspaceFrame route={route}
    header={!route.main && <SupervisorPageHeader showAccount={route.showAccount} variant="child" prominentTitle={route.form} preview>{route.title}</SupervisorPageHeader>}
    navigation={route.showNavigation && <SupervisorBottomNavigation preview />}><SupervisorRouteLoading /></SupervisorWorkspaceFrame>;
}
