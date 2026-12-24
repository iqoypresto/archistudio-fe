// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OfficeFinanceFilterBar, type OfficeFinanceFilterBarProps } from "../OfficeFinanceFilterBar";
import { CATEGORY_OPTIONS, PERIOD_NAV_LABELS, SORT_OPTIONS } from "../../lib/finance-period.helper";
const props = (): OfficeFinanceFilterBarProps => ({
  projects: [{ id: "p", code: "P", name: "Tower", status: "BERJALAN" }], isLoadingProjects: false,
  areas: [{ id: "a", projectId: "p", code: "A", name: "Lobby", createdAt: "2026-01-01", updatedAt: "2026-01-01" }], isLoadingAreas: false,
  filters: { projectId: "p", period: "weekly", anchorDate: "2026-02-02", areaId: "", category: "", sortBy: "newest" },
  periodLabel: "2–8 Februari", hasNonDefaultFilters: false, onProjectChange: vi.fn(), onPeriodChange: vi.fn(), onAnchorDateChange: vi.fn(), onShiftPeriod: vi.fn(), onResetToToday: vi.fn(), onAreaChange: vi.fn(), onCategoryChange: vi.fn(), onSortByChange: vi.fn(), onResetFilters: vi.fn(),
});
async function choose(label: string, name: string) {
  fireEvent.click(screen.getByRole("combobox", { name: label }));
  const item = await screen.findByRole("option", { name });
  fireEvent.pointerDown(item, { pointerType: "mouse" }); fireEvent.click(item);
}
describe("Office expense filter bar", () => {
  it("forwards selections, clears all-area/category sentinels and exposes reset", async () => {
    const p = props(); const view = render(<OfficeFinanceFilterBar {...p} />);
    expect(screen.queryByRole("button", { name: "Reset" })).not.toBeInTheDocument();
    await choose("Filter area", "A · Lobby"); expect(p.onAreaChange).toHaveBeenCalledWith("a");
    await choose("Filter kategori", CATEGORY_OPTIONS[0].label); expect(p.onCategoryChange).toHaveBeenCalledWith(CATEGORY_OPTIONS[0].value);
    await choose("Urutkan pengeluaran", SORT_OPTIONS[1].label); expect(p.onSortByChange).toHaveBeenCalledWith(SORT_OPTIONS[1].value);
    view.rerender(<OfficeFinanceFilterBar {...p} filters={{ ...p.filters, areaId: "a", category: CATEGORY_OPTIONS[0].value }} hasNonDefaultFilters />);
    await choose("Filter area", "Semua Area"); expect(p.onAreaChange).toHaveBeenLastCalledWith("");
    await choose("Filter kategori", "Semua Kategori"); expect(p.onCategoryChange).toHaveBeenLastCalledWith("");
    fireEvent.click(screen.getByRole("button", { name: "Reset" })); expect(p.onResetFilters).toHaveBeenCalledOnce();
  });
  it("navigates date periods and translates a month selection into its first day", () => {
    const p = props(); const view = render(<OfficeFinanceFilterBar {...p} />);
    fireEvent.click(screen.getByRole("button", { name: PERIOD_NAV_LABELS.weekly.prev })); expect(p.onShiftPeriod).toHaveBeenCalledWith(-1);
    fireEvent.click(screen.getByRole("button", { name: PERIOD_NAV_LABELS.weekly.next })); expect(p.onShiftPeriod).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Periode Ini" })); expect(p.onResetToToday).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("radio", { name: "Harian" })); expect(p.onPeriodChange).toHaveBeenCalledWith("daily");
    fireEvent.change(screen.getByLabelText(PERIOD_NAV_LABELS.weekly.input), { target: { value: "2026-02-03" } }); expect(p.onAnchorDateChange).toHaveBeenCalledWith("2026-02-03");
    view.rerender(<OfficeFinanceFilterBar {...p} filters={{ ...p.filters, period: "monthly" }} />);
    const month = screen.getByLabelText(PERIOD_NAV_LABELS.monthly.input);
    expect(month).toHaveValue("2026-02");
    fireEvent.change(month, { target: { value: "2026-03" } }); expect(p.onAnchorDateChange).toHaveBeenLastCalledWith("2026-03-01");
    fireEvent.change(month, { target: { value: "" } }); expect(p.onAnchorDateChange).toHaveBeenCalledTimes(2);
  });
  it("communicates unavailable/loading project data and disables dependent areas", () => {
    const p = props(); const view = render(<OfficeFinanceFilterBar {...p} projects={[]} isLoadingProjects filters={{ ...p.filters, projectId: "" }} />);
    expect(screen.getByRole("combobox", { name: "Pilih proyek" })).toHaveTextContent("Memuat proyek...");
    expect(screen.getByRole("combobox", { name: "Filter area" })).toBeDisabled();
    view.rerender(<OfficeFinanceFilterBar {...p} projects={[]} />);
    expect(screen.getByRole("combobox", { name: "Pilih proyek" })).toHaveTextContent("Tidak ada proyek tersedia");
    expect(screen.getByRole("combobox", { name: "Pilih proyek" })).toBeDisabled();
  });
});
