// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SupervisorHistoryFilters } from "../supervisor-history.types";
import { formatSupervisorHistoryDateRange } from "../supervisor-history-date.utils";
import { SupervisorHistoryControls } from "../SupervisorHistoryControls";

vi.mock("../SupervisorHistoryFilterSheet", () => ({
  SupervisorHistoryFilterSheet: ({
    open,
    onOpenChange,
    draft,
    onDraftChange,
    onApply,
  }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    draft: SupervisorHistoryFilters;
    onDraftChange: (filters: SupervisorHistoryFilters) => void;
    onApply: (filters: SupervisorHistoryFilters) => void;
  }) => open ? (
    <section role="dialog" aria-label="Filter laporan">
      <output aria-label="Current filter draft">
        {draft.dateFrom ?? "no-start"}|{draft.dateTo ?? "no-end"}|{draft.sortOrder ?? "desc"}
      </output>
      <button type="button" onClick={() => onDraftChange({ dateFrom: "2026-12-01", dateTo: "2026-12-07", sortOrder: "asc" })}>
        Change draft
      </button>
      <button type="button" onClick={() => { onApply(draft); onOpenChange(false); }}>Apply draft
      </button>
      <button type="button" onClick={() => onOpenChange(false)}>Cancel draft</button>
    </section>
  ) : null,
}));

describe("SupervisorHistoryControls", () => {
  it("keeps search controlled and forwards typed text", () => {
    const onSearchChange = vi.fn();
    render(
      <SupervisorHistoryControls
        search="current query"
        filters={{}}
        onSearchChange={onSearchChange}
        onApplyFilters={vi.fn()}
      />,
    );

    const search = screen.getByRole("searchbox", { name: "Cari proyek atau area" });
    expect(search).toHaveValue("current query");
    expect(search).toHaveAttribute("maxLength", "100");
    fireEvent.change(search, { target: { value: "Gedung Utama" } });
    expect(onSearchChange).toHaveBeenCalledWith("Gedung Utama");
  });

  it("opens filters with the applied values copied into the draft", () => {
    render(
      <SupervisorHistoryControls
        search=""
        filters={{ dateFrom: "2026-12-01", sortOrder: "asc" }}
        onSearchChange={vi.fn()}
        onApplyFilters={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter (2)" }));
    expect(screen.getByRole("button", { name: "Filter (2)" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Filter laporan" })).toBeInTheDocument();
    expect(screen.getByLabelText("Current filter draft")).toHaveTextContent("2026-12-01|no-end|asc");
  });

  it("applies a changed draft and closes the filter panel", () => {
    const onApplyFilters = vi.fn();
    render(
      <SupervisorHistoryControls
        search=""
        filters={{ sortOrder: "asc" }}
        onSearchChange={vi.fn()}
        onApplyFilters={onApplyFilters}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Filter (1)" }));
    fireEvent.click(screen.getByRole("button", { name: "Change draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply draft" }));

    expect(onApplyFilters).toHaveBeenCalledWith({ dateFrom: "2026-12-01", dateTo: "2026-12-07", sortOrder: "asc" });
    expect(screen.queryByRole("dialog", { name: "Filter laporan" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filter (1)" })).toHaveAttribute("aria-expanded", "false");
  });

  it("closes a cancelled draft without applying it", () => {
    const onApplyFilters = vi.fn();
    render(<SupervisorHistoryControls search="" filters={{}} onSearchChange={vi.fn()} onApplyFilters={onApplyFilters} />);

    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(screen.getByRole("button", { name: "Change draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel draft" }));

    expect(onApplyFilters).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog", { name: "Filter laporan" })).not.toBeInTheDocument();
  });

  it("removes only the date range when its chip is cleared", () => {
    const onApplyFilters = vi.fn();
    render(
      <SupervisorHistoryControls
        search=""
        filters={{ dateFrom: "2026-12-01", dateTo: "2026-12-07", sortOrder: "asc" }}
        onSearchChange={vi.fn()}
        onApplyFilters={onApplyFilters}
      />,
    );

    expect(screen.getByRole("button", { name: "Kembalikan urutan ke tanggal terbaru" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hapus filter rentang tanggal" })).toHaveTextContent("Tanggal: 01/12/2026 – 07/12/2026");
    fireEvent.click(screen.getByRole("button", { name: "Hapus filter rentang tanggal" }));
    expect(onApplyFilters).toHaveBeenCalledWith({ sortOrder: "asc" });
  });

  it("removes sort order while preserving dates and can clear all active filters", () => {
    const onApplyFilters = vi.fn();
    render(
      <SupervisorHistoryControls
        search=""
        filters={{ dateFrom: "2026-12-01", sortOrder: "asc" }}
        onSearchChange={vi.fn()}
        onApplyFilters={onApplyFilters}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Kembalikan urutan ke tanggal terbaru" }));
    expect(onApplyFilters).toHaveBeenNthCalledWith(1, { dateFrom: "2026-12-01" });
    fireEvent.click(screen.getByRole("button", { name: "Hapus semua" }));
    expect(onApplyFilters).toHaveBeenNthCalledWith(2, {});
  });
});

describe("formatSupervisorHistoryDateRange", () => {
  it("formats bounded, start-only, end-only and empty ranges", () => {
    expect(formatSupervisorHistoryDateRange("2026-12-01", "2026-12-07")).toBe("01/12/2026 – 07/12/2026");
    expect(formatSupervisorHistoryDateRange("2026-12-01")).toBe("Dari 01/12/2026");
    expect(formatSupervisorHistoryDateRange(undefined, "2026-12-07")).toBe("Sampai 07/12/2026");
    expect(formatSupervisorHistoryDateRange()).toBe("Semua tanggal");
  });
});
