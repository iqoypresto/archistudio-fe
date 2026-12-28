"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import {
  PROJECT_STATUS_OPTIONS,
  TIMEZONE_OPTIONS,
  type ProjectFormValues,
} from "@/workspaces/office/features/projects/schemas/project.validation";
import type { ProjectStatus } from "@/workspaces/office/features/projects/types/project.types";
import { RoutineHolidaysField } from "./RoutineHolidaysField";

interface ProjectScheduleSectionProps {
  register: UseFormRegister<ProjectFormValues>;
  control: Control<ProjectFormValues>;
  errors: FieldErrors<ProjectFormValues>;
  allowCompletedStatus?: boolean;
  isFieldsDisabled?: boolean;
  showOperationalStartDate?: boolean;
}

export function ProjectScheduleSection({
  register,
  control,
  errors,
  allowCompletedStatus = false,
  isFieldsDisabled = false,
  showOperationalStartDate = false,
}: ProjectScheduleSectionProps) {
  return (
    <div className="space-y-3 border-t border-border pt-3.5">
      <p className="text-xs font-semibold text-text-muted">Jadwal &amp; Operasional</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="startDate" className="text-xs font-medium">Tanggal Mulai</Label>
          <Input
            id="startDate"
            type="date"
            disabled={isFieldsDisabled}
            className="h-11 text-xs tabular-nums sm:h-9"
            {...register("startDate")}
          />
          {errors.startDate && <p className="text-xs text-status-danger-fg">{errors.startDate.message}</p>}
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <Label htmlFor="endDate" className="text-xs font-medium">Target Selesai</Label>
            <span className="text-[11px] text-text-muted">Opsional</span>
          </div>
          <Input
            id="endDate"
            type="date"
            disabled={isFieldsDisabled}
            className="h-11 text-xs tabular-nums sm:h-9"
            {...register("endDate")}
          />
          {errors.endDate && <p className="text-xs text-status-danger-fg">{errors.endDate.message}</p>}
        </div>
        <div className="space-y-1">
          <Label htmlFor="project-status" className="text-xs font-medium">Status Proyek</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={(val: string | null) => val && field.onChange(val as ProjectStatus)}
              >
                <SelectTrigger id="project-status" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                  <SelectValue placeholder="Pilih Status">
                    {PROJECT_STATUS_OPTIONS.find((opt) => opt.value === field.value)?.label ?? "Pilih Status"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {PROJECT_STATUS_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      disabled={opt.value === "SELESAI" && !allowCompletedStatus}
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.status && <p className="text-xs text-status-danger-fg">{errors.status.message}</p>}
        </div>
        {showOperationalStartDate && (
          <div className="space-y-1 sm:col-span-2">
            <Label htmlFor="operationalStartDate" className="text-xs font-medium">Tanggal Mulai Berjalan</Label>
            <Input
              id="operationalStartDate"
              type="date"
              className="h-11 text-xs tabular-nums sm:h-9"
              {...register("operationalStartDate")}
            />
            <p className="text-[11px] text-text-muted">
              Kewajiban laporan harian &amp; mingguan dihitung mulai tanggal ini. Tanggal mulai rencana tetap tersimpan.
            </p>
            {errors.operationalStartDate && (
              <p className="text-xs text-status-danger-fg">{errors.operationalStartDate.message}</p>
            )}
          </div>
        )}
        <div className="space-y-1">
          <Label htmlFor="timezone" className="text-xs font-medium">Zona Waktu</Label>
          <Controller
            name="timezone"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                disabled={isFieldsDisabled}
                onValueChange={(val: string | null) => val && field.onChange(val)}
              >
                <SelectTrigger id="timezone" className="h-11 w-full bg-surface text-sm sm:h-9 sm:text-xs">
                  <SelectValue placeholder="Pilih Zona Waktu">
                    {TIMEZONE_OPTIONS.find((t) => t.value === field.value)?.label ?? "Pilih Zona Waktu"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {TIMEZONE_OPTIONS.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <Controller
        name="routineHolidays"
        control={control}
        render={({ field }) => (
          <RoutineHolidaysField
            value={field.value ?? [0]}
            onChange={field.onChange}
            disabled={isFieldsDisabled}
          />
        )}
      />
    </div>
  );
}
