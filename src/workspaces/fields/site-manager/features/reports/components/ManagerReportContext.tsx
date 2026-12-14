"use client";
import { useState, type ReactNode } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { BriefcaseBusiness, CalendarDays, Info, MapPin, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import type { ManagerReportValues } from "../schemas/manager-report.schema";
import { managerWeekRange } from "../lib/manager-obligation-display";
import { managerContextProjects, managerContextAreas, type ManagerContextArea } from "../lib/manager-context-options";
interface Props { form: UseFormReturn<ManagerReportValues>; urgent: boolean; maxDate: string; locked: boolean; areas: ManagerContextArea[]; projectName?: string; areaName?: string; weekStart?: string }
function InfoRow({ icon: Icon, label, tone, children }: { icon: LucideIcon; label: string; tone: string; children: ReactNode }) {
  return <div className="manager-project-info-row"><dt><span className={`manager-project-info-icon manager-project-info-icon-${tone}`}><Icon aria-hidden /></span><span>{label}</span></dt><dd>{children}</dd></div>;
}
export function ManagerReportContext({ form, urgent, maxDate, locked, areas, projectName, areaName, weekStart }: Props) {
  const selectedAreaId = useWatch({ control: form.control, name: "areaId" });
  const [chosenProject, setChosenProject] = useState("");
  const selectedArea = areas.find(area => area.id === selectedAreaId);
  const projectId = selectedArea?.project.id ?? chosenProject;
  const projects = managerContextProjects(areas);
  const availableAreas = managerContextAreas(areas, projectId);
  const validWeek = weekStart && /^\d{4}-\d{2}-\d{2}$/.test(weekStart) && Number.isFinite(Date.parse(weekStart));
  return <Card className="manager-report-context">
    <CardHeader className="manager-project-info-header"><h2><Info aria-hidden />Informasi Proyek</h2></CardHeader>
    <CardContent><dl className="manager-project-info-rows">
      <InfoRow icon={BriefcaseBusiness} label="Project" tone="project">
        {urgent && !locked ? <Select value={projectId || null} onValueChange={value => { setChosenProject(value ?? ""); form.setValue("areaId", "", { shouldDirty: true }); }}>
          <SelectTrigger aria-label="Pilih project laporan mendesak"><SelectValue>{projects.find(project => project.id === projectId)?.name ?? "Pilih project"}</SelectValue></SelectTrigger>
          <SelectContent>{projects.map(project => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent>
        </Select> : projectName ?? selectedArea?.project.name ?? "Memeriksa project…"}
      </InfoRow>
      <InfoRow icon={MapPin} label="Area" tone="area">
        {urgent && !locked ? <Select value={selectedAreaId || null} onValueChange={value => form.setValue("areaId", value ?? "", { shouldDirty: true })} disabled={!projectId}>
          <SelectTrigger aria-label="Pilih area laporan mendesak"><SelectValue>{selectedArea?.name ?? (projectId ? "Pilih area" : "Pilih project dahulu")}</SelectValue></SelectTrigger>
          <SelectContent>{availableAreas.map(area => <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>)}</SelectContent>
        </Select> : areaName ?? selectedArea?.name ?? "Memeriksa area…"}
      </InfoRow>
      <InfoRow icon={CalendarDays} label={urgent ? "Tanggal" : "Periode"} tone="period">
        {urgent ? <Input aria-label="Tanggal kejadian laporan mendesak" type="date" max={maxDate} disabled={locked} {...form.register("eventDate")} /> : validWeek ? `Minggu ${managerWeekRange(weekStart)}` : "Periode belum dipilih"}
      </InfoRow>
    </dl>
    {urgent && <p className="manager-project-info-note">Laporan mendesak tidak menggantikan laporan rutin.</p>}
    {form.formState.errors.areaId && <p role="alert" className="text-destructive">{form.formState.errors.areaId.message}</p>}
    {urgent && form.formState.errors.eventDate && <p role="alert" className="text-destructive">{form.formState.errors.eventDate.message}</p>}
    </CardContent>
  </Card>;
}
