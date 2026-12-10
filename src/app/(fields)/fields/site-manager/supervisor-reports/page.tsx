import { Suspense } from "react";
import { SupervisorReportList } from "@/workspaces/fields/site-manager/features/supervisor-reports/components/SupervisorReportList";
export default function Page() { return <Suspense fallback={<p>Memuat laporan Supervisor…</p>}><SupervisorReportList /></Suspense>; }
