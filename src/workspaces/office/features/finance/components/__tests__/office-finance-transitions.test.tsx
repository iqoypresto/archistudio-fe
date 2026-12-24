// @vitest-environment jsdom
import type { ComponentProps } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OfficeFinanceContent } from "../OfficeFinanceContent";
import type { OfficeFinanceFilterBar } from "../OfficeFinanceFilterBar";
import type { OfficeFinanceHistorySection } from "../OfficeFinanceHistorySection";
import type { OfficeFinanceSummarySection } from "../OfficeFinanceSummarySection";
const state = vi.hoisted(() => ({
  projects: [{ id: "p", code: "P", name: "Tower", status: "BERJALAN" }], projectError: false,
  summary: vi.fn(), list: vi.fn(), projectRetry: vi.fn(), summaryRetry: vi.fn(), listRetry: vi.fn(),
  csv: vi.fn(), xlsx: vi.fn(), save: vi.fn(), toast: vi.fn(),
}));
vi.mock("../../hooks/office-finance.hooks", () => ({
  useFinanceProjectsQuery: () => ({ projects: state.projects, isLoading: false, isError: state.projectError, refetch: state.projectRetry }),
  useOfficeExpenseSummaryQuery: (params: unknown) => { state.summary(params); return { refetch: state.summaryRetry }; },
  useOfficeExpenseListQuery: (params: unknown) => { state.list(params); return { refetch: state.listRetry }; },
}));
vi.mock("../../../projects/hooks/area.hooks", () => ({ useProjectAreasQuery: () => ({ data: undefined, isLoading: false }) }));
vi.mock("../../api/office-finance.api", () => ({ officeFinanceApi: { exportCsv: state.csv, exportXlsx: state.xlsx } }));
vi.mock("@/shared/lib/download", () => ({ saveBlob: state.save }));
vi.mock("sonner", () => ({ toast: { error: state.toast } }));
vi.mock("../OfficeExpenseProofModal", () => ({ OfficeExpenseProofModal: () => null }));
vi.mock("../OfficeFinanceFilterBar", () => ({ OfficeFinanceFilterBar: (p: ComponentProps<typeof OfficeFinanceFilterBar>) => <div>
  <output>{JSON.stringify(p.filters)}</output>
  <button onClick={() => p.onProjectChange("other")}>Project</button><button onClick={() => p.onPeriodChange("daily")}>Period</button>
  <button onClick={() => p.onAnchorDateChange("2026-02-02")}>Date</button><button onClick={() => p.onShiftPeriod(-1)}>Previous</button>
  <button onClick={p.onResetToToday}>Today</button><button onClick={() => p.onAreaChange("a")}>Area</button>
  <button onClick={() => p.onCategoryChange("MEAL")}>Category</button><button onClick={() => p.onSortByChange("highest")}>Sort</button>
  <button onClick={p.onResetFilters}>Reset</button></div> }));
vi.mock("../OfficeFinanceSummarySection", () => ({ OfficeFinanceSummarySection: (p: ComponentProps<typeof OfficeFinanceSummarySection>) => <button onClick={p.onRetry}>Retry summary</button> }));
vi.mock("../OfficeFinanceHistorySection", () => ({ OfficeFinanceHistorySection: (p: ComponentProps<typeof OfficeFinanceHistorySection>) => <div><button onClick={() => p.onPageChange(3)}>Page 3</button><button onClick={p.onRetry}>Retry list</button></div> }));
describe("Office finance transitions", () => {
  beforeEach(() => {
    state.projects = [{ id: "p", code: "P", name: "Tower", status: "BERJALAN" }]; state.projectError = false;
    state.csv.mockResolvedValue({ blob: new Blob(["csv"]), fileName: "expenses.csv" });
    state.xlsx.mockResolvedValue({ blob: new Blob(["xlsx"]), fileName: "expenses.xlsx" });
  });
  it("resets pagination for secondary filters and clears them when switching projects", () => {
    render(<OfficeFinanceContent />);
    for (const label of ["Area", "Category", "Sort", "Period", "Date", "Previous", "Today"]) {
      fireEvent.click(screen.getByText("Page 3")); fireEvent.click(screen.getByText(label));
      expect(state.list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    }
    expect(state.summary).toHaveBeenLastCalledWith(expect.objectContaining({ areaId: "a", category: "MEAL" }));
    fireEvent.click(screen.getByText("Project"));
    expect(state.list).toHaveBeenLastCalledWith(expect.objectContaining({ projectId: "other", areaId: undefined, page: 1 }));
    fireEvent.click(screen.getByText("Reset"));
    expect(state.list).toHaveBeenLastCalledWith(expect.objectContaining({ areaId: undefined, category: undefined, sortBy: "newest", page: 1 }));
    expect(state.summary).toHaveBeenLastCalledWith(expect.objectContaining({ period: "weekly" }));
  });
  it("shifts the selected day and retries the failing query", () => {
    const view = render(<OfficeFinanceContent />);
    fireEvent.click(screen.getByText("Period")); fireEvent.click(screen.getByText("Date")); fireEvent.click(screen.getByText("Previous"));
    expect(state.summary).toHaveBeenLastCalledWith(expect.objectContaining({ anchorDate: "2026-02-01" }));
    fireEvent.click(screen.getByText("Retry summary")); fireEvent.click(screen.getByText("Retry list"));
    expect(state.summaryRetry).toHaveBeenCalledOnce(); expect(state.listRetry).toHaveBeenCalledOnce();
    state.projectError = true; view.rerender(<OfficeFinanceContent />);
    fireEvent.click(screen.getByText("Retry summary")); fireEvent.click(screen.getByText("Retry list"));
    expect(state.projectRetry).toHaveBeenCalledTimes(2);
  });
  it.each([new Error("Export unavailable"), "unexpected"])("reports export failure and permits retry", async (error) => {
    state.csv.mockRejectedValueOnce(error); render(<OfficeFinanceContent />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor CSV" }));
    await waitFor(() => expect(state.toast).toHaveBeenCalledWith(error instanceof Error ? error.message : "Ekspor laporan keuangan gagal."));
    expect(screen.getByRole("button", { name: "Ekspor CSV" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Ekspor CSV" }));
    await waitFor(() => expect(state.save).toHaveBeenCalledWith(expect.any(Blob), "expenses.csv"));
  });
  it("locks both export actions until a pending export completes", async () => {
    let resolve!: (value: { blob: Blob; fileName: string }) => void;
    state.xlsx.mockReturnValueOnce(new Promise(r => { resolve = r; })); render(<OfficeFinanceContent />);
    fireEvent.click(screen.getByRole("button", { name: "Ekspor XLSX" }));
    expect(screen.getByRole("button", { name: "Mengekspor XLSX..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Ekspor CSV" })); expect(state.csv).not.toHaveBeenCalled();
    await act(async () => resolve({ blob: new Blob(["x"]), fileName: "x.xlsx" }));
    expect(screen.getByRole("button", { name: "Ekspor XLSX" })).toBeEnabled();
  });
  it("disables exports without a selected project", () => {
    state.projects = []; render(<OfficeFinanceContent />);
    for (const name of ["Ekspor CSV", "Ekspor XLSX"]) expect(screen.getByRole("button", { name })).toBeDisabled();
  });
});
