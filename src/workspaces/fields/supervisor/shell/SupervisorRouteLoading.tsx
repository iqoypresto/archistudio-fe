"use client";
import { usePathname } from "next/navigation";
import { SupervisorPageHeader, SupervisorPageContent, SupervisorPageTitle } from "./SupervisorPageLayout";
import { SupervisorContentSkeleton } from "../components/SupervisorContentSkeleton";
import { SupervisorHomeHeader } from "../features/home/components/SupervisorHomeHeader";
import { supervisorLoadingRoute } from "./supervisor-loading-route";
export function SupervisorRouteLoading() {
  const route = supervisorLoadingRoute(usePathname());
  const content = <SupervisorContentSkeleton variant={route.variant} />;
  return route.main ? <><SupervisorPageHeader preview>{route.variant === "home" ? <SupervisorHomeHeader loading /> : <SupervisorPageTitle>{route.title}</SupervisorPageTitle>}</SupervisorPageHeader><SupervisorPageContent overlap={route.raised ? "raised" : "standard"}>{content}</SupervisorPageContent></> : content;
}
