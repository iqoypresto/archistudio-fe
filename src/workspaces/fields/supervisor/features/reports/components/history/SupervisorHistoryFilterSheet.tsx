"use client";

import { Button } from "@/shared/components/ui/button";
import { SupervisorDatePicker } from "@/workspaces/fields/supervisor/components/SupervisorDatePicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import type { SupervisorHistoryFilters } from "./supervisor-history.types";

interface SupervisorHistoryFilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draft: SupervisorHistoryFilters;
  onDraftChange: (filters: SupervisorHistoryFilters) => void;
  onApply: (filters: SupervisorHistoryFilters) => void;
}

export function SupervisorHistoryFilterSheet({
  open,
  onOpenChange,
  draft,
  onDraftChange,
  onApply,
}: SupervisorHistoryFilterSheetProps) {
  function changeSortOrder(value: string | null) {
    onDraftChange({
      ...draft,
      sortOrder: value === "asc" ? "asc" : undefined,
    });
  }

  function changeDateFrom(value: string) {
    onDraftChange({
      ...draft,
      dateFrom: value || undefined,
      ...(value && draft.dateTo && value > draft.dateTo ? { dateTo: undefined } : {}),
    });
  }

  function changeDateTo(value: string) {
    onDraftChange({
      ...draft,
      dateTo: value || undefined,
      ...(value && draft.dateFrom && value < draft.dateFrom ? { dateFrom: undefined } : {}),
    });
  }

  function applyDraft() {
    onApply(draft);
    onOpenChange(false);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        closeButtonLabel="Tutup filter"
        overlayClassName="bg-[var(--spv-overlay-bg)] backdrop-blur-none supports-backdrop-filter:backdrop-blur-none"
        className="supervisor-ui spv-panel-top max-h-[88svh] gap-3 overflow-y-auto border border-[var(--spv-project-border)] bg-[var(--spv-popover)] px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-2 text-[var(--spv-project-text-heading)] shadow-[var(--spv-sheet-shadow)]"
      >
        <div aria-hidden="true" className="mx-auto h-1.5 w-12 shrink-0 spv-radius-pill bg-[var(--spv-project-border)]" />
        <SheetHeader className="px-1 pb-1 pt-5">
          <SheetTitle className="spv-text-title font-bold text-[var(--spv-project-text-heading)]">Filter laporan</SheetTitle>
          <SheetDescription className="spv-text-label text-[var(--spv-project-text-secondary)]">
            Atur urutan tanggal atau pilih rentang laporan.
          </SheetDescription>
        </SheetHeader>

        <div className="grid min-w-0 gap-4 px-1">
          <label className="grid min-w-0 gap-2 spv-text-label font-semibold">
            Urutkan tanggal
            <Select value={draft.sortOrder ?? "desc"} onValueChange={changeSortOrder}>
              <SelectTrigger aria-label="Urutan tanggal laporan" className="spv-touch min-w-0 border-[var(--spv-project-border)] bg-white spv-text-body text-[var(--spv-project-text-heading)]">
                <SelectValue>{draft.sortOrder === "asc" ? "Terlama" : "Terbaru"}</SelectValue>
              </SelectTrigger>
              <SelectContent className="supervisor-ui">
                <SelectItem value="desc">Terbaru</SelectItem>
                <SelectItem value="asc">Terlama</SelectItem>
              </SelectContent>
            </Select>
          </label>

          <fieldset className="grid min-w-0 gap-2">
            <legend className="mb-1 spv-text-label font-semibold text-[var(--spv-project-text-heading)]">Rentang tanggal</legend>
            <div className="grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2">
              <label className="grid min-w-0 gap-2 spv-text-label text-[var(--spv-project-text-secondary)]">
                Dari
                <SupervisorDatePicker value={draft.dateFrom ?? ""} max={draft.dateTo} onChange={changeDateFrom} label="Tanggal mulai" clearable />
              </label>
              <label className="grid min-w-0 gap-2 spv-text-label text-[var(--spv-project-text-secondary)]">
                Sampai
                <SupervisorDatePicker value={draft.dateTo ?? ""} min={draft.dateFrom} onChange={changeDateTo} label="Tanggal akhir" clearable />
              </label>
            </div>
          </fieldset>
        </div>

        <SheetFooter className="mt-2 grid grid-cols-2 gap-2 spv-radius-control border border-[var(--spv-project-border)] bg-[var(--spv-muted)] p-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="spv-touch min-w-0 w-full whitespace-nowrap border-[var(--spv-project-border)] bg-white px-2 spv-text-label text-[var(--spv-project-action)] hover:bg-[var(--spv-primary-soft)]">
            Batal
          </Button>
          <Button type="button" onClick={applyDraft} className="spv-touch min-w-0 w-full whitespace-nowrap bg-[var(--spv-project-nav-active-end)] px-2 spv-text-label text-white hover:bg-[var(--spv-project-action-hover)]">
            Terapkan
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
