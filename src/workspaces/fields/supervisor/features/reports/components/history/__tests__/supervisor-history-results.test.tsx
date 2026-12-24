// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SupervisorReportCard } from "../SupervisorReportCard";
import { SupervisorHistoryReportList } from "../SupervisorHistoryReportList";
import { SupervisorHistoryResults } from "../SupervisorHistoryResults";
import type { DailyReportListItem } from "../../../types/report.types";
import type { useMyReportHistoryQuery } from "../../../hooks/use-supervisor-reports";
const report: DailyReportListItem = { id: "r", reportNumber: "R-1", reportDate: "2000-01-01", reportType: "WORK", status: "SUBMITTED", isLate: false, lateLabel: null, archivedAt: null, submittedAt: "2000-01-01T03:00:00Z", signedByName: null, signedByTitle: null, photoCount: 2, area: { id: "a", code: "A", name: "Lobby" }, project: { id: "p", code: "P", name: "Tower", timezone: "Asia/Jakarta" }, supervisor: { id: "u", name: "Budi", jobTitle: "Pengawas" } };
const meta = { page: 1, pageSize: 10, totalItems: 20, totalPages: 2, hasPreviousPage: false, hasNextPage: true };
function query(overrides: Record<string, unknown> = {}) {
  return { isPending: false, isError: false, isFetching: false, isPlaceholderData: false, error: null, refetch: vi.fn(), data: { data: [], meta }, ...overrides } as unknown as ReturnType<typeof useMyReportHistoryQuery>;
}
describe("Supervisor report history display", () => {
  it("shows default report status and document detail links", () => {
    const view = render(<SupervisorReportCard report={report} />);
    expect(screen.getByText("Tepat Waktu")).toBeVisible();
    expect(screen.getByRole("link", { name: "Lihat Detail Laporan" })).toHaveAttribute("href", "/fields/supervisor/reports/r");
    view.rerender(<SupervisorReportCard report={{ ...report, isLate: true, reportType: "NO_WORK" }} />);
    expect(screen.getByText("Diunggah terlambat")).toBeVisible(); expect(screen.getByText(/Tanpa Pekerjaan/)).toBeVisible();
    view.rerender(<SupervisorReportCard report={{ ...report, isLate: true, lateLabel: "Terlambat sehari" }} />);
    expect(screen.getByText("Terlambat sehari")).toBeVisible();
  });
  it("groups history cards and preserves accessible report links", () => {
    render(<SupervisorHistoryReportList reports={[report]} />);
    expect(screen.getByRole("link", { name: "Lihat detail laporan R-1" })).toHaveAttribute("href", "/fields/supervisor/reports/r");
    expect(screen.getByText("Terkirim")).toBeVisible();
  });
  it.each([{}, { dateFrom: "2026-01-01" }, { dateTo: "2026-01-31" }])("explains empty results for %j and clears active filters", filters => {
    const clear = vi.fn();
    render(<SupervisorHistoryResults query={query()} filters={filters} search="" onPageChange={() => {}} onClearFilters={clear} />);
    if (Object.keys(filters).length) {
      expect(screen.getByText("Tidak ada laporan yang cocok")).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Hapus filter" })); expect(clear).toHaveBeenCalledOnce();
    } else expect(screen.getByText("Belum ada laporan yang pernah dikirim")).toBeVisible();
  });
  it("explains search criteria and paginates populated results", () => {
    const page = vi.fn();
    const view = render(<SupervisorHistoryResults query={query()} filters={{}} search="Tower" onPageChange={page} onClearFilters={() => {}} />);
    expect(screen.getByText(/pencarian “Tower”/)).toBeVisible();
    view.rerender(<SupervisorHistoryResults query={query({ data: { data: [report], meta } })} filters={{}} search="" onPageChange={page} onClearFilters={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /berikut/i })); expect(page).toHaveBeenCalledWith(2);
  });
  it("retries failed history queries and keeps initial/placeholder loading out of empty results", () => {
    const failed = query({ isError: true, error: new Error("Unavailable"), data: undefined });
    const view = render(<SupervisorHistoryResults query={failed} filters={{}} search="" onPageChange={() => {}} onClearFilters={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(failed.refetch).toHaveBeenCalledOnce();
    view.rerender(<SupervisorHistoryResults query={query({ isPending: true, data: undefined })} filters={{}} search="" onPageChange={() => {}} onClearFilters={() => {}} />);
    expect(screen.queryByText("Belum ada laporan yang pernah dikirim")).not.toBeInTheDocument();
    view.rerender(<SupervisorHistoryResults query={query({ isPlaceholderData: true })} filters={{}} search="" onPageChange={() => {}} onClearFilters={() => {}} />);
    expect(screen.queryByText("Belum ada laporan yang pernah dikirim")).not.toBeInTheDocument();
  });
});
