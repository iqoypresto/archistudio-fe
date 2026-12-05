"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ServerDataTable, type DataColumn } from "@/components/ui/ServerDataTable";
import { StatusIndicator } from "@/components/ui/StatusIndicator";
import { cn } from "@/lib/utils";
import { formatIdDate, formatTimeInTimezone } from "@/lib/utils/office-format";
import type { PaginationMeta } from "@/types/api";
import type { SiteManagerReportListItem } from "@/types/api/site-manager-report.types";

function formatSubmittedAt(iso: string): string {
  const time = formatTimeInTimezone(iso);
  return time ? `${formatIdDate(iso)}, ${time}` : formatIdDate(iso);
}

function getSummaryText(item: SiteManagerReportListItem): string {
  const firstText = item.bodyBlocks.find((block) => block.text.trim().length > 0)?.text.trim();
  return firstText || "Tanpa ringkasan teks";
}

function buildColumns(): DataColumn<SiteManagerReportListItem>[] {
  return [
    {
      key: "timeType",
      header: "Waktu & Tipe",
      cell: (row) => {
        const isUrgent = row.type === "URGENT";
        return (
          <div className="space-y-1">
            <StatusIndicator tone={isUrgent ? "warning" : "info"}>
              {isUrgent ? "Mendesak" : "Rutin"}
            </StatusIndicator>
            <p className="text-xs text-text-muted">{formatSubmittedAt(row.submittedAt)}</p>
          </div>
        );
      },
    },
    {
      key: "projectArea",
      header: "Proyek & Area",
      cellClassName: "whitespace-normal max-w-[230px]",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-[13px] font-medium text-text-primary">{row.area.project.name}</p>
          <p className="text-xs text-text-secondary">
            {row.area.project.code} · {row.area.code} {row.area.name}
          </p>
        </div>
      ),
    },
    {
      key: "author",
      header: "Site Manager",
      cell: (row) => (
        <span className="text-[13px] font-medium text-text-primary">
          {row.author?.name ?? "-"}
        </span>
      ),
    },
    {
      key: "summary",
      header: "Ringkasan & Foto",
      cellClassName: "whitespace-normal max-w-[300px]",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="line-clamp-2 text-[13px] text-text-secondary">{getSummaryText(row)}</p>
          <p className="text-xs text-text-muted">{row.photos?.length ?? 0} foto lampiran</p>
        </div>
      ),
    },
    {
      key: "action",
      header: "Aksi",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end">
          <Link
            href={`/office/site-manager-reports/${row.id}`}
            title="Buka detail laporan"
            aria-label={`Buka detail laporan ${row.area.project.name} ${row.area.name}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "h-8 w-8 p-0 text-text-secondary hover:text-text-primary focus-visible:ring-2",
            )}
          >
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ),
    },
  ];
}

function OfficeSiteManagerReportMobileCard({ row }: { row: SiteManagerReportListItem }) {
  const isUrgent = row.type === "URGENT";
  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-text-primary">
            {row.area.project.name}
          </p>
          <p className="mt-0.5 text-xs text-text-muted">{formatSubmittedAt(row.submittedAt)}</p>
        </div>
        <StatusIndicator tone={isUrgent ? "warning" : "info"} className="shrink-0 text-xs">
          {isUrgent ? "Mendesak" : "Rutin"}
        </StatusIndicator>
      </div>

      <div className="space-y-1 text-xs">
        <p className="text-text-secondary">
          {row.area.project.code} · {row.area.code} {row.area.name}
        </p>
        <p className="text-text-muted">
          Pengirim: <span className="font-medium text-text-primary">{row.author?.name ?? "-"}</span> ·{" "}
          {row.photos?.length ?? 0} foto
        </p>
        <p className="line-clamp-2 text-text-secondary">{getSummaryText(row)}</p>
      </div>

      <Link
        href={`/office/site-manager-reports/${row.id}`}
        className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-input px-3 text-xs font-medium text-text-primary transition-colors hover:bg-surface-active"
      >
        Lihat Detail Laporan
        <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

export function OfficeSiteManagerReportTable({
  data,
  meta,
  onPageChange,
  onPageSizeChange,
  isUpdating = false,
}: {
  data: SiteManagerReportListItem[];
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  isUpdating?: boolean;
}) {
  return (
    <ServerDataTable
      columns={buildColumns()}
      data={data}
      getRowKey={(row) => row.id}
      renderMobileCard={(row) => <OfficeSiteManagerReportMobileCard row={row} />}
      meta={meta}
      bare
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      isUpdating={isUpdating}
    />
  );
}
