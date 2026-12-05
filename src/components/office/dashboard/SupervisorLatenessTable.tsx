import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import type { StatusTone } from "@/components/ui/StatusBadge";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { getRoleLabel } from "@/lib/utils/role";
import type { SupervisorLatenessItem } from "@/types/api/dashboard.types";

interface SupervisorLatenessTableProps {
  items: SupervisorLatenessItem[];
  hasFilters?: boolean;
  onResetFilters?: () => void;
}

function resolveTier(percentage: number): { tone: StatusTone; label: string } {
  if (percentage >= 80) return { tone: "success", label: "Disiplin" };
  if (percentage >= 60) return { tone: "warning", label: "Cukup" };
  return { tone: "danger", label: "Perlu Perhatian" };
}

const COLUMNS: DataColumn<SupervisorLatenessItem>[] = [
  {
    key: "supervisor",
    header: "Supervisor",
    cell: (spv) => (
      <div className="space-y-0.5">
        <p className="text-[13px] font-medium text-text-primary">{spv.supervisorName}</p>
        <p className="text-xs text-text-muted">
          @{spv.supervisorUsername}
          {spv.supervisorRole ? ` · ${getRoleLabel(spv.supervisorRole)}` : ""}
        </p>
      </div>
    ),
  },
  {
    key: "total",
    header: "Total",
    headerClassName: "text-right",
    cellClassName: "text-right font-medium text-text-primary",
    cell: (spv) => spv.totalReports,
  },
  {
    key: "onTime",
    header: "Tepat Waktu",
    headerClassName: "text-right",
    cellClassName: "text-right font-medium text-status-success-fg",
    cell: (spv) => spv.onTimeCount,
  },
  {
    key: "late",
    header: "Terlambat (>17:00)",
    headerClassName: "text-right",
    cellClassName: "text-right font-medium text-status-warning-fg",
    cell: (spv) => spv.lateCount,
  },
  {
    key: "rate",
    header: "Tingkat Ketepatan",
    headerClassName: "w-64 text-right",
    cellClassName: "text-right",
    cell: (spv) => {
      const { tone, label } = resolveTier(spv.onTimePercentage);
      return (
        <div className="ml-auto flex max-w-56 flex-col items-end gap-1.5">
          <div className="flex w-full items-center justify-between gap-3">
            <StatusIndicator tone={tone} className="text-xs">{label}</StatusIndicator>
            <span className="text-xs font-semibold text-text-primary">{spv.onTimePercentage}%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full ${tone === "danger" ? "bg-status-danger-fg/80" : "bg-text-primary/55"}`}
              style={{ width: `${Math.min(Math.max(spv.onTimePercentage, 0), 100)}%` }}
            />
          </div>
        </div>
      );
    },
  },
];

function SupervisorMobileCard({ spv }: { spv: SupervisorLatenessItem }) {
  const { tone, label } = resolveTier(spv.onTimePercentage);
  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-text-primary">{spv.supervisorName}</p>
          <p className="mt-0.5 text-xs text-text-muted">
            @{spv.supervisorUsername}
            {spv.supervisorRole ? ` · ${getRoleLabel(spv.supervisorRole)}` : ""}
          </p>
        </div>
        <StatusIndicator tone={tone} className="shrink-0 text-xs">{label}</StatusIndicator>
      </div>
      <div className="grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-surface-elevated/50 p-2.5 text-center text-xs">
        <div>
          <p className="text-xs text-text-muted">Total</p>
          <p className="mt-0.5 font-semibold text-text-primary">{spv.totalReports}</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Tepat</p>
          <p className="mt-0.5 font-semibold text-status-success-fg">{spv.onTimeCount}</p>
        </div>
        <div>
          <p className="text-xs text-text-muted">Terlambat</p>
          <p className="mt-0.5 font-semibold text-status-warning-fg">{spv.lateCount}</p>
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-text-muted">Tingkat Ketepatan</span>
          <span className="font-semibold text-text-primary">{spv.onTimePercentage}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full ${tone === "danger" ? "bg-status-danger-fg/80" : "bg-text-primary/55"}`}
            style={{ width: `${Math.min(Math.max(spv.onTimePercentage, 0), 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function SupervisorLatenessTable({
  items,
  hasFilters = false,
  onResetFilters,
}: SupervisorLatenessTableProps) {
  if (items.length === 0) {
    return (
      <div className="border-t border-border">
        <EmptyState
          bare
          title={hasFilters ? "Tidak ada pengawas yang cocok dengan filter" : "Belum ada data kedisiplinan supervisor"}
          description={
            hasFilters
              ? "Coba ubah kata kunci pencarian, periode tanggal, atau tingkat disiplin."
              : "Data ketepatan waktu akan tampil setelah pengawas mengirim laporan harian."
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

  const sorted = [...items].sort((a, b) => a.onTimePercentage - b.onTimePercentage);
  const totalSubmitted = items.reduce((acc, item) => acc + item.totalReports, 0);
  const avgRate = Math.round(items.reduce((acc, item) => acc + item.onTimePercentage, 0) / items.length);
  const needsAttentionCount = items.filter((item) => item.onTimePercentage < 60).length;

  return (
    <div className="border-t border-border tabular-nums">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-surface-elevated/40 px-4 py-2.5 text-xs text-text-secondary sm:px-5">
        <span>
          Rata-rata Ketepatan Tim: <strong className="font-semibold text-text-primary">{avgRate}%</strong>
        </span>
        <span>
          Total Terkirim: <strong className="font-semibold text-text-primary">{totalSubmitted} laporan</strong>
        </span>
        <span>
          Perlu Evaluasi (&lt;60%):{" "}
          <strong className={`font-semibold ${needsAttentionCount > 0 ? "text-status-danger-fg" : "text-text-primary"}`}>
            {needsAttentionCount} supervisor
          </strong>
        </span>
      </div>

      <ServerDataTable
        columns={COLUMNS}
        data={sorted}
        getRowKey={(spv) => spv.supervisorId}
        bare
        renderMobileCard={(spv) => <SupervisorMobileCard spv={spv} />}
      />
    </div>
  );
}
