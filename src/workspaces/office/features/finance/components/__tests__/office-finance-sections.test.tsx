// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OfficeFinanceSummarySection, type OfficeFinanceSummarySectionProps } from "../OfficeFinanceSummarySection";
import { OfficeFinanceHistorySection, type OfficeFinanceHistorySectionProps } from "../OfficeFinanceHistorySection";
import type { ExpenseItem } from "../../types/expense.types";
const item: ExpenseItem = { id: "e", projectId: "p", areaId: "a", supervisorId: "s", category: "MEAL", expenseDate: "2026-02-02", amount: "100", description: "Lunch", proofStoredFileId: "f", proofContentPath: "/f", project: { id: "p", code: "P", name: "Tower" }, area: { id: "a", code: "A", name: "Lobby" }, supervisor: { id: "s", name: "Budi" } };
const summaryProps = (): OfficeFinanceSummarySectionProps => ({ period: "daily", periodLabel: "2 Februari", hasProject: true, isLoading: false, isFetching: false, isError: false, error: undefined, data: { projectId: "p", period: "daily", anchorDate: "2026-02-02", dateFrom: "2026-02-02", dateTo: "2026-02-02", totalAmount: "100", totalTransactions: 1, categories: [{ category: "MEAL", amount: "100", count: 1, percentage: 150 }] }, onRetry: vi.fn() });
const historyProps = (): OfficeFinanceHistorySectionProps => ({ periodLabel: "2 Februari", hasProject: true, hasActiveSecondaryFilters: false, isLoading: false, isFetching: false, isPlaceholderData: false, isError: false, error: undefined, items: [item], pagination: undefined, page: 1, onPageChange: vi.fn(), onOpenProof: vi.fn(), onRetry: vi.fn(), onResetFilters: vi.fn() });
describe("Expense summary section", () => {
  it("renders daily/range summaries, clamps category proportions and retains cached data on refresh failure", () => {
    const p = summaryProps(); const view = render(<OfficeFinanceSummarySection {...p} />);
    expect(screen.getByText("1 transaksi tercatat")).toBeVisible(); expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    view.rerender(<OfficeFinanceSummarySection {...p} period="weekly" isError error={new Error("offline")} data={{ ...p.data!, dateTo: "2026-02-08", categories: [{ category: "MEAL", amount: "100", count: 1, percentage: -5 }] }} />);
    expect(screen.getByText(/Pembaruan gagal/)).toBeVisible(); expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" })); expect(p.onRetry).toHaveBeenCalledOnce();
  });
  it("distinguishes project absence, loading, errors and empty category data", () => {
    const p = summaryProps(); const view = render(<OfficeFinanceSummarySection {...p} hasProject={false} />);
    expect(screen.getByText("Belum ada proyek")).toBeVisible();
    view.rerender(<OfficeFinanceSummarySection {...p} data={undefined} isLoading />); expect(screen.getByLabelText("Memuat ringkasan pengeluaran")).toBeVisible();
    view.rerender(<OfficeFinanceSummarySection {...p} data={undefined} isError error={new Error("Unavailable")} />); expect(screen.getByText("Unavailable")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" })); expect(p.onRetry).toHaveBeenCalledOnce();
    for (const data of [{ ...p.data!, totalTransactions: 0 }, { ...p.data!, categories: [] }]) {
      view.rerender(<OfficeFinanceSummarySection {...p} data={data} />); expect(screen.getByText("Belum ada pengeluaran")).toBeVisible();
    }
  });
});
describe("Expense transaction history section", () => {
  it("shows one/multiple proofs, hides absent proofs and forwards pagination", () => {
    const p = historyProps(); const pagination = { page: 2, pageSize: 1, totalItems: 3, totalPages: 3, hasNextPage: true, hasPreviousPage: true };
    const view = render(<OfficeFinanceHistorySection {...p} page={2} pagination={pagination} />);
    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti" })); expect(p.onOpenProof).toHaveBeenCalledWith(item);
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" })); expect(p.onPageChange).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" })); expect(p.onPageChange).toHaveBeenCalledWith(3);
    view.rerender(<OfficeFinanceHistorySection {...p} pagination={pagination} isFetching items={[{ ...item, proofPhotos: [{ storedFileId: "x", sortOrder: 0, contentPath: "/x" }, { storedFileId: "y", sortOrder: 1, contentPath: "/y" }] }]} />);
    expect(screen.getByRole("button", { name: "Lihat Bukti (2)" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled(); expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();
    view.rerender(<OfficeFinanceHistorySection {...p} page={3} pagination={pagination} items={[{ ...item, proofStoredFileId: "", proofContentPath: "" }]} />);
    expect(screen.queryByRole("button", { name: /Lihat Bukti/ })).not.toBeInTheDocument(); expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();
  });
  it("offers a filter reset only for an empty filtered project", () => {
    const p = historyProps(); const view = render(<OfficeFinanceHistorySection {...p} hasProject={false} />);
    expect(screen.getByText("Belum ada proyek")).toBeVisible(); expect(screen.queryByRole("button")).not.toBeInTheDocument();
    view.rerender(<OfficeFinanceHistorySection {...p} items={[]} hasActiveSecondaryFilters />);
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" })); expect(p.onResetFilters).toHaveBeenCalledOnce();
    view.rerender(<OfficeFinanceHistorySection {...p} items={[]} />); expect(screen.queryByRole("button", { name: "Reset Filter" })).not.toBeInTheDocument();
  });
});
