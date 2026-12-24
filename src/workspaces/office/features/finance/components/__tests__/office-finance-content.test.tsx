// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaginationMeta } from "@/core/types/api.types";
import type { ExpenseItem, FinanceProjectOption, OfficeExpenseSummary } from "@/workspaces/office/features/finance/types/expense.types";
import { OfficeFinanceContent } from "../OfficeFinanceContent";

const harness = vi.hoisted(() => ({
  projectsQuery: {
    projects: [] as FinanceProjectOption[],
    isLoading: false,
    isError: false,
    error: undefined as unknown,
    refetch: vi.fn(),
  },
  areasQuery: { data: [] as Array<{ id: string; code: string; name: string }>, isLoading: false },
  summaryQuery: {
    isLoading: false,
    isFetching: false,
    isError: false,
    error: undefined as unknown,
    data: undefined as OfficeExpenseSummary | undefined,
    refetch: vi.fn(),
  },
  listQuery: {
    isLoading: false,
    isFetching: false,
    isPlaceholderData: false,
    isError: false,
    error: undefined as unknown,
    data: undefined as { data: ExpenseItem[]; meta: PaginationMeta } | undefined,
    refetch: vi.fn(),
  },
  useFinanceProjectsQuery: vi.fn(),
  useProjectAreasQuery: vi.fn(),
  useOfficeExpenseSummaryQuery: vi.fn(),
  useOfficeExpenseListQuery: vi.fn(),
  exportCsv: vi.fn(),
  exportXlsx: vi.fn(),
  saveBlob: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock("@/workspaces/office/features/finance/hooks/office-finance.hooks", () => ({
  useFinanceProjectsQuery: harness.useFinanceProjectsQuery,
  useOfficeExpenseSummaryQuery: harness.useOfficeExpenseSummaryQuery,
  useOfficeExpenseListQuery: harness.useOfficeExpenseListQuery,
}));
vi.mock("@/workspaces/office/features/projects/hooks/area.hooks", () => ({ useProjectAreasQuery: harness.useProjectAreasQuery }));
vi.mock("@/workspaces/office/features/finance/api/office-finance.api", () => ({
  officeFinanceApi: { exportCsv: harness.exportCsv, exportXlsx: harness.exportXlsx },
}));
vi.mock("@/shared/lib/download", () => ({ saveBlob: harness.saveBlob }));
vi.mock("sonner", () => ({ toast: { error: harness.toastError } }));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: ({ title }: { title: string }) => <button type="button" aria-label={title}>Info</button> }));
vi.mock("../OfficeExpenseProofModal", () => ({
  OfficeExpenseProofModal: ({ item, onClose }: { item: ExpenseItem | null; onClose: () => void }) => item
    ? <div role="dialog" aria-label="Bukti pengeluaran"><p data-testid="proof-item">{item.description}</p><button type="button" onClick={onClose}>Tutup bukti</button></div>
    : null,
}));

const project: FinanceProjectOption = { id: "project-1", code: "PRJ-1", name: "Gedung Utama", status: "BERJALAN" };

const expense: ExpenseItem = {
  id: "expense-1",
  projectId: "project-1",
  areaId: "area-1",
  supervisorId: "supervisor-1",
  category: "MATERIAL_SUPPLIES",
  expenseDate: "2026-12-20T00:00:00.000Z",
  amount: "245000",
  description: "Semen dan pasir",
  proofStoredFileId: "proof-1",
  proofContentPath: "/files/proof-1.jpg",
  proofPhotos: [
    { storedFileId: "proof-1", sortOrder: 0, contentPath: "/files/proof-1.jpg" },
    { storedFileId: "proof-2", sortOrder: 1, contentPath: "/files/proof-2.jpg" },
  ],
  project: { id: "project-1", code: "PRJ-1", name: "Gedung Utama" },
  area: { id: "area-1", code: "A-1", name: "Area Barat" },
  supervisor: { id: "supervisor-1", name: "Ayu" },
};

const summary: OfficeExpenseSummary = {
  projectId: "project-1",
  period: "weekly",
  anchorDate: "2026-12-20",
  dateFrom: "2026-12-14",
  dateTo: "2026-12-20",
  totalAmount: "245000",
  totalTransactions: 1,
  categories: [{ category: "MATERIAL_SUPPLIES", amount: "245000", count: 1, percentage: 100 }],
};

