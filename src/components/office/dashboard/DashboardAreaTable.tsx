import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { cn } from "@/lib/utils";
import { formatTimeInTimezone } from "@/lib/utils/office-format";
import { getRoleLabel } from "@/lib/utils/role";
import { resolveAreaStatusBadgeTone } from "@/lib/validation/dashboard.validation";
import type { AreaDailyStatusType, DashboardAreaStatusItem } from "@/types/api/dashboard.types";
import { DashboardAreaMobileCard } from "./DashboardAreaMobileList";

interface DashboardAreaTableProps {
  areas: DashboardAreaStatusItem[];
  hasFilters?: boolean;
  onResetFilters?: () => void;
}

const STATUS_LABEL: Record<AreaDailyStatusType, string> = {
  TERKIRIM: "Tepat Waktu",
  TERLAMBAT: "Diunggah Terlambat",
  BELUM_LAPOR: "Belum Lapor",
  LIBUR_RUTIN: "Libur Rutin",
  BELUM_DITUGASKAN: "Belum Ditugaskan",
  DI_LUAR_JADWAL: "Di Luar Jadwal",
};

const STATUS_PRIORITY: Record<AreaDailyStatusType, number> = {
  BELUM_LAPOR: 1,
  BELUM_DITUGASKAN: 2,
  TERLAMBAT: 3,
  TERKIRIM: 4,
  LIBUR_RUTIN: 5,
  DI_LUAR_JADWAL: 6,
};

function getAreaPriority(area: DashboardAreaStatusItem): number {
  if (area.supervisor?.isActive === false) return 0;
  if (!area.supervisor) return 2;
  return STATUS_PRIORITY[area.status];
}

function sortAreas(items: DashboardAreaStatusItem[]): DashboardAreaStatusItem[] {
  return [...items].sort((a, b) => {
    const priorityDiff = getAreaPriority(a) - getAreaPriority(b);
    if (priorityDiff !== 0) return priorityDiff;
    return a.areaName.localeCompare(b.areaName, "id");
  });
}

function renderAreaNote(area: DashboardAreaStatusItem) {
  if (area.supervisor?.isActive === false) {
    return <StatusIndicator tone="danger">Pengawas nonaktif</StatusIndicator>;
  }
  if (!area.supervisor || area.status === "BELUM_DITUGASKAN") {
    return <StatusIndicator tone="warning">Belum di-plot</StatusIndicator>;
  }
  if (area.status === "BELUM_LAPOR") {
    return <span className="text-[13px] text-text-muted">Belum mengirim laporan</span>;
  }
  if (area.isLate) {
    return <span className="text-[13px] text-text-muted">Dikirim setelah batas waktu</span>;
  }
  return <span className="text-[13px] text-text-muted">-</span>;
}

const COLUMNS: DataColumn<DashboardAreaStatusItem>[] = [
  {
    key: "area",
    header: "Area & Proyek",
    cell: (area) => (
      <div className="space-y-0.5">
        <p className="text-[13px] font-medium text-text-primary">
          <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
        </p>
        <p className="text-xs text-text-secondary">
          {area.projectCode} · {area.projectName}
        </p>
      </div>
    ),
  },
  {
    key: "supervisor",
    header: "Supervisor Aktif",
    cell: (area) =>
      area.supervisor ? (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">{area.supervisor.name}</p>
          <p className="text-xs text-text-muted">
            {area.supervisor.role
              ? `${getRoleLabel(area.supervisor.role)} · ${area.supervisor.jobTitle}`
              : area.supervisor.jobTitle}
          </p>
        </div>
      ) : (
        <span className="text-xs text-status-warning-fg">Belum ditugaskan</span>
      ),
  },
  {
    key: "status",
    header: "Status Hari Ini",
    cell: (area) => {
      const tone = resolveAreaStatusBadgeTone(area.status);
      const sentTime = formatTimeInTimezone(area.submittedAt, area.projectTimezone);
      return (
        <div className="space-y-1">
          <StatusIndicator tone={tone}>{STATUS_LABEL[area.status]}</StatusIndicator>
          {(sentTime || area.reportNumber) && (
            <p className="text-xs text-text-muted">
              {[sentTime, area.reportNumber].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      );
    },
  },
  {
    key: "note",
    header: "Catatan",
    cell: (area) => renderAreaNote(area),
  },
  {
    key: "action",
    header: "Aksi",
    headerClassName: "text-right",
    cellClassName: "text-right",
    cell: (area) =>
      area.reportId ? (
        <div className="flex items-center justify-end">
          <Link
            href={`/office/reports/${area.reportId}`}
            title="Buka detail laporan"
            aria-label={`Buka detail laporan area ${area.areaName}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2",
            )}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : null,
  },
];

export function DashboardAreaTable({
  areas,
  hasFilters = false,
  onResetFilters,
}: DashboardAreaTableProps) {
  if (areas.length === 0) {
    return (
      <div className="border-t border-border">
        <EmptyState
          bare
          title={hasFilters ? "Tidak ada area yang cocok dengan filter" : "Belum ada area aktif"}
          description={
            hasFilters
              ? "Coba ubah status filter atau kata kunci pencarian."
              : "Tambahkan proyek dan area aktif untuk memantau laporan harian."
          }
          action={
            hasFilters && onResetFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
                Reset Filter
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <ServerDataTable
      columns={COLUMNS}
      data={sortAreas(areas)}
      getRowKey={(area) => area.areaId}
      bare
      renderMobileCard={(area) => (
        <DashboardAreaMobileCard area={area} statusLabels={STATUS_LABEL} />
      )}
    />
  );
}
