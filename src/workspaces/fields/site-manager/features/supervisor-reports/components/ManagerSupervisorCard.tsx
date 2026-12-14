import Link from "next/link";
import { Camera, ChevronRight, UserRound } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import type { PaginatedReportsResponse } from "../types/sm-supervisor-report.types";
export function ManagerSupervisorCard({ report }: { report: PaginatedReportsResponse["data"][number] }) {
  return <Card className="manager-spv-card"><CardContent>
    <div className="manager-spv-card-heading"><h3>{report.project.code} · {report.area.name}</h3><Badge variant="secondary" className={`manager-spv-status ${report.isLate ? "manager-spv-status-late" : ""}`}><span aria-hidden className="manager-spv-status-dot" />{report.isLate ? "Terlambat" : "Tepat Waktu"}</Badge></div>
    <p className="manager-spv-author"><UserRound aria-hidden />{report.supervisor.name}</p>
    <p className="manager-spv-preview line-clamp-2">{report.preview || (report.reportType === "NO_WORK" ? "Tidak ada pekerjaan pada tanggal laporan ini." : "Lihat detail untuk membaca laporan lengkap.")}</p>
    <div className="manager-spv-card-footer"><p><Camera aria-hidden />{report.photoCount} foto</p><Link href={`/fields/site-manager/supervisor-reports/${report.id}`} aria-label={`Lihat detail laporan ${report.project.code}, ${report.area.name}, ${report.reportDate}`} className={cn(buttonVariants({ variant: "ghost" }), "manager-spv-detail")}>Lihat Detail<ChevronRight aria-hidden /></Link></div>
  </CardContent></Card>;
}
