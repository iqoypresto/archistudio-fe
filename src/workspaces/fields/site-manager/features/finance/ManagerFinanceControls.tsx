"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../shell/ManagerSelect";
import { managerWeekRange } from "../reports/lib/manager-obligation-display";
import { financeWeek } from "./manager-finance-display";
import type { ManagerFinanceContext } from "./api/manager-finance.api";
export function ManagerFinanceWeek({ weekStart, onShift }: { weekStart: string; onShift: (days: number) => void }) {
  return <div className="manager-finance-period"><Button variant="outline" size="icon" aria-label="Minggu sebelumnya" onClick={() => onShift(-7)}><ArrowLeft aria-hidden /></Button>
    <p>{managerWeekRange(weekStart)}{weekStart === financeWeek(null).weekStart && <small>Minggu ini</small>}</p><Button variant="outline" size="icon" aria-label="Minggu berikutnya" onClick={() => onShift(7)}><ArrowRight aria-hidden /></Button>
  </div>;
}
export function ManagerFinanceProject({ context, projectId, onChange, disabled }: { disabled?: boolean; context: ManagerFinanceContext; projectId: string; onChange: (id: string) => void }) {
  return <Select disabled={disabled} value={projectId} onValueChange={value => { if (value) onChange(value); }}><SelectTrigger className="manager-finance-project" aria-label="Project keuangan"><SelectValue>Project: {context.projects.find(p => p.id === projectId)?.name ?? "Pilih project"}</SelectValue></SelectTrigger>
    <SelectContent className="manager-finance-select">{context.projects.map(p => <SelectItem key={p.id} value={p.id}>{p.code} · {p.name}</SelectItem>)}</SelectContent></Select>;
}
