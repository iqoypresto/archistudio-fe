// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PaginatedResponse } from "@/core/types/api.types";
import type { ExpenseCategory, ExpenseItem, ExpenseSummary } from "../../types/expense.types";
import type { ExpenseFormValues } from "../../schemas/expense.schema";
import { ExpenseAmountInput } from "../ExpenseAmountInput";
import { ExpenseCategoryIcon } from "../ExpenseCategoryIcon";
import { ExpenseHistoryList } from "../ExpenseHistoryList";
import { ExpenseProjectContext } from "../ExpenseProjectContext";
import { ExpenseReviewDetails } from "../ExpenseReviewDetails";
import { ExpenseSummaryCard } from "../ExpenseSummaryCard";

const categories: ExpenseCategory[] = ["MEAL", "TRANSPORT_FUEL", "LODGING", "MATERIAL_SUPPLIES", "OTHER"];
function expense(overrides: Partial<ExpenseItem> = {}): ExpenseItem {
  return {
    id: "expense-1", projectId: "project-1", areaId: "area-1", supervisorId: "user-1", category: "MEAL",
    expenseDate: "2025-08-09", amount: "50000", description: "Makan tim lapangan", proofStoredFileId: "proof-1", proofContentPath: "/files/proof-1",
    project: { id: "project-1", code: "P1", name: "Gedung Contoh" }, area: { id: "area-1", code: "A1", name: "Area Utara" },
    supervisor: { id: "user-1", name: "Siti" }, ...overrides,
  };
}
function summary(categoriesValue: ExpenseSummary["categories"]): ExpenseSummary {
  return { projectId: "project-1", weekStart: "2025-08-04", weekEnd: "2025-08-10", totalAmount: "25000", categories: categoriesValue };
}

describe("supervisor expense presentational components", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(categories)("renders the %s category icon", category => {
    const { container } = render(<ExpenseCategoryIcon category={category} />);
    expect(container.querySelector(".spv-expense-category-icon")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".spv-expense-category-icon svg")).toBeInTheDocument();
  });

  it("labels active and historical project contexts", () => {
    const context = { project: { id: "p", code: "P", name: "Gedung Contoh" }, area: { id: "a", code: "A", name: "Area Utara" } };
    const { rerender } = render(<ExpenseProjectContext context={context} />);
    const activeRegion = screen.getByRole("region", { name: "Project dan area aktif" });
    expect(activeRegion).toHaveTextContent("Project");
    expect(activeRegion).toHaveTextContent("Gedung Contoh");
    expect(activeRegion).toHaveTextContent("Area");
    expect(activeRegion).toHaveTextContent("Area Utara");
    expect(activeRegion).not.toHaveTextContent("Penugasan aktif");

    rerender(<ExpenseProjectContext context={context} active={false} />);
    expect(screen.getByRole("region", { name: "Project dan area riwayat" })).toHaveAttribute("data-context-state", "history");
  });

  it("shows review values, project, area, date, category and description", () => {
    const values: ExpenseFormValues = { category: "TRANSPORT_FUEL", expenseDate: "2025-08-09", amount: "150000", description: "Bensin mobil operasional" };
    const active = { project: { id: "p", code: "P", name: "Gedung Contoh" }, area: { id: "a", code: "A", name: "Area Utara" }, startsOn: "2025-01-01", endsOn: null };
    render(<ExpenseReviewDetails values={values} active={active} />);

    expect(screen.getByText("Total pengeluaran").parentElement).toHaveTextContent("150.000");
    expect(screen.getByText("Project aktif").parentElement).toHaveTextContent("Gedung Contoh");
    expect(screen.getByText("Area aktif").parentElement).toHaveTextContent("Area Utara");
    expect(screen.getByText("Tanggal").parentElement).toHaveTextContent("09/08/2025");
    expect(screen.getByText("Kategori").parentElement).toHaveTextContent("Transportasi / bensin");
    expect(screen.getByText("Bensin mobil operasional")).toBeInTheDocument();
  });

  it("renders donut categories and zero categories or a current/selected empty message", () => {
    const { rerender } = render(<ExpenseSummaryCard summary={summary([
      { category: "MEAL", amount: "20000", count: 2, percentage: 80 },
      { category: "LODGING", amount: "5000", count: 1, percentage: 20 },
      { category: "OTHER", amount: "0", count: 0, percentage: 0 },
    ])} currentWeek />);

    expect(screen.getByRole("img", { name: /3 transaksi/ })).toBeInTheDocument();
    expect(screen.getByText("Makan")).toBeInTheDocument();
    expect(screen.getByText("Penginapan")).toBeInTheDocument();
    expect(screen.getByText("Belum ada pengeluaran di kategori lain")).toBeInTheDocument();
    expect(screen.getByText("Belum ada pengeluaran di kategori lain").closest(".spv-finance-zero-categories")).toHaveAttribute("title", "1 kategori lainnya: Lainnya");

    rerender(<ExpenseSummaryCard summary={summary([])} currentWeek={false} />);
    expect(screen.getByText("Belum ada pengeluaran pada minggu yang dipilih.")).toBeInTheDocument();
    rerender(<ExpenseSummaryCard summary={summary([])} currentWeek />);
    expect(screen.getByText("Belum ada pengeluaran pada minggu ini.")).toBeInTheDocument();
  });

  it("renders expense history links, amounts, updating state and pagination callback", () => {
    const onPageChange = vi.fn();
    const result: PaginatedResponse<ExpenseItem> = {
      success: true, message: "ok", data: [expense(), expense({ id: "expense-2", category: "OTHER", amount: "2000" })],
      meta: { page: 1, pageSize: 1, totalItems: 2, totalPages: 2, hasNextPage: true, hasPreviousPage: false },
    };
    const { container, rerender } = render(<ExpenseHistoryList result={result} onPageChange={onPageChange} updating />);

    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("link", { name: /Detail pengeluaran Makan/ })).toHaveAttribute("href", "/fields/supervisor/finance/expense-1");
    expect(screen.getByRole("link", { name: /Detail pengeluaran Lainnya/ })).toHaveAttribute("href", "/fields/supervisor/finance/expense-2");
    expect(screen.getByRole("button", { name: "Halaman 2" })).toHaveAttribute("aria-disabled", "true");
    rerender(<ExpenseHistoryList result={result} onPageChange={onPageChange} updating={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Halaman 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("normalizes valid amounts, rejects invalid text, and exposes invalid state", () => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const { rerender } = render(<ExpenseAmountInput value="12345" onChange={onChange} onBlur={onBlur} invalid={false} />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("12.345");

    fireEvent.change(input, { target: { value: "01.234" } });
    expect(onChange).toHaveBeenCalledWith("1234");
    fireEvent.change(input, { target: { value: "12abc" } });
    expect(onChange).toHaveBeenCalledOnce();
    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalledOnce();

    rerender(<ExpenseAmountInput value="0" onChange={onChange} onBlur={onBlur} invalid />);
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "expense-amount-error");
  });
});
