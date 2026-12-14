import Link from "next/link";
import { Building2, CalendarDays, Clock3, TriangleAlert, CircleCheck } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { SiteManagerReportObligation } from "../types/site-manager-report.types";
import { managerDeadline, managerObligationState, managerWeekRange } from "../lib/manager-obligation-display";

export function ManagerObligationCard({ item }: { item: SiteManagerReportObligation }) {
  const state = managerObligationState(item);
  const query = new URLSearchParams({ areaId: item.area.id, weekStart: item.weekStart });
  const href = item.reportId ? `/fields/site-manager/reports/${item.reportId}` : `/fields/site-manager/reports/new?${query}`;
  const Icon = item.reportId ? CircleCheck : TriangleAlert;
  return <Card className={`manager-obligation-card manager-obligation-${state.tone} ${item.reportId && item.timeliness === "LATE" ? "manager-obligation-submitted-late" : ""}`}><CardContent>
    <Badge className="manager-obligation-status"><Icon aria-hidden />{state.label}</Badge>
    <h3>{item.area.project.code} · {item.area.code} — {item.area.name}</h3>
    <p className="manager-obligation-project"><Building2 aria-hidden />{item.area.project.name}</p>
    <div className="manager-obligation-dates"><p><CalendarDays aria-hidden /><span>Minggu {managerWeekRange(item.weekStart)}</span></p>
      <p className="manager-obligation-deadline"><Clock3 aria-hidden /><span>Batas: {managerDeadline(item.deadlineAt)}</span></p>
    </div>
    {item.reportId || item.canCreate ? <Button nativeButton={false} render={<Link href={href} />} className="manager-obligation-action">{state.action}</Button> : <Button disabled className="manager-obligation-action">Tidak tersedia</Button>}
  </CardContent></Card>;
}
