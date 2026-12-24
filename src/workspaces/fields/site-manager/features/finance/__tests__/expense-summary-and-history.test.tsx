// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import type { ExpenseItem, ExpenseSummary } from "../types/expense.types";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExpenseSummaryAndHistory } from "../ExpenseSummaryAndHistory";

const state = vi.hoisted(() => ({ onProjectChange: null as null | ((value: string | null) => void) }));

vi.mock("@/shared/components/ui/select", () => ({
  Select: ({ children, onValueChange }: { children: React.ReactNode; onValueChange: (value: string | null) => void }) => {
    state.onProjectChange = onValueChange;
    return <div>{children}</div>;
  },
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectValue: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => <button type="button" onClick={() => state.onProjectChange?.(value)}>{children}</button>,
}));

function makeItem(overrides: Partial<ExpenseItem> = {}): ExpenseItem {
  return {
    id: "expense-1", projectId: "project-1", areaId: "area-1", supervisorId: "supervisor-1",
    category: "MEAL", expenseDate: "2026-12-21", amount: "125000", description: "Makan tim",
    proofStoredFileId: "proof-main", proofContentPath: "/files/proof-main",
    project: { id: "project-1", code: "P-1", name: "Project Satu" },
    area: { id: "area-1", code: "A-1", name: "Area Utama" },
    supervisor: { id: "supervisor-1", name: "Ayu" },
    ...overrides,
  };
}

function props(overrides: Partial<React.ComponentProps<typeof ExpenseSummaryAndHistory>> = {}) {
  return {
    supervisorTheme: false,
    projects: [{ id: "project-1", name: "Project Satu" }, { id: "project-2", name: "Project Dua" }],
    selectedProjectId: "project-1",
    weekStart: "2026-12-14",
    weekEnd: "2026-12-20",
    summary: { projectId: "project-1", weekStart: "2026-12-14", weekEnd: "2026-12-20", totalAmount: "0", categories: [] } as ExpenseSummary,
    items: [],
    meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    page: 1,
    isLoading: false,
    isError: false,
    error: null,
    onProjectChange: vi.fn(),
    onShiftWeek: vi.fn(),
    onRetry: vi.fn(),
    onPageChange: vi.fn(),
    onPreviewFile: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => { state.onProjectChange = null; });

describe("ExpenseSummaryAndHistory", () => {
  it("changes projects, shifts weeks, formats same-year ranges, and shows an empty chart state", () => {
    const onProjectChange = vi.fn();
    const onShiftWeek = vi.fn();
    render(<ExpenseSummaryAndHistory {...props({ supervisorTheme: true, onProjectChange, onShiftWeek })} />);
    expect(screen.getAllByText("Project Satu")).toHaveLength(2);
    expect(screen.getByText(/2026/)).toBeInTheDocument();
    expect(screen.getByText("Total Pengeluaran Minggu Ini")).toBeInTheDocument();
    expect(screen.getByText("Belum ada pengeluaran pada minggu ini.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Project Dua" }));
    fireEvent.click(screen.getByRole("button", { name: "Minggu sebelumnya" }));
    fireEvent.click(screen.getByRole("button", { name: "Minggu berikutnya" }));
    expect(onProjectChange).toHaveBeenCalledWith("project-2");
    expect(onShiftWeek).toHaveBeenNthCalledWith(1, -7);
    expect(onShiftWeek).toHaveBeenNthCalledWith(2, 7);
  });

  it("uses raw dates for the office theme and returns raw invalid ranges for the supervisor theme", () => {
    const { rerender } = render(<ExpenseSummaryAndHistory {...props({ supervisorTheme: false, selectedProjectId: "missing", weekStart: "bad-start", weekEnd: "bad-end" })} />);
    expect(screen.getByText("Pilih proyek aktif")).toBeInTheDocument();
    expect(screen.getByText("bad-start – bad-end")).toBeInTheDocument();
    rerender(<ExpenseSummaryAndHistory {...props({ supervisorTheme: true, weekStart: "bad-start", weekEnd: "bad-end" })} />);
    expect(screen.getByText("bad-start – bad-end")).toBeInTheDocument();
  });

  it("formats cross-year ranges and shows loading then no-data history states", () => {
    const view = render(<ExpenseSummaryAndHistory {...props({ supervisorTheme: true, weekStart: "2025-12-29", weekEnd: "2026-01-04", items: undefined, isLoading: true })} />);
    expect(screen.getByText(/2025.*2026/)).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();
    view.rerender(<ExpenseSummaryAndHistory {...props({ items: undefined })} />);
    expect(screen.getByText("Belum ada pengeluaran tercatat")).toBeInTheDocument();
  });

  it("renders category slices, filters zero amounts, previews multiple proofs, and falls back to the legacy proof fields", () => {
    const onPreviewFile = vi.fn();
    const summary: ExpenseSummary = {
      projectId: "project-1", weekStart: "2026-12-14", weekEnd: "2026-12-20", totalAmount: "175000",
      categories: [
        { category: "MEAL", amount: "125000", count: 1, percentage: 70 },
        { category: "LODGING", amount: "50000", count: 1, percentage: 30 },
        { category: "OTHER", amount: "0", count: 0, percentage: 0 },
      ],
    };
    const first = makeItem();
    const second = makeItem({ id: "expense-2", proofPhotos: [
      { storedFileId: "proof-a", sortOrder: 0, contentPath: "/files/a" },
      { storedFileId: "proof-b", sortOrder: 1, contentPath: "/files/b" },
    ] });
    render(<ExpenseSummaryAndHistory {...props({ summary, items: [first, second], onPreviewFile })} />);
    expect(screen.getByRole("img", { name: "Diagram kategori pengeluaran" })).toBeInTheDocument();
    expect(screen.getByText(/175\.000/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Lihat Bukti/ })).toHaveLength(3);
    fireEvent.click(screen.getAllByRole("button", { name: "Lihat Bukti 1" })[0]!);
    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti 2" }));
    expect(onPreviewFile).toHaveBeenNthCalledWith(1, expect.objectContaining({ id: "proof-main", contentPath: "/files/proof-main", mimeType: "image/jpeg" }));
    expect(onPreviewFile).toHaveBeenNthCalledWith(2, expect.objectContaining({ id: "proof-b", contentPath: "/files/b" }));
  });

  it("retries errors and respects pagination boundaries", () => {
    const onRetry = vi.fn();
    const onPageChange = vi.fn();
    const view = render(<ExpenseSummaryAndHistory {...props({ isError: true, error: new Error("offline"), onRetry })} />);
    expect(screen.getByText("offline")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();

    view.rerender(<ExpenseSummaryAndHistory {...props({ items: [makeItem()], meta: { page: 1, pageSize: 1, totalItems: 2, totalPages: 2, hasNextPage: true, hasPreviousPage: false }, onPageChange })} />);
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
    view.rerender(<ExpenseSummaryAndHistory {...props({ items: [makeItem()], page: 2, meta: { page: 2, pageSize: 1, totalItems: 2, totalPages: 2, hasNextPage: false, hasPreviousPage: true }, onPageChange })} />);
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});
