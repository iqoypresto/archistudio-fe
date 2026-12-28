import Link from "next/link";
import { Building2, Clock3, TriangleAlert, CircleCheck } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { SiteManagerReportObligation } from "../types/site-manager-report.types";

export function ManagerObligationCard({ item }: { item: SiteManagerReportObligation }) {
  const query = new URLSearchParams({ areaId: item.area.id, weekStart: item.weekStart });
  const href = item.reportId ? `/fields/site-manager/reports/${item.reportId}` : `/fields/site-manager/reports/new?${query}`;
  const Icon = item.reportId ? CircleCheck : TriangleAlert;
  return (
    <Card className={`manager-obligation-card manager-obligation-${item.statusTone} ${item.reportId && item.timeliness === "LATE" ? "manager-obligation-submitted-late" : ""}`}>
      <div className="manager-obligation-card-heading">
        <p className="manager-obligation-period">Minggu {item.periodLabel}</p>
        <Badge className="manager-obligation-status"><Icon aria-hidden />{item.statusLabel}</Badge>
      </div>
      <CardContent>
        <div className="manager-obligation-body">
          <h3>{item.area.name}</h3>
          <p className="manager-obligation-project"><Building2 aria-hidden /><span>{item.area.project.name}</span></p>
          <p className="manager-obligation-deadline"><Clock3 aria-hidden /><span>Batas: {item.deadlineLabel}</span></p>
        </div>
        {item.reportId || item.canCreate
          ? <Button nativeButton={false} render={<Link href={href} />} className="manager-obligation-action">{item.actionLabel}</Button>
          : <Button disabled className="manager-obligation-action">Tidak tersedia</Button>}
      </CardContent>
    </Card>
  );
}
