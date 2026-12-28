import Link from "next/link";
import { Camera, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import type { SiteManagerReportListItem } from "../types/site-manager-report.types";

export function ManagerHistoryCard({ item, detailBaseHref }: { item: SiteManagerReportListItem; detailBaseHref: string }) {
  const periodText = item.periodLabel ?? item.submittedAtLabel;
  const photoCount = item.photoCount ?? item.photos?.length ?? 0;
  const isUrgent = item.type === "URGENT";
  const typeText = isUrgent ? "Mendesak" : "Rutin";

  return (
    <Card className="manager-history-card">
      <div className="manager-history-card-heading">
        <time>{periodText}</time>
        <Badge variant="secondary" className={`manager-history-type-badge manager-history-type-badge-${isUrgent ? "urgent" : "weekly"}`}>
          <span aria-hidden className="manager-history-dot" />{typeText}
        </Badge>
      </div>
      <CardContent>
        <div className="manager-history-body">
          <div className="manager-history-area-row">
            <h2>{item.area.name}</h2>
            {!isUrgent && (
              <span className={`manager-history-timeliness manager-history-timeliness-${item.statusTone}`}>
                {item.statusLabel}
              </span>
            )}
          </div>
          <p className="manager-history-project">{item.area.project.name}</p>
        </div>
        <div className="manager-history-card-footer">
          <span className="manager-history-photos"><Camera aria-hidden />{photoCount} foto</span>
          <Link href={`${detailBaseHref}/${item.id}`} aria-label={`Lihat detail laporan ${item.area.project.code}, ${item.area.name}, ${periodText}`} className="manager-history-detail">
            Detail<ChevronRight aria-hidden />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
