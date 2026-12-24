// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PeriodDailyPreviewPanel, PeriodMonthlyPreviewPanel } from "../PeriodReportPreviewPanel";

const state = vi.hoisted(() => ({
  monthly: { isLoading: false, isError: false, error: undefined as unknown, data: undefined as unknown, refetch: vi.fn() },
  daily: { isLoading: false, isError: false, error: undefined as unknown, data: undefined as unknown, refetch: vi.fn(), isPlaceholderData: false },
  query: vi.fn(), reports: vi.fn(),
}));
vi.mock("@tanstack/react-query", () => ({ useQuery: (options: unknown) => { state.query(options); return state.monthly; } }));
vi.mock("../../hooks/report.hooks", () => ({ useOfficeReportsQuery: (...args: unknown[]) => { state.reports(...args); return state.daily; } }));
vi.mock("../OfficeReportTable", () => ({ OfficeReportTable: ({ onPageChange, onPageSizeChange, isUpdating }: {
  onPageChange: (page: number) => void; onPageSizeChange: (size: number) => void; isUpdating: boolean;
}) => <div aria-label="Report table" aria-busy={isUpdating}><button onClick={() => onPageChange(3)}>Page 3</button><button onClick={() => onPageSizeChange(25)}>Size 25</button></div> }));

describe("Office period previews", () => {
  beforeEach(() => {
    Object.assign(state.monthly, { isLoading: false, isError: false, error: undefined, data: undefined });
    Object.assign(state.daily, { isLoading: false, isError: false, error: undefined, data: undefined, isPlaceholderData: false });
  });

  it("disables an invalid monthly scope and shows its empty explanation", () => {
    render(<PeriodMonthlyPreviewPanel projectId="" month="bad" />);
    expect(state.query).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }));
    expect(screen.getByText("0 area terdaftar")).toBeVisible();
    expect(screen.getByText("Belum ada area terdaftar pada proyek ini")).toBeVisible();
  });

  it("shows monthly loading, retryable errors, empty data, and area compliance", () => {
    state.monthly.isLoading = true;
    const { rerender } = render(<PeriodMonthlyPreviewPanel projectId="p" month="2026-02" />);
    expect(screen.getByLabelText("Memuat data")).toBeVisible();
    Object.assign(state.monthly, { isLoading: false, isError: true, error: new Error("Summary unavailable") });
    rerender(<PeriodMonthlyPreviewPanel projectId="p" month="2026-02" />);
    expect(screen.getByText("Summary unavailable")).toBeVisible();
    fireEvent.click(screen.getByRole("button"));
    expect(state.monthly.refetch).toHaveBeenCalledOnce();
    Object.assign(state.monthly, { isError: false, data: { areas: [] } });
    rerender(<PeriodMonthlyPreviewPanel projectId="p" month="2026-02" />);
    expect(screen.getByText("Belum ada area terdaftar pada proyek ini")).toBeVisible();
    state.monthly.data = { areas: [
      { areaCode: "A", areaName: "Tower", requiredDays: 20, onTime: 15, late: 3, missing: 2 },
      { areaCode: "B", areaName: "Lobby", requiredDays: 20, onTime: 20, late: 0, missing: 0 },
    ] };
    rerender(<PeriodMonthlyPreviewPanel projectId="p" month="2026-02" />);
    expect(screen.getByText("2 area terdaftar")).toBeVisible();
    expect(screen.getAllByText(/Tower/)).toHaveLength(2);
    expect(screen.getAllByText(/Lobby/)).toHaveLength(2);
    expect(state.query).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: true }));
  });

  it("resets the daily page for a changed range while preserving page size", () => {
    state.daily.data = { data: [{ id: "report" }], meta: { totalItems: 50 } };
    const props = { projectId: "p", fromDate: "2026-01-01", toDate: "2026-01-31", validRange: true };
    const { rerender } = render(<PeriodDailyPreviewPanel {...props} />);
    expect(screen.getByText("50 laporan terkirim")).toBeVisible();
    fireEvent.click(screen.getByText("Page 3"));
    expect(state.reports).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3, pageSize: 10 }), true, { keepPreviousData: true });
    fireEvent.click(screen.getByText("Size 25"));
    expect(state.reports).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 25 }), true, { keepPreviousData: true });
    fireEvent.click(screen.getByText("Page 3"));
    state.daily.isPlaceholderData = true;
    rerender(<PeriodDailyPreviewPanel {...props} toDate="2026-02-01" />);
    expect(state.reports).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 25 }), true, { keepPreviousData: true });
    expect(screen.getByLabelText("Report table")).toHaveAttribute("aria-busy", "true");
  });

  it("shows daily empty, loading, and retryable failure states", () => {
    const props = { projectId: "p", fromDate: "", toDate: "", validRange: false };
    const { rerender } = render(<PeriodDailyPreviewPanel {...props} />);
    expect(state.reports).toHaveBeenLastCalledWith(expect.anything(), false, expect.anything());
    expect(screen.getByText("0 laporan terkirim")).toBeVisible();
    state.daily.data = { data: [], meta: { totalItems: 0 } };
    rerender(<PeriodDailyPreviewPanel {...props} />);
    expect(screen.getByText("Belum ada laporan terkirim pada rentang ini")).toBeVisible();
    state.daily.isLoading = true;
    rerender(<PeriodDailyPreviewPanel {...props} />);
    expect(screen.getByLabelText("Memuat data")).toBeVisible();
    Object.assign(state.daily, { isLoading: false, isError: true, error: new Error("Daily unavailable") });
    rerender(<PeriodDailyPreviewPanel {...props} />);
    fireEvent.click(screen.getByRole("button"));
    expect(state.daily.refetch).toHaveBeenCalledOnce();
  });
});
