import Link from "next/link";
import { ArrowRight, Camera, Clock } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/cn";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

function reportDate(item: SiteManagerReportListItem) {
  const date = item.type === "WEEKLY" ? item.routineWeekStart : item.eventDate;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(date ?? item.submittedAt));
}

export function ManagerHistoryCard({ item, detailBaseHref }: { item: SiteManagerReportListItem; detailBaseHref: string }) {
  const urgent = item.type === "URGENT";
  const status = urgent ? "Mendesak" : item.late === true ? "Terlambat" : item.late === false ? "Tepat Waktu" : "Terkirim";
  const tone = urgent ? "urgent" : item.late === true ? "late" : item.late === false ? "on-time" : "sent";
  return <Card className="manager-history-card"><CardContent>
    <div className="manager-history-meta">
      <p><Clock aria-hidden /><span>{urgent ? "Mendesak" : "Rutin"} • {reportDate(item)}</span></p>
      <Badge variant="secondary" className={`manager-history-status manager-history-status-${tone}`}><span aria-hidden className="manager-history-dot" />{status}</Badge>
    </div>
    <h2>{item.area.project.code} · {item.area.name}</h2>
    <p className="manager-history-photos"><Camera aria-hidden />Jumlah Foto: {item.photoCount ?? item.photos?.length ?? 0} Foto</p>
    <p className="manager-history-preview line-clamp-2">Laporan: {item.preview || item.bodyBlocks?.[0]?.text || "Tidak ada ringkasan laporan."}</p>
    <Link href={`${detailBaseHref}/${item.id}`} aria-label={`Lihat detail laporan ${item.area.project.code}, ${item.area.name}, ${reportDate(item)}`} className={cn(buttonVariants({ variant: "outline" }), "manager-history-detail")}>
      Lihat Detail<ArrowRight aria-hidden />
    </Link>
  </CardContent></Card>;
}
