// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import type { SupervisorHistoryFilters } from "../supervisor-history.types";
import { SupervisorHistoryFilterSheet } from "../SupervisorHistoryFilterSheet";

vi.mock("@/shared/components/ui/sheet", () => ({
  Sheet: ({ open, children }: { open: boolean; children: ReactNode }) => open ? <div role="dialog">{children}</div> : null,
  SheetContent: ({ children }: { children: ReactNode }) => <section>{children}</section>,
  SheetHeader: ({ children }: { children: ReactNode }) => <header>{children}</header>,
  SheetTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
  SheetDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  SheetFooter: ({ children }: { children: ReactNode }) => <footer>{children}</footer>,
}));
vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ value, onValueChange }: { value: string; onValueChange: (value: string | null) => void }) => (
    <select aria-label="Urutan tanggal laporan" value={value} onChange={(event) => onValueChange(event.target.value)}>
      <option value="desc">Terbaru</option><option value="asc">Terlama</option>
    </select>
  ),
  SelectContent: () => null,
  SelectItem: () => null,
  SelectTrigger: () => null,
  SelectValue: () => null,
}));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorDatePicker", () => ({
  SupervisorDatePicker: ({ value, onChange, label, clearable }: { value: string; onChange: (value: string) => void; label: string; clearable?: boolean }) => (
    <span><input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} />{clearable && <button type="button" onClick={() => onChange("")}>Bersihkan {label}</button>}</span>
  ),
}));

const initial: SupervisorHistoryFilters = { dateFrom: "2026-01-10", dateTo: "2026-01-20", sortOrder: "desc" };
function renderSheet(overrides: Partial<{ open: boolean; draft: SupervisorHistoryFilters }> = {}) {
  const onOpenChange = vi.fn();
  const onDraftChange = vi.fn();
  const onApply = vi.fn();
  render(<SupervisorHistoryFilterSheet open={overrides.open ?? true} onOpenChange={onOpenChange} draft={overrides.draft ?? initial} onDraftChange={onDraftChange} onApply={onApply} />);
  return { onOpenChange, onDraftChange, onApply };
}

describe("SupervisorHistoryFilterSheet", () => {
  it("shows sort and date controls and updates sort order", () => {
    const { onDraftChange } = renderSheet();

    expect(screen.getByRole("heading", { name: "Filter laporan" })).toBeInTheDocument();
    expect(screen.getByLabelText("Tanggal mulai")).toHaveValue(initial.dateFrom);
    expect(screen.getByLabelText("Tanggal akhir")).toHaveValue(initial.dateTo);
    fireEvent.change(screen.getByLabelText("Urutan tanggal laporan"), { target: { value: "asc" } });
    expect(onDraftChange).toHaveBeenCalledWith({ ...initial, sortOrder: "asc" });
  });

  it("uses the default descending sort value as an unset override", () => {
    const { onDraftChange } = renderSheet({ draft: { dateFrom: undefined, dateTo: undefined, sortOrder: "asc" } });

    fireEvent.change(screen.getByLabelText("Urutan tanggal laporan"), { target: { value: "desc" } });

    expect(onDraftChange).toHaveBeenCalledWith({ dateFrom: undefined, dateTo: undefined, sortOrder: undefined });
  });

  it("clears the old end date when the start is moved past it", () => {
    const { onDraftChange } = renderSheet();

    fireEvent.change(screen.getByLabelText("Tanggal mulai"), { target: { value: "2026-01-25" } });

    expect(onDraftChange).toHaveBeenCalledWith({ ...initial, dateFrom: "2026-01-25", dateTo: undefined });
  });

  it("clears the old start date when the end is moved before it", () => {
    const { onDraftChange } = renderSheet();

    fireEvent.change(screen.getByLabelText("Tanggal akhir"), { target: { value: "2026-01-05" } });

    expect(onDraftChange).toHaveBeenCalledWith({ ...initial, dateFrom: undefined, dateTo: "2026-01-05" });
  });

  it("clears a date without dropping the opposite bound", () => {
    const { onDraftChange } = renderSheet();

    fireEvent.click(screen.getByRole("button", { name: "Bersihkan Tanggal mulai" }));

    expect(onDraftChange).toHaveBeenCalledWith({ dateFrom: undefined, dateTo: initial.dateTo, sortOrder: "desc" });
  });

  it("keeps valid date bounds and independently clears the end bound", () => {
    const { onDraftChange } = renderSheet();
    fireEvent.change(screen.getByLabelText("Tanggal mulai"), { target: { value: "2026-01-12" } });
    expect(onDraftChange).toHaveBeenCalledWith({ ...initial, dateFrom: "2026-01-12" });

    fireEvent.click(screen.getByRole("button", { name: "Bersihkan Tanggal akhir" }));
    expect(onDraftChange).toHaveBeenLastCalledWith({ dateFrom: initial.dateFrom, dateTo: undefined, sortOrder: "desc" });
  });

  it("applies the draft and closes the sheet, or closes without applying", () => {
    const { onOpenChange, onApply } = renderSheet();
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onApply).toHaveBeenCalledWith(initial);
    expect(onOpenChange).toHaveBeenCalledWith(false);

    const cancelled = renderSheet();
    fireEvent.click(screen.getAllByRole("button", { name: "Batal" })[1]);
    expect(cancelled.onOpenChange).toHaveBeenCalledWith(false);
    expect(cancelled.onApply).not.toHaveBeenCalled();
  });

  it("does not render content while closed", () => {
    renderSheet({ open: false });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
