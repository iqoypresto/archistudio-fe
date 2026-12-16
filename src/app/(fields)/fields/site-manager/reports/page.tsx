import type { Metadata } from "next";
import { SiteManagerRouteLoading } from "@/workspaces/fields/site-manager/shell/SiteManagerRouteLoading";
import { Suspense } from "react";
import { ManagerReportHub } from "@/workspaces/fields/site-manager/features/reports/components/ManagerReportHub";

export const metadata: Metadata = { title: "Laporan" };

export default function SiteManagerReportsPage() { return <Suspense fallback={<SiteManagerRouteLoading />}><ManagerReportHub /></Suspense>; }
