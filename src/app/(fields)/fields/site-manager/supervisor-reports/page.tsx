import type { Metadata } from "next";
import { SiteManagerRouteLoading } from "@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading";
import { Suspense } from "react";
import { SupervisorReportList } from "@/workspaces/fields/site-manager/features/supervisor-reports/components/SupervisorReportList";

export const metadata: Metadata = { title: "Laporan Supervisor" };

export default function Page() { return <Suspense fallback={<SiteManagerRouteLoading />}><SupervisorReportList /></Suspense>; }