const pagination: PaginationMeta = {
  page: 1,
  pageSize: 30,
  totalItems: 1,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

beforeEach(() => {
  harness.projectsQuery.projects = [project];
  harness.projectsQuery.isLoading = false;
  harness.projectsQuery.isError = false;
  harness.projectsQuery.error = undefined;
  harness.projectsQuery.refetch.mockReset();
  harness.areasQuery.data = [{ id: "area-1", code: "A-1", name: "Area Barat" }];
  harness.areasQuery.isLoading = false;
  harness.summaryQuery.isLoading = false;
  harness.summaryQuery.isFetching = false;
  harness.summaryQuery.isError = false;
  harness.summaryQuery.error = undefined;
  harness.summaryQuery.data = summary;
  harness.summaryQuery.refetch.mockReset();
  harness.listQuery.isLoading = false;
  harness.listQuery.isFetching = false;
  harness.listQuery.isPlaceholderData = false;
  harness.listQuery.isError = false;
  harness.listQuery.error = undefined;
  harness.listQuery.data = { data: [expense], meta: pagination };
  harness.listQuery.refetch.mockReset();
  harness.useFinanceProjectsQuery.mockReset().mockReturnValue(harness.projectsQuery);
  harness.useProjectAreasQuery.mockReset().mockReturnValue(harness.areasQuery);
  harness.useOfficeExpenseSummaryQuery.mockReset().mockReturnValue(harness.summaryQuery);
  harness.useOfficeExpenseListQuery.mockReset().mockReturnValue(harness.listQuery);
  harness.exportCsv.mockReset().mockResolvedValue({ blob: new Blob(["csv"]), fileName: "finance.csv" });
  harness.exportXlsx.mockReset().mockResolvedValue({ blob: new Blob(["xlsx"]), fileName: "finance.xlsx" });
  harness.saveBlob.mockReset();
  harness.toastError.mockReset();
});

describe("OfficeFinanceContent", () => {
  it("renders loading and retryable error states from the queries", () => {
    harness.projectsQuery.projects = [];
    harness.projectsQuery.isLoading = true;
    harness.summaryQuery.isLoading = true;
    harness.listQuery.isLoading = true;
    const { rerender } = render(<OfficeFinanceContent />);

    expect(screen.getByLabelText("Memuat ringkasan pengeluaran")).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();

    harness.projectsQuery.isLoading = false;
    harness.projectsQuery.isError = true;
    harness.projectsQuery.error = new Error("Proyek gagal dimuat");
    harness.summaryQuery.isLoading = false;
    harness.listQuery.isLoading = false;
    rerender(<OfficeFinanceContent />);

    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByRole("button", { name: "Coba Lagi" }).length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Coba Lagi" })[0]!);
    expect(harness.projectsQuery.refetch).toHaveBeenCalledOnce();
  });

  it("renders empty states when the selected project has no expenses", () => {
    harness.summaryQuery.data = { ...summary, totalAmount: "0", totalTransactions: 0, categories: [] };
    harness.listQuery.data = { data: [], meta: { ...pagination, totalItems: 0 } };
    render(<OfficeFinanceContent />);

    expect(screen.getAllByRole("heading", { name: "Belum ada pengeluaran" })).toHaveLength(2);
    expect(screen.getByText(/Tidak ada riwayat pengeluaran/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Lihat Bukti/ })).not.toBeInTheDocument();
  });

  it("renders summary and transaction rows, opens the selected proof, and closes it", () => {
    render(<OfficeFinanceContent />);

    expect(screen.getByText("1 transaksi tercatat")).toBeInTheDocument();
    expect(screen.getByText("Semen dan pasir")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lihat Bukti (2)" })).toBeInTheDocument();
    expect(harness.useOfficeExpenseListQuery).toHaveBeenCalledWith(expect.objectContaining({ projectId: "project-1", page: 1, pageSize: 30, sortBy: "newest" }));
    expect(harness.useOfficeExpenseSummaryQuery).toHaveBeenCalledWith(expect.objectContaining({ projectId: "project-1", period: "weekly" }));

    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti (2)" }));
    expect(screen.getByRole("dialog", { name: "Bukti pengeluaran" })).toBeInTheDocument();
    expect(screen.getByTestId("proof-item")).toHaveTextContent("Semen dan pasir");
    fireEvent.click(screen.getByRole("button", { name: "Tutup bukti" }));
    expect(screen.queryByRole("dialog", { name: "Bukti pengeluaran" })).not.toBeInTheDocument();
  });

  it("changes period/project filters and exports the active summary", async () => {
    render(<OfficeFinanceContent />);

    fireEvent.click(screen.getByRole("radio", { name: "Bulanan" }));
    expect(harness.useOfficeExpenseListQuery).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 }));
    fireEvent.click(screen.getByRole("button", { name: "Ekspor CSV" }));
    await waitFor(() => expect(harness.saveBlob).toHaveBeenCalledWith(expect.any(Blob), "finance.csv"));
    expect(harness.exportCsv).toHaveBeenCalledWith(expect.objectContaining({ projectId: "project-1", period: "monthly" }));

    fireEvent.click(screen.getByRole("button", { name: "Ekspor XLSX" }));
    await waitFor(() => expect(harness.saveBlob).toHaveBeenCalledWith(expect.any(Blob), "finance.xlsx"));
    expect(harness.exportXlsx).toHaveBeenCalledWith(expect.objectContaining({ period: "monthly" }));
  });
});
