"use client";
import { usePathname } from "next/navigation";
import { SupervisorPageHeader, SupervisorPageContent, SupervisorPageTitle } from "./SupervisorPageLayout";
import { SupervisorContentSkeleton } from "../components/SupervisorContentSkeleton";
import { SupervisorHomeHeader } from "../features/home/components/SupervisorHomeHeader";
import { supervisorLoadingRoute } from "./supervisor-loading-route";
import { SupervisorLoadingControls } from "./SupervisorLoadingControls";
export function SupervisorRouteLoading() {
  const route = supervisorLoadingRoute(usePathname());
  const content = <div className="space-y-5"><SupervisorLoadingControls variant={route.variant} /><SupervisorContentSkeleton variant={route.variant} /></div>;
  return route.main ? <><SupervisorPageHeader preview>{route.variant === "home" ? <SupervisorHomeHeader loading /> : <SupervisorPageTitle>{route.title}</SupervisorPageTitle>}</SupervisorPageHeader><SupervisorPageContent overlap={route.raised ? "raised" : "standard"}>{content}</SupervisorPageContent></> : content;
}
