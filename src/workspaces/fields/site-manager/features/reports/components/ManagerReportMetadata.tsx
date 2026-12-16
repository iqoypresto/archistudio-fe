import { Building2, CalendarDays, Clock, UserRound } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

export function ManagerReportMetadata({ report }: { report: SiteManagerReportListItem }) {
  const urgent = report.type === "URGENT";
  const rows = [
    { icon: CalendarDays, label: urgent ? "Tanggal Kejadian" : "Periode", value: report.periodLabel ? (urgent ? report.periodLabel : `Minggu ${report.periodLabel}`) : "Tidak tersedia" },
    { icon: UserRound, label: "Pengirim", value: report.author ? `${report.author.name} (Site Manager)` : "Tidak tersedia" },
    { icon: Clock, label: "Tanggal Kirim", value: report.submittedAtLabel },
    { icon: Building2, label: "Lokasi", value: `${report.area.project.code} · ${report.area.name}` },
  ];
  return <Card className="manager-detail-card"><CardContent>
    <div className="manager-detail-meta-top"><p>{report.typeLabel}</p><Badge variant="secondary" className={`manager-detail-status manager-detail-status-${report.statusTone}`}><span aria-hidden />{report.statusLabel}</Badge></div>
    <h2>{report.area.name}</h2>
    <dl className="manager-detail-facts">{rows.map(({ icon: Icon, label, value }) => <div key={label}><dt><Icon aria-hidden />{label}</dt><dd>{value}</dd></div>)}</dl>
  </CardContent></Card>;
}
