import { SiteManagerRouteLoading } from "@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading";
import { Suspense } from "react";
import { ManagerReportHub } from "@/workspaces/fields/site-manager/features/reports/components/ManagerReportHub";
export default function SiteManagerReportsPage() { return <Suspense fallback={<SiteManagerRouteLoading />}><ManagerReportHub /></Suspense>; }
