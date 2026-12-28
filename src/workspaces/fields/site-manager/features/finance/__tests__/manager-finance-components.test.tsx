// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ManagerFinanceSummary } from "../api/manager-finance.api";
import { ManagerFinanceEmpty } from "../ManagerFinanceEmpty";
import { ManagerFinanceFilters, ManagerFinanceSort } from "../ManagerFinanceFilters";
import { ManagerFinancePagination } from "../ManagerFinancePagination";
import { ManagerFinanceSummary as SummaryPanel, ManagerFinanceTotal } from "../ManagerFinanceSummary";
import { ManagerFinanceProject, ManagerFinanceWeek } from "../ManagerFinanceControls";
import { financeWeek } from "../manager-finance-display";

const mocks = vi.hoisted(() => ({ open: false, setOpen: null as ((open: boolean) => void) | null, closeOverlay: vi.fn(async () => undefined) }));
const selects = vi.hoisted(() => ({ nextId: 0 }));
vi.mock("@/shared/components/ui/drawer", () => ({
  Drawer: ({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) => {
    mocks.open = open;
    mocks.setOpen = onOpenChange;
    return <>{children}</>;
  },
  DrawerTrigger: ({ render, children, onClick, ...props }: { render?: ReactNode; children?: ReactNode; onClick?: () => void; [key: string]: unknown }) => {
    void render;
    return <button type="button" {...props} onClick={() => { onClick?.(); mocks.setOpen?.(true); }}>{children}</button>;
  },
  DrawerContent: ({ children }: { children: ReactNode }) => mocks.open ? <div role="dialog">{children}</div> : null,
  DrawerClose: ({ children, "aria-label": label }: { children?: ReactNode; "aria-label": string }) => (
    <button type="button" aria-label={label} onClick={() => mocks.setOpen?.(false)}>{children}</button>
  ),
  DrawerDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  DrawerTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));
vi.mock("../../../shell/use-manager-overlay-back", () => ({
  useManagerOverlayBack: vi.fn(),
  closeManagerOverlayBeforeNavigation: () => mocks.closeOverlay(),
}));
vi.mock("../../../shell/ManagerSelect", () => ({
  Select: ({ value, disabled, onValueChange, children }: { value?: string; disabled?: boolean; onValueChange: (value?: string) => void; children: ReactNode }) => {
    const id = selects.nextId++;
    return <select data-testid={`finance-select-${id}`} value={value} disabled={disabled} onChange={event => onValueChange(event.target.value || undefined)}>{children}</select>;
  },
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: ReactNode }) => children,
  SelectItem: ({ value, children }: { value: string; children: ReactNode }) => <option value={value}>{children}</option>,
}));
vi.mock("../../../shell/ManagerPagination", () => ({
  ManagerPagination: ({ page, totalPages, href, onPage, updating, label }: { page: number; totalPages: number; href: (page: number) => string; onPage: (page: number) => void; updating?: boolean; label: string }) => (
    <div data-testid="pagination" data-href={href(page + 1)} data-updating={String(Boolean(updating))} aria-label={label}>
      <span>{page}/{totalPages}</span><button type="button" onClick={() => onPage(page + 1)}>Next finance page</button>
    </div>
  ),
}));
vi.mock("../ManagerFinanceChart", () => ({ ManagerFinanceChart: () => <div data-testid="finance-chart" /> }));

const summary: ManagerFinanceSummary = {
  projectId: "project-1", weekStart: "2026-12-14", weekEnd: "2026-12-20", totalAmount: "150000",
  transactionCount: 3, proofPhotoCount: 4,
  categories: [{ category: "MEAL", amount: "150000", count: 3, percentage: 100 }],
  areaBreakdown: [
    { areaId: "area-1", code: "A-01", name: "Area Satu", amount: "100000", transactionCount: 2, proofPhotoCount: 2, percentage: 66, supervisors: [{ id: "s1", name: "Ayu" }, { id: "s2", name: "Bima" }] },
    { areaId: "area-2", code: "A-02", name: "Area Dua", amount: "50000", transactionCount: 1, proofPhotoCount: 2, percentage: 34, supervisors: [] },
  ],
};

beforeEach(() => { selects.nextId = 0; mocks.open = false; mocks.setOpen = null; mocks.closeOverlay.mockClear(); });

