import { Suspense } from "react";
import { ManagerReportHub } from "@/workspaces/fields/site-manager/features/reports/components/ManagerReportHub";
export default function SiteManagerReportsPage() { return <Suspense fallback={<p>Memuat laporan…</p>}><ManagerReportHub /></Suspense>; }
