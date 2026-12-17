"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { isDateRangeDraftUnchanged, validateDateRangeDraft } from "@/shared/lib/date-range-filter";
import type { ReportType } from "@/workspaces/office/features/daily-reports/types/report.types";

const TYPE_LABELS: Record<string, string> = {
  ALL: "Semua Tipe",
  WORK: "Ada Pekerjaan",
  NO_WORK: "Tanpa Pekerjaan",
};

interface ReportMobileSearchBarProps {
  value: string;
  placeholder: string;
  panelId: string;
  mobileOpen: boolean;
  activeCount: number;
  onSearchChange: (val: string) => void;
  onToggleOpen: () => void;
}

export function ReportMobileSearchBar({
  value, placeholder, panelId, mobileOpen, activeCount, onSearchChange, onToggleOpen,
}: ReportMobileSearchBarProps) {
  return (
    <div className="flex items-center gap-2 lg:hidden">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" aria-hidden="true" />
        <Input
          type="text"
          aria-label="Cari laporan harian"
          maxLength={100}
          value={value}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="h-11 pl-8 text-base md:text-xs lg:h-9"
        />
      </div>
      <Button
        type="button"
        variant={mobileOpen || activeCount > 0 ? "default" : "outline"}
        aria-expanded={mobileOpen}
        aria-controls={panelId}
        onClick={onToggleOpen}
        className="h-11 shrink-0 gap-1.5 px-3 text-xs lg:h-9"
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        <span>Filter</span>
        {activeCount > 0 && (
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-white/15 text-[11px] font-semibold tabular-nums">
            {activeCount}
          </span>
        )}
      </Button>
    </div>
  );
}

interface ReportSecondaryFilterRowProps {
  dateFrom?: string;
  dateTo?: string;
  reportType?: ReportType;
  sortOrder: "asc" | "desc";
  typeAriaLabel: string;
  sortAriaLabel: string;
  onApplyDateRange: (range: { dateFrom?: string; dateTo?: string }) => void;
  onReportTypeChange: (val?: ReportType) => void;
  onSortOrderChange: (val: "asc" | "desc") => void;
  onReset: () => void;
}

export function ReportSecondaryFilterRow({
  dateFrom, dateTo, reportType, sortOrder, typeAriaLabel, sortAriaLabel,
  onApplyDateRange, onReportTypeChange, onSortOrderChange, onReset,
}: ReportSecondaryFilterRowProps) {
  const typeVal = reportType ?? "ALL";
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

  const dateRangeError = validateDateRangeDraft(draftDateFrom, draftDateTo);
  const isUnchanged = isDateRangeDraftUnchanged({ dateFrom: draftDateFrom, dateTo: draftDateTo }, { dateFrom, dateTo });

  function handleDateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateRangeError || isUnchanged) return;
    onApplyDateRange({ dateFrom: draftDateFrom || undefined, dateTo: draftDateTo || undefined });
  }

  function handleResetClick() {
    setDraftDateFrom("");
    setDraftDateTo("");
    onReset();
  }

  return (
    <div className="space-y-2 border-t border-border/60 pt-3">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <form
          noValidate
          onSubmit={handleDateSubmit}
          className="grid grid-cols-2 gap-2 text-xs text-text-secondary lg:flex lg:items-center"
        >
          <span className="hidden lg:inline">Periode:</span>
          <label className="space-y-1 lg:space-y-0">
            <span className="block text-[11px] text-text-muted lg:hidden">Dari tanggal</span>
            <Input
              type="date"
              aria-label="Dari tanggal"
              value={draftDateFrom}
              onChange={(e) => setDraftDateFrom(e.target.value)}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
          </label>
          <span className="hidden text-text-muted lg:inline">—</span>
          <label className="space-y-1 lg:space-y-0">
            <span className="block text-[11px] text-text-muted lg:hidden">Sampai tanggal</span>
            <Input
              type="date"
              aria-label="Sampai tanggal"
              value={draftDateTo}
              onChange={(e) => setDraftDateTo(e.target.value)}
              className="h-11 w-full tabular-nums lg:h-9 lg:w-38 lg:text-xs"
            />
          </label>
          <Button
            type="submit"
            variant="default"
            disabled={Boolean(dateRangeError) || isUnchanged}
            className="col-span-2 h-11 px-3 text-xs lg:col-span-1 lg:h-9"
          >
            Terapkan
          </Button>
        </form>

        <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:items-center">
          <div className="w-full lg:w-40">
            <Select
              value={typeVal}
              onValueChange={(val: string | null) =>
                onReportTypeChange(!val || val === "ALL" ? undefined : (val as ReportType))
              }
            >
              <SelectTrigger aria-label={typeAriaLabel} className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
                <SelectValue placeholder="Semua Tipe">{TYPE_LABELS[typeVal]}</SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="ALL">Semua Tipe</SelectItem>
                <SelectItem value="WORK">Ada Pekerjaan</SelectItem>
                <SelectItem value="NO_WORK">Tanpa Pekerjaan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full lg:w-40">
            <Select value={sortOrder} onValueChange={(val: string | null) => onSortOrderChange(val === "asc" ? "asc" : "desc")}>
              <SelectTrigger aria-label={sortAriaLabel} className="h-11 bg-surface text-sm sm:h-9 sm:text-xs">
                <SelectValue>{sortOrder === "asc" ? "Terlama dahulu" : "Terbaru dahulu"}</SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectItem value="desc">Terbaru dahulu</SelectItem>
                <SelectItem value="asc">Terlama dahulu</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleResetClick}
            className="col-span-2 h-11 w-full gap-1.5 px-3 text-xs text-text-secondary lg:col-span-1 lg:h-9 lg:w-auto"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" /> Reset Filter
          </Button>
        </div>
      </div>

      {dateRangeError && <p role="alert" className="text-xs text-status-danger-fg">{dateRangeError}</p>}
    </div>
  );
}
