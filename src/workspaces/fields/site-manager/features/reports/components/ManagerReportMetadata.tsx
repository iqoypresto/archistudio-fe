import { Building2, CalendarDays, Clock, UserRound } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { managerWeekRange } from "../lib/manager-obligation-display";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

function formatDate(iso: string, withTime = false) {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(date);
  if (!withTime) return day;
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(date);
  return `${day} · ${time} WIB`;
}

export function ManagerReportMetadata({ report }: { report: SiteManagerReportListItem }) {
  const urgent = report.type === "URGENT";
  const status = urgent ? "Mendesak" : report.late === true ? "Terlambat" : report.late === false ? "Tepat Waktu" : "Terkirim";
  const tone = urgent ? "urgent" : report.late === true ? "late" : report.late === false ? "on-time" : "sent";
  const rows = [
    { icon: CalendarDays, label: urgent ? "Tanggal Kejadian" : "Periode", value: urgent ? report.eventDate ? formatDate(report.eventDate) : "Tidak tersedia" : report.routineWeekStart ? `Minggu ${managerWeekRange(report.routineWeekStart)}` : "Tidak tersedia" },
    { icon: UserRound, label: "Pengirim", value: report.author ? `${report.author.name} (Site Manager)` : "Tidak tersedia" },
    { icon: Clock, label: "Tanggal Kirim", value: formatDate(report.submittedAt, true) },
    { icon: Building2, label: "Lokasi", value: `${report.area.project.code} · ${report.area.name}` },
  ];
  return <Card className="manager-detail-card"><CardContent>
    <div className="manager-detail-meta-top"><p>{urgent ? "Laporan Mendesak" : "Laporan Rutin"}</p><Badge variant="secondary" className={`manager-detail-status manager-detail-status-${tone}`}><span aria-hidden />{status}</Badge></div>
    <h2>{report.area.name}</h2>
    <dl className="manager-detail-facts">{rows.map(({ icon: Icon, label, value }) => <div key={label}><dt><Icon aria-hidden />{label}</dt><dd>{value}</dd></div>)}</dl>
  </CardContent></Card>;
}
