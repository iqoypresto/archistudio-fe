"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw, Search } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { pdfExportApi, type MonthlyAreaMetricsItem } from "@/lib/api/pdf-export.api";

type MonthlyAreaSort = "missingDesc" | "lateDesc" | "codeAsc";

const SORT_LABELS: Record<MonthlyAreaSort, string> = {
  missingDesc: "Belum Lapor Terbanyak",
  lateDesc: "Terlambat Terbanyak",
  codeAsc: "Kode Area (A-Z)",
};

const MONTHLY_COLUMNS: DataColumn<MonthlyAreaMetricsItem>[] = [
  {
    key: "area",
    header: "Area",
    cell: (area) => (
      <span className="text-[13px] font-medium text-text-primary">
        <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
      </span>
    ),
  },
  { key: "requiredDays", header: "Hari Wajib", headerClassName: "text-right", cellClassName: "text-right text-text-primary", cell: (area) => area.requiredDays },
  { key: "onTime", header: "Tepat Waktu", headerClassName: "text-right", cellClassName: "text-right font-medium text-status-success-fg", cell: (area) => area.onTime },
  { key: "late", header: "Terlambat", headerClassName: "text-right", cellClassName: "text-right font-medium text-status-warning-fg", cell: (area) => area.late },
  {
    key: "missing",
    header: "Belum Lapor",
    headerClassName: "text-right",
    cellClassName: "text-right font-medium",
    cell: (area) => <span className={area.missing > 0 ? "text-status-danger-fg" : "text-text-muted"}>{area.missing}</span>,
  },
];

function sortMonthlyAreas(
  areas: MonthlyAreaMetricsItem[],
  search: string,
  sortBy: MonthlyAreaSort,
): MonthlyAreaMetricsItem[] {
  const query = search.trim().toLowerCase();
  const filtered = query
    ? areas.filter(
        (area) =>
          area.areaCode.toLowerCase().includes(query) || area.areaName.toLowerCase().includes(query),
      )
    : areas;

  return [...filtered].sort((a, b) => {
    if (sortBy === "codeAsc") return a.areaCode.localeCompare(b.areaCode, "id");
    if (sortBy === "lateDesc") {
      return b.late - a.late || b.missing - a.missing || a.areaCode.localeCompare(b.areaCode, "id");
    }
    return b.missing - a.missing || b.late - a.late || a.areaCode.localeCompare(b.areaCode, "id");
  });
}

export function PeriodMonthlyPreviewPanel({
  projectId,
  month,
}: {
  projectId: string;
  month: string;
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<MonthlyAreaSort>("missingDesc");

  const summaryQuery = useQuery({
    queryKey: ["pdf-export", "monthly-summary", projectId, month],
    queryFn: () => pdfExportApi.getMonthlyReportSummary({ projectId, month }),
    enabled: Boolean(projectId && /^\d{4}-\d{2}$/.test(month)),
  });

  const totalCount = summaryQuery.data?.areas.length ?? 0;
  const hasFilters = Boolean(search.trim() || sortBy !== "missingDesc");
  const visibleAreas = useMemo(
    () => (summaryQuery.data ? sortMonthlyAreas(summaryQuery.data.areas, search, sortBy) : undefined),
    [summaryQuery.data, search, sortBy],
  );
  const handleReset = () => {
    setSearch("");
    setSortBy("missingDesc");
  };

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3.5 sm:px-5">
        <h2 className="text-sm font-semibold text-text-primary">
          Pratinjau Rekap Bulanan ({month})
        </h2>
        <span className="text-xs text-text-muted">
          {hasFilters && visibleAreas ? `${visibleAreas.length} / ${totalCount} area` : `${totalCount} area terdaftar`}
        </span>
      </div>

      {totalCount > 0 && (
        <div className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-text-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau kode area…"
              className="h-10 pl-8 text-xs sm:h-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-full sm:w-52">
              <Select value={sortBy} onValueChange={(val: string | null) => setSortBy((val as MonthlyAreaSort) ?? "missingDesc")}>
                <SelectTrigger aria-label="Urutkan area bulanan" className="h-10 text-xs sm:h-9">
                  <SelectValue>{SORT_LABELS[sortBy]}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  <SelectItem value="missingDesc">Belum Lapor Terbanyak</SelectItem>
                  <SelectItem value="lateDesc">Terlambat Terbanyak</SelectItem>
                  <SelectItem value="codeAsc">Kode Area (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {hasFilters && (
              <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-9 gap-1.5 px-2.5 text-xs text-text-secondary">
                <RotateCcw className="size-3.5" /> Reset Filter
              </Button>
            )}
          </div>
        </div>
      )}

      <AsyncStateView
        bare
        isLoading={summaryQuery.isLoading}
        isError={summaryQuery.isError}
        error={summaryQuery.error}
        data={visibleAreas}
        isEmpty={(areas) => areas.length === 0}
        onRetry={() => void summaryQuery.refetch()}
        emptyTitle={hasFilters ? "Tidak ada area yang cocok dengan pencarian" : "Belum ada area terdaftar pada proyek ini"}
        emptyDescription={
          hasFilters
            ? "Coba ubah kata kunci pencarian area atau reset filter."
            : "Tambahkan area dan penugasan pengawas untuk melihat rekap bulanan."
        }
        emptyAction={hasFilters ? <Button type="button" variant="outline" size="sm" onClick={handleReset}>Reset Filter</Button> : undefined}
      >
        {(areas) => (
          <ServerDataTable
            columns={MONTHLY_COLUMNS}
            data={areas}
            getRowKey={(area) => area.areaCode}
            bare
            renderMobileCard={(area) => (
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-text-primary">
                  <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
                </p>
                <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-border/70 bg-surface-elevated/50 p-2 text-center text-xs">
                  <div>
                    <p className="text-xs text-text-muted">Wajib</p>
                    <p className="mt-0.5 font-semibold text-text-primary">{area.requiredDays}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Tepat</p>
                    <p className="mt-0.5 font-semibold text-status-success-fg">{area.onTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Telat</p>
                    <p className="mt-0.5 font-semibold text-status-warning-fg">{area.late}</p>
                  </div>
                  <div>
                    <p className="text-xs text-text-muted">Belum</p>
                    <p className={`mt-0.5 font-semibold ${area.missing > 0 ? "text-status-danger-fg" : "text-text-muted"}`}>
                      {area.missing}
                    </p>
                  </div>
                </div>
              </div>
            )}
          />
        )}
      </AsyncStateView>
    </section>
  );
}
