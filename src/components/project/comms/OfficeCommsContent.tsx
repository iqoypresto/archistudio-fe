"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AsyncStateView } from "@/components/ui/AsyncStateView";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageInfoDialog } from "@/components/ui/PageInfoDialog";
import {
  useCreateCommsMutation,
  useOfficeProjectCommsQuery,
  useUpdateCommsMutation,
} from "@/hooks/comms.hooks";
import { useProjectDetailQuery } from "@/hooks/project.hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value.hooks";
import { resolveCommsPermissions } from "@/lib/validation/comms.validation";
import { useAuthStore } from "@/stores/auth.store";
import type { CommsDirection, CommsEntryItem } from "@/types/api/comms.types";
import { CommsFiltersBar, type CommsAttachmentFilter } from "./CommsFiltersBar";
import { CommsFormModal } from "./CommsFormModal";
import { OfficeCommsTable } from "./OfficeCommsTable";

export function OfficeCommsContent({
  projectId,
  fixedDirection,
}: {
  projectId: string;
  fixedDirection?: CommsDirection;
}) {
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [direction, setDirection] = useState<CommsDirection | "">("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [hasAttachment, setHasAttachment] = useState<CommsAttachmentFilter>("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [entryToEdit, setEntryToEdit] = useState<CommsEntryItem | null>(null);

  const project = useProjectDetailQuery(projectId, "office").data;
  const { canView, canMutate, isProjectReadOnly } = resolveCommsPermissions(role, project);
  const effectiveDirection = fixedDirection ?? direction;

  const commsQuery = useOfficeProjectCommsQuery(
    projectId,
    {
      page,
      pageSize,
      sortOrder,
      ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
      ...(dateFrom && { dateFrom }),
      ...(dateTo && { dateTo }),
      ...(effectiveDirection && { direction: effectiveDirection }),
      ...(hasAttachment !== "ALL" && { hasAttachment }),
    },
    { enabled: canView, keepPreviousData: true },
  );

  const createMutation = useCreateCommsMutation(projectId, () => setIsModalOpen(false), "office");
  const updateMutation = useUpdateCommsMutation(projectId, () => {
    setIsModalOpen(false);
    setEntryToEdit(null);
  }, "office");

  if (!canView) {
    return (
      <div className="rounded-xl border border-border bg-surface p-6 text-sm text-text-secondary">
        Anda tidak memiliki akses ke modul komunikasi proyek ini.
      </div>
    );
  }

  const pageTitle = fixedDirection === "INBOUND" ? "Comms In" : fixedDirection === "OUTBOUND" ? "Comms Out" : "Comms Project";
  const pageDescription = isProjectReadOnly
    ? "Proyek berada di Archive sehingga catatan komunikasi bersifat baca saja."
    : fixedDirection === "INBOUND"
      ? "Catatan komunikasi masuk proyek beserta lampiran file pendukung."
      : fixedDirection === "OUTBOUND"
        ? "Catatan komunikasi keluar proyek beserta lampiran file pendukung."
        : "Catatan komunikasi masuk dan keluar proyek beserta lampiran pendukung.";

  const hasFilters = Boolean(
    search.trim() || dateFrom || dateTo || (!fixedDirection && direction) || hasAttachment !== "ALL" || sortOrder === "asc",
  );
  const handleReset = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setDirection("");
    setHasAttachment("ALL");
    setSortOrder("desc");
    setPage(1);
  };
  const openCreateModal = () => {
    setEntryToEdit(null);
    setIsModalOpen(true);
  };
  const canEditRow = (entry: CommsEntryItem) =>
    Boolean(canMutate && user && (user.role === "OWNER" || entry.createdBy.id === user.id));

  return (
    <div className="space-y-5">
      <PageHeader
        kicker={project ? `${project.code} · ${project.name}` : undefined}
        title={pageTitle}
        titleSuffix={<PageInfoDialog title={`Tentang ${pageTitle}`} description={pageDescription} />}
        action={
          canMutate ? (
            <Button type="button" onClick={openCreateModal} className="gap-1.5 text-xs">
              <Plus className="size-3.5" /> Tambah Catatan
            </Button>
          ) : undefined
        }
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface tabular-nums">
        <div className="p-4 sm:px-5">
          <CommsFiltersBar
            search={search}
            dateFrom={dateFrom}
            dateTo={dateTo}
            direction={effectiveDirection}
            hideDirectionFilter={Boolean(fixedDirection)}
            sortOrder={sortOrder}
            hasAttachment={hasAttachment}
            onSearchChange={(val) => { setSearch(val); setPage(1); }}
            onDateFromChange={(val) => { setDateFrom(val); setPage(1); }}
            onDateToChange={(val) => { setDateTo(val); setPage(1); }}
            onDirectionChange={(val) => { setDirection(val); setPage(1); }}
            onSortOrderChange={(val) => { setSortOrder(val); setPage(1); }}
            onHasAttachmentChange={(val) => { setHasAttachment(val); setPage(1); }}
            onReset={handleReset}
          />
        </div>

        <AsyncStateView
          bare
          isLoading={commsQuery.isLoading}
          isError={commsQuery.isError}
          error={commsQuery.error}
          data={commsQuery.data}
          isEmpty={(res) => res.data.length === 0}
          onRetry={() => commsQuery.refetch()}
          emptyTitle={hasFilters ? `Tidak ada catatan ${pageTitle} sesuai filter` : `Belum ada catatan ${pageTitle}`}
          emptyDescription={
            hasFilters
              ? "Ubah kata kunci pencarian, periode tanggal, atau filter lampiran."
              : "Catat komunikasi proyek agar riwayat tersimpan rapi."
          }
          emptyAction={
            hasFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                Reset Filter
              </Button>
            ) : canMutate ? (
              <Button type="button" onClick={openCreateModal} className="gap-1.5 text-xs">
                <Plus className="size-3.5" /> Tambah Catatan
              </Button>
            ) : undefined
          }
        >
          {(res) => (
            <OfficeCommsTable
              entries={res.data}
              meta={res.meta}
              showDirection={!fixedDirection}
              canEditEntry={canEditRow}
              onEdit={(target) => { setEntryToEdit(target); setIsModalOpen(true); }}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => { setPageSize(nextSize); setPage(1); }}
              isUpdating={commsQuery.isPlaceholderData}
            />
          )}
        </AsyncStateView>
      </section>

      {canMutate && isModalOpen && (
        <CommsFormModal
          key={`${projectId}-${fixedDirection ?? "all"}-${entryToEdit?.id ?? "new"}`}
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEntryToEdit(null); }}
          projectId={projectId}
          surface="office"
          fixedDirection={fixedDirection}
          entryToEdit={entryToEdit}
          onSubmitCreate={(payload) => createMutation.mutate(payload)}
          onSubmitUpdate={(commsId, payload) => updateMutation.mutate({ commsId, payload })}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
