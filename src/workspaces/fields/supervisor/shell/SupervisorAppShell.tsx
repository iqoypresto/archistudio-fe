"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SupervisorPageHeader } from "./SupervisorPageLayout";
import { SupervisorWorkspaceFrame } from "./SupervisorWorkspaceFrame";
import { supervisorLoadingRoute } from "./supervisor-loading-route";
import { SupervisorBottomNavigation } from "./SupervisorBottomNavigation";
import { useSupervisorModalBack } from "../hooks/use-supervisor-modal-back";

export function SupervisorAppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname(); useSupervisorModalBack(pathname);
  const route = supervisorLoadingRoute(pathname);
  return <SupervisorWorkspaceFrame route={route} header={!route.main && <SupervisorPageHeader showAccount={route.showAccount} variant="child" prominentTitle={route.form}>{route.title}</SupervisorPageHeader>}
    navigation={route.showNavigation && <SupervisorBottomNavigation />}>{children}</SupervisorWorkspaceFrame>;
}
