"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { isDateRangeDraftUnchanged, validateDateRangeDraft } from "@/shared/lib/date-range-filter";
import { useProjectsQuery } from "@/workspaces/office/features/projects/hooks/project.hooks";
import type { SiteManagerReportType } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";

const TYPE_LABELS: Record<"ALL" | SiteManagerReportType, string> = {
  ALL: "Semua Tipe",
  WEEKLY: "Rutin Mingguan",
  URGENT: "Mendesak",
};

interface OfficeSiteManagerReportFiltersProps {
  projectId?: string;
  type?: SiteManagerReportType;
  dateFrom?: string;
  dateTo?: string;
  onProjectChange: (nextProjectId?: string) => void;
  onTypeChange: (nextType?: SiteManagerReportType) => void;
  onApplyDateRange: (range: { dateFrom?: string; dateTo?: string }) => void;
  onReset: () => void;
}

export function OfficeSiteManagerReportFilters({
  projectId,
  type,
  dateFrom,
  dateTo,
  onProjectChange,
  onTypeChange,
  onApplyDateRange,
  onReset,
}: OfficeSiteManagerReportFiltersProps) {
  const projectsQuery = useProjectsQuery({ page: 1, pageSize: 100 }, { staleTime: 2 * 60_000 });
  const projects = projectsQuery.data?.data ?? [];

  const activeFrom = dateFrom ?? "";
  const activeTo = dateTo ?? "";
  const [prevFrom, setPrevFrom] = useState(activeFrom);
  const [prevTo, setPrevTo] = useState(activeTo);
  const [draftDateFrom, setDraftDateFrom] = useState(activeFrom);
  const [draftDateTo, setDraftDateTo] = useState(activeTo);
  if (activeFrom !== prevFrom || activeTo !== prevTo) {
    setPrevFrom(activeFrom);
    setPrevTo(activeTo);
    setDraftDateFrom(activeFrom);
    setDraftDateTo(activeTo);
  }

  const selectedProject = projects.find((item) => item.id === projectId);
  const typeValue = type ?? "ALL";
  const dateRangeError = validateDateRangeDraft(draftDateFrom, draftDateTo);
  const isUnchanged = isDateRangeDraftUnchanged(
    { dateFrom: draftDateFrom, dateTo: draftDateTo },
    { dateFrom, dateTo },
  );
  const hasAnyFilterOrDraft = Boolean(
    projectId || type || dateFrom || dateTo || draftDateFrom || draftDateTo,
  );

  function handleDateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateRangeError || isUnchanged) return;
    onApplyDateRange({
      dateFrom: draftDateFrom || undefined,
      dateTo: draftDateTo || undefined,
    });
  }

  function handleResetClick() {
    setDraftDateFrom("");
    setDraftDateTo("");
    onReset();
  }

  return (
    <div className="space-y-3 border-b border-border p-4 sm:px-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="w-full sm:w-64">
          <Select
            value={projectId ?? "ALL"}
            onValueChange={(value: string | null) =>
              onProjectChange(!value || value === "ALL" ? undefined : value)
            }
          >
            <SelectTrigger aria-label="Filter proyek" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
              <SelectValue placeholder="Semua Proyek">
                {selectedProject ? `${selectedProject.code} · ${selectedProject.name}` : "Semua Proyek"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="ALL">Semua Proyek</SelectItem>
              {projects.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.code} · {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-48">
          <Select
            value={typeValue}
            onValueChange={(value: string | null) =>
              onTypeChange(!value || value === "ALL" ? undefined : (value as SiteManagerReportType))
            }
          >
            <SelectTrigger aria-label="Filter tipe laporan Site Manager" className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
              <SelectValue placeholder="Semua Tipe">{TYPE_LABELS[typeValue]}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="ALL">Semua Tipe</SelectItem>
              <SelectItem value="WEEKLY">Rutin Mingguan</SelectItem>
              <SelectItem value="URGENT">Mendesak</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!hasAnyFilterOrDraft}
          onClick={handleResetClick}
          className="h-11 w-full gap-1.5 px-3 text-xs text-text-secondary sm:ml-auto sm:h-9 sm:w-auto"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset Filter
        </Button>
      </div>

      <div className="space-y-2 border-t border-border/60 pt-3">
        <form
          noValidate
          onSubmit={handleDateSubmit}
          className="grid grid-cols-2 gap-2 text-xs text-text-secondary sm:flex sm:flex-wrap sm:items-center"
        >
          <span className="hidden sm:inline">Periode:</span>
          <label className="space-y-1 sm:space-y-0">
            <span className="block text-[11px] text-text-muted sm:hidden">Dari tanggal</span>
            <Input
              type="date"
              aria-label="Dari tanggal"
              value={draftDateFrom}
              onChange={(e) => setDraftDateFrom(e.target.value)}
              className="h-11 w-full tabular-nums sm:h-9 sm:w-40 sm:text-xs"
            />
          </label>
          <span className="hidden text-text-muted sm:inline">—</span>
          <label className="space-y-1 sm:space-y-0">
            <span className="block text-[11px] text-text-muted sm:hidden">Sampai tanggal</span>
            <Input
              type="date"
              aria-label="Sampai tanggal"
              value={draftDateTo}
              onChange={(e) => setDraftDateTo(e.target.value)}
              className="h-11 w-full tabular-nums sm:h-9 sm:w-40 sm:text-xs"
            />
          </label>
          <Button
            type="submit"
            variant="default"
            disabled={Boolean(dateRangeError) || isUnchanged}
            className="col-span-2 h-11 px-3 text-xs sm:col-span-1 sm:h-9"
          >
            Terapkan
          </Button>
        </form>

        {dateRangeError && (
          <p role="alert" className="text-xs text-status-danger-fg">{dateRangeError}</p>
        )}
      </div>
    </div>
  );
}