describe("manager finance display components", () => {
  it("renders an empty state and forwards both reset actions", () => {
    const onPrevious = vi.fn(); const onReset = vi.fn();
    render(<ManagerFinanceEmpty onPrevious={onPrevious} onReset={onReset} />);
    fireEvent.click(screen.getByRole("button", { name: "Cek Minggu Lalu" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(onPrevious).toHaveBeenCalledOnce();
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("filters by area drawer and applies combined category and sort draft", async () => {
    const onChange = vi.fn();
    render(<ManagerFinanceFilters data={summary} scope={{ projectId: "project-1", weekStart: summary.weekStart, page: 1, sortBy: "newest" }} onChange={onChange} />);
    const areaTrigger = screen.getByRole("button", { name: "Filter area: Semua Area" });
    expect(areaTrigger).toHaveTextContent("3");
    fireEvent.click(areaTrigger);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Area Satu/ }));
    await vi.waitFor(() => expect(onChange).toHaveBeenNthCalledWith(1, { areaId: "area-1" }));

    fireEvent.click(screen.getByRole("button", { name: "Filter area: Semua Area" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Semua Area/ }));
    await vi.waitFor(() => expect(onChange).toHaveBeenNthCalledWith(2, { areaId: undefined }));

    fireEvent.click(screen.getByRole("button", { name: "Filter dan urutan" }));
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Makan" }));
    fireEvent.click(within(dialog).getByRole("button", { name: "Terlama" }));
    expect(onChange).toHaveBeenCalledTimes(2);
    fireEvent.click(within(dialog).getByRole("button", { name: "Terapkan" }));
    await vi.waitFor(() => expect(onChange).toHaveBeenNthCalledWith(3, { category: "MEAL", sortBy: "oldest" }));
  });

  it("shows active filter count badge, resets draft, and ignores empty sort values", async () => {
    const onChange = vi.fn();
    const view = render(<ManagerFinanceFilters scope={{ projectId: "project-1", weekStart: summary.weekStart, category: "MEAL", page: 1, sortBy: "highest" }} onChange={onChange} />);
    const filterTrigger = screen.getByRole("button", { name: "Filter dan urutan (2 aktif)" });
    expect(filterTrigger).toHaveAttribute("data-filter-active", "true");
    expect(filterTrigger).toHaveTextContent("2");
    fireEvent.click(filterTrigger);
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    fireEvent.click(screen.getByRole("button", { name: "Terapkan" }));
    await vi.waitFor(() => expect(onChange).toHaveBeenCalledWith({ category: undefined, sortBy: "newest" }));
    view.unmount();

    selects.nextId = 0;
    const sortChange = vi.fn();
    render(<ManagerFinanceSort onChange={sortChange} />);
    fireEvent.change(screen.getByTestId("finance-select-0"), { target: { value: "" } });
    expect(sortChange).not.toHaveBeenCalled();
  });

  it("renders project totals and area summaries, including supervisor fallbacks", () => {
    const onArea = vi.fn(); const onTransactions = vi.fn();
    render(<><ManagerFinanceTotal data={summary} /><SummaryPanel data={summary} onArea={onArea} onTransactions={onTransactions} /></>);
    expect(screen.getByText("Total Proyek · Seluruh area berizin")).toBeInTheDocument();
    expect(screen.getByText("3 transaksi")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Rekap per Area/ })).toHaveTextContent("2");
    expect(screen.getByText("Dicatat oleh: Ayu, Bima")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada pengeluaran tercatat")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /A-01 · Area Satu/ }));
    fireEvent.click(screen.getByRole("button", { name: /Lihat Transaksi/ }));
    expect(onArea).toHaveBeenCalledWith("area-1");
    expect(onTransactions).toHaveBeenCalledOnce();
  });

  it("shows the current-week label and shifts the week in either direction", () => {
    const onShift = vi.fn(); const currentWeek = financeWeek(null).weekStart;
    render(<ManagerFinanceWeek weekStart={currentWeek} onShift={onShift} />);
    expect(screen.getByText("Minggu ini")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Minggu sebelumnya" }));
    fireEvent.click(screen.getByRole("button", { name: "Minggu berikutnya" }));
    expect(onShift).toHaveBeenNthCalledWith(1, -7);
    expect(onShift).toHaveBeenNthCalledWith(2, 7);
  });

  it("selects a project, ignores empty project selection, and falls back to the prompt", () => {
    const onChange = vi.fn();
    const context = { projects: [{ id: "project-1", code: "P-1", name: "Project Satu" }], areas: [] };
    const { rerender } = render(<ManagerFinanceProject context={context} projectId="project-1" onChange={onChange} />);
    fireEvent.change(screen.getByTestId("finance-select-0"), { target: { value: "" } });
    fireEvent.change(screen.getByTestId("finance-select-0"), { target: { value: "project-1" } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith("project-1");
    rerender(<ManagerFinanceProject context={{ projects: [], areas: [] }} projectId="missing" onChange={onChange} disabled />);
    expect(screen.getByTestId("finance-select-1")).toBeDisabled();
  });

  it("renders pagination only for valid multi-page results", () => {
    const href = vi.fn((page: number) => `/finance?page=${page}`); const onPage = vi.fn();
    const props = { meta: { page: 2, pageSize: 10, totalItems: 13, totalPages: 2, hasNextPage: false, hasPreviousPage: true }, href, onPage, updating: true };
    const { rerender } = render(<ManagerFinancePagination {...props} />);
    expect(screen.getByText("11–13 dari 13 transaksi")).toBeInTheDocument();
    expect(screen.getByTestId("pagination")).toHaveAttribute("data-href", "/finance?page=3");
    expect(screen.getByTestId("pagination")).toHaveAttribute("data-updating", "true");
    fireEvent.click(screen.getByRole("button", { name: "Next finance page" }));
    expect(onPage).toHaveBeenCalledWith(3);
    rerender(<ManagerFinancePagination {...props} meta={{ ...props.meta, totalItems: 0 }} />);
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    rerender(<ManagerFinancePagination {...props} meta={{ ...props.meta, totalPages: 1 }} />);
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    rerender(<ManagerFinancePagination {...props} meta={{ ...props.meta, page: 3 }} />);
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });
});
