"use client";
import { usePathname } from "next/navigation";
import { SupervisorPageLayout, SupervisorPageTitle } from "./SupervisorPageLayout";
import { SupervisorContentSkeleton, type SupervisorSkeletonVariant } from "../components/SupervisorContentSkeleton";

export function SupervisorRouteLoading() {
  const path = usePathname();
  let variant: SupervisorSkeletonVariant = "home";
  let title = "Home";
  if (path.includes("/finance")) { variant = path.endsWith("/new") ? "form" : "finance"; title = "Laporan Keuangan"; }
  else if (path.includes("/history")) { variant = "history"; title = "Riwayat"; }
  else if (path.includes("/projects")) { variant = path.endsWith("/projects") ? "project" : path.endsWith("/drawings") || path.endsWith("/comms") ? "files" : "project-detail"; title = "Project"; }
  else if (path.includes("/reports")) { variant = path.endsWith("/new") ? "form" : path.endsWith("/reports") ? "reports" : "detail"; title = "Laporan"; }
  const content = <SupervisorContentSkeleton variant={variant} />;
  const main = ["/home", "/finance", "/history", "/projects", "/reports"].some(suffix => path.endsWith(suffix));
  return main ? <SupervisorPageLayout headerContent={<SupervisorPageTitle>{title}</SupervisorPageTitle>}>{content}</SupervisorPageLayout> : content;
}
