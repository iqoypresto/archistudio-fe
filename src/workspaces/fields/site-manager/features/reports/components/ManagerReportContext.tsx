"use client";
import { useState } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Building2, MapPin } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/workspaces/fields/site-manager/shell/ManagerSelect";
import type { ManagerReportValues } from "../schemas/manager-report.schema";
import { managerContextProjects, managerContextAreas, type ManagerContextArea } from "../lib/manager-context-options";

interface Props {
  form: UseFormReturn<ManagerReportValues>;
  urgent: boolean;
  maxDate: string;
  locked: boolean;
  areas: ManagerContextArea[];
  projectName?: string;
  areaName?: string;
  periodLabel?: string | null;
  hasWeekStart?: boolean;
}

export function ManagerReportContext({ form, urgent, maxDate, locked, areas, projectName, areaName }: Props) {
  const selectedAreaId = useWatch({ control: form.control, name: "areaId" });
  const [chosenProject, setChosenProject] = useState("");
  const selectedArea = areas.find(area => area.id === selectedAreaId);
  const projectId = selectedArea?.project.id ?? chosenProject;
  const projects = managerContextProjects(areas);
  const availableAreas = managerContextAreas(areas, projectId);
  const resolvedProject = projectName ?? selectedArea?.project.name;
  const resolvedArea = areaName ?? selectedArea?.name;

  if (!urgent) {
    return (
      <Card className="manager-report-context manager-report-context-compact">
        <CardContent>
          <div className="manager-context-card-row">
            <span aria-hidden className="manager-context-pin"><MapPin /></span>
            <div className="manager-context-copy">
              <h2 className="manager-context-area">{resolvedArea ?? "Memeriksa area…"}</h2>
              <p className="manager-context-project"><Building2 aria-hidden /><span>{resolvedProject ?? "Memeriksa proyek…"}</span></p>
            </div>
          </div>
          {form.formState.errors.areaId && <p role="alert" className="text-sm text-destructive">{form.formState.errors.areaId.message}</p>}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="manager-report-context">
      <CardContent className="manager-urgent-context-fields">
        <div className="manager-form-field">
          <span className="manager-form-field-label">Proyek</span>
          {!locked ? (
            <Select value={projectId || null} onValueChange={value => { setChosenProject(value ?? ""); form.setValue("areaId", "", { shouldDirty: true }); }}>
              <SelectTrigger aria-label="Pilih proyek laporan mendesak"><SelectValue>{projects.find(project => project.id === projectId)?.name ?? "Pilih proyek"}</SelectValue></SelectTrigger>
              <SelectContent>{projects.map(project => <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>)}</SelectContent>
            </Select>
          ) : (
            <p className="manager-form-field-readonly">{resolvedProject ?? "Memeriksa proyek…"}</p>
          )}
        </div>
        <div className="manager-form-field">
          <span className="manager-form-field-label">Area</span>
          {!locked ? (
            <Select value={selectedAreaId || null} onValueChange={value => form.setValue("areaId", value ?? "", { shouldDirty: true })} disabled={!projectId}>
              <SelectTrigger aria-label="Pilih area laporan mendesak"><SelectValue>{selectedArea?.name ?? (projectId ? "Pilih area" : "Pilih proyek dulu")}</SelectValue></SelectTrigger>
              <SelectContent>{availableAreas.map(area => <SelectItem key={area.id} value={area.id}>{area.name}</SelectItem>)}</SelectContent>
            </Select>
          ) : (
            <p className="manager-form-field-readonly">{resolvedArea ?? "Memeriksa area…"}</p>
          )}
        </div>
        <label className="manager-form-field">
          <span className="manager-form-field-label">Tanggal Kejadian</span>
          <Input aria-label="Tanggal kejadian laporan mendesak" type="date" max={maxDate} disabled={locked} {...form.register("eventDate")} />
        </label>
        <p className="manager-project-info-note">Laporan ini tidak menggantikan laporan rutin mingguan.</p>
        {form.formState.errors.areaId && <p role="alert" className="text-sm text-destructive">{form.formState.errors.areaId.message}</p>}
        {form.formState.errors.eventDate && <p role="alert" className="text-sm text-destructive">{form.formState.errors.eventDate.message}</p>}
      </CardContent>
    </Card>
  );
}
