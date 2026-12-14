"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, MapPin, TriangleAlert } from "lucide-react";
import { ManagerAsyncStateView } from "@/workspaces/fields/site-manager/shell/ManagerAsyncStateView";
import { Card, CardContent } from "@/shared/components/ui/card";
import { useSiteManagerBootstrapQuery } from "../hooks/use-site-manager-bootstrap";
import { ManagerHomeShortcuts } from "./ManagerHomeShortcuts";
import { ManagerHomeProjects } from "./ManagerHomeProjects";

export function SiteManagerHomeContent() {
  const query = useSiteManagerBootstrapQuery();
  return <ManagerAsyncStateView isLoading={query.isLoading} isError={query.isError} error={query.error} data={query.data} onRetry={() => void query.refetch()} skeleton="home" isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching}>
    {data => <div className="manager-home-content">
      <Card className="manager-work-area"><CardContent className="manager-work-area-content">
        <div className="manager-work-area-heading"><div><p>Wilayah Kerja Aktif</p><h2>{data.summary.areaCount} Area Kelolaan</h2></div><span className="manager-area-icon"><MapPin aria-hidden /></span></div>
        <Link href="/fields/site-manager/reports" className={`manager-week-alert ${!data.summary.hasPendingReports ? "manager-week-complete" : ""}`}>
          <span>{data.summary.hasPendingReports ? <TriangleAlert aria-hidden /> : <CheckCircle2 aria-hidden />}{data.summary.hasPendingReports ? "Ada Laporan yang harus dibuat" : "Tidak ada laporan yang harus dibuat"}</span><ChevronRight aria-hidden />
        </Link>
      </CardContent></Card>
      <ManagerHomeShortcuts />
      <ManagerHomeProjects data={data} />
    </div>}
  </ManagerAsyncStateView>;
}
