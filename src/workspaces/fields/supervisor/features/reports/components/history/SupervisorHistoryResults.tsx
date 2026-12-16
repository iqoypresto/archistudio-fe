import type { ReactNode } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { SupervisorPagination } from "@/workspaces/fields/supervisor/components/SupervisorPagination";
import { SupervisorAsyncStateView as AsyncStateView } from "@/workspaces/fields/supervisor/components/SupervisorAsyncStateView";
import { SupervisorContentSkeleton } from "@/workspaces/fields/supervisor/components/SupervisorContentSkeleton";
import type { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import type { SupervisorHistoryFilters } from "./supervisor-history.types";
import { SupervisorHistoryReportList } from "./SupervisorHistoryReportList";

type HistoryQuery = ReturnType<typeof useMyReportHistoryQuery>;

interface SupervisorHistoryResultsProps {
  query: HistoryQuery;
  filters: SupervisorHistoryFilters;
  search: string;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}

export function SupervisorHistoryResults({
  query,
  filters,
  search,
  onPageChange,
  onClearFilters,
}: SupervisorHistoryResultsProps) {
  const filtered = Boolean(filters.dateFrom || filters.dateTo || search.trim());
  return <AsyncStateView isPlaceholderData={query.isPlaceholderData} isFetching={query.isFetching} isLoading={query.isPending} isError={query.isError} error={query.error} data={query.data}
    onRetry={() => void query.refetch()} loadingFallback={<SupervisorContentSkeleton variant="history" />}>
    {result => query.isPlaceholderData && result.data.length === 0 ? <SupervisorContentSkeleton variant="history" /> : result.data.length === 0 ? <EmptyHistory
      title={filtered ? "Tidak ada laporan yang cocok" : "Belum ada laporan yang pernah dikirim"}
      description={filtered ? buildNoMatchDescription(filters, search) : "Laporan yang sudah Anda kirim akan muncul di sini."}
      action={filtered ? <Button type="button" onClick={onClearFilters}>Hapus filter</Button> : undefined} />
      : <section aria-busy={query.isFetching || undefined} className="space-y-4">
        <SupervisorHistoryReportList reports={result.data} />
        <SupervisorPagination meta={result.meta} onPageChange={onPageChange} isUpdating={query.isFetching} />
      </section>}
  </AsyncStateView>;
}

function EmptyHistory({ title, description, action }: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-3 px-2 py-8 text-center">
      <span className="flex size-14 items-center justify-center spv-radius-card bg-[var(--project-illustration-paper)] text-[var(--project-action)]">
        <FileText className="size-7" aria-hidden="true" />
      </span>
      <h2 className="max-w-sm break-words spv-text-heading font-bold text-[var(--project-text-heading)]">{title}</h2>
      <p className="max-w-sm break-words spv-text-label text-[var(--project-text-secondary)]">{description}</p>
      {action}
    </div>
  );
}

function buildNoMatchDescription(filters: SupervisorHistoryFilters, search: string): string {
  const criteria: string[] = [];
  if (search.trim()) criteria.push(`pencarian “${search.trim()}”`);
  if (filters.dateFrom || filters.dateTo) criteria.push("rentang tanggal yang dipilih");
  return `Tidak ada laporan yang sesuai dengan ${criteria.join(", ")}. Hapus filter atau ubah pencarian untuk melihat hasil lainnya.`;
}
