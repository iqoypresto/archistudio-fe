import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusIndicator } from "@/shared/components/ui/StatusIndicator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { formatTimeInTimezone } from "@/shared/lib/formatters";
import { getRoleLabel } from "@/core/auth/role";
import { resolveAreaStatusBadgeTone } from "@/workspaces/office/features/dashboard/schemas/dashboard.validation";
import type { AreaDailyStatusType, DashboardAreaStatusItem } from "@/workspaces/office/features/dashboard/types/dashboard.types";
import { DashboardAreaMobileList } from "./DashboardAreaMobileList";

interface DashboardAreaTableProps {
  areas: DashboardAreaStatusItem[];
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
  TERLAMBAT: 2,
  BELUM_DITUGASKAN: 3,
  TERKIRIM: 4,
  LIBUR_RUTIN: 5,
  DI_LUAR_JADWAL: 6,
};

function sortAreas(items: DashboardAreaStatusItem[]): DashboardAreaStatusItem[] {
  return [...items].sort((a, b) => {
    const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) return statusDiff;
    return a.areaName.localeCompare(b.areaName);
  });
}

export function DashboardAreaTable({ areas }: DashboardAreaTableProps) {
  if (areas.length === 0) {
    return (
      <div className="border-t border-border px-4 py-10 text-center text-sm text-text-secondary">
        Tidak ada area yang cocok dengan filter yang dipilih.
      </div>
    );
  }

  const sortedAreas = sortAreas(areas);

  return (
    <div className="border-t border-border">
      <DashboardAreaMobileList
        areas={sortedAreas}
        statusLabels={STATUS_LABEL}
      />

      <div className="hidden md:block">
        <Table className="tabular-nums">
        <TableHeader className="bg-surface-input/50">
          <TableRow className="border-border/80 hover:bg-transparent">
            <TableHead className="h-10 px-4 text-[11px] font-medium tracking-wider text-text-muted uppercase">
              Area &amp; Proyek
            </TableHead>
            <TableHead className="h-10 px-4 text-[11px] font-medium tracking-wider text-text-muted uppercase">
              Supervisor Aktif
            </TableHead>
            <TableHead className="h-10 px-4 text-[11px] font-medium tracking-wider text-text-muted uppercase">
              Status Hari Ini
            </TableHead>
            <TableHead className="h-10 px-4 text-[11px] font-medium tracking-wider text-text-muted uppercase">
              Catatan
            </TableHead>
            <TableHead className="h-10 px-4 text-right text-[11px] font-medium tracking-wider text-text-muted uppercase">
              Aksi
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedAreas.map((area) => {
            const tone = resolveAreaStatusBadgeTone(area.status);
            const sentTime = formatTimeInTimezone(area.submittedAt, area.projectTimezone);
            return (
              <TableRow key={area.areaId} className="border-border/60 hover:bg-surface-input/40">
                <TableCell className="px-4 py-3">
                  <p className="text-[13px] font-medium text-text-primary">
                    <span className="text-text-muted">{area.areaCode}</span> {area.areaName}
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {area.projectCode} · {area.projectName}
                  </p>
                </TableCell>
                <TableCell className="px-4 py-3">
                  {area.supervisor ? (
                    <>
                      <p className="text-[13px] font-medium text-text-primary">
                        {area.supervisor.name}
                      </p>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {area.supervisor.role
                          ? `${getRoleLabel(area.supervisor.role)} · ${area.supervisor.jobTitle}`
                          : area.supervisor.jobTitle}
                      </p>
                      {area.supervisor.isActive === false && (
                        <p className="mt-0.5 text-[11px] font-medium text-status-danger-fg">
                          Akun nonaktif · perlu diganti
                        </p>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-status-warning-fg">Belum ditugaskan</span>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <StatusIndicator tone={tone}>{STATUS_LABEL[area.status]}</StatusIndicator>
                  {(sentTime || area.reportNumber) && (
                    <p className="mt-1 text-xs text-text-muted">
                      {[sentTime, area.reportNumber].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <p className="text-[13px] text-text-muted">{area.status === "BELUM_LAPOR" ? "Belum mengirim laporan" : area.isLate ? "Dikirim setelah batas waktu" : "—"}</p>
                </TableCell>
                <TableCell className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {area.reportId && (
                      <Link
                        href={`/office/reports/${area.reportId}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface-input px-2.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-active hover:text-text-primary"
                      >
                        Detail
                        <ArrowRight className="size-3" />
                      </Link>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}
