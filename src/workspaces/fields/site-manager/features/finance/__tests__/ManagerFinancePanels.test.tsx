// @vitest-environment jsdom
import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ManagerFinanceSummary as FinanceSummary, ManagerFinanceScope } from "../api/manager-finance.api";
import type { useManagerFinancePage } from "../hooks/use-manager-finance-page";
import { ManagerFinancePanels } from "../ManagerFinancePanels";
const tabs = vi.hoisted(() => ({ value: "summary", change: null as ((value: string) => void) | null }));
vi.mock("@/shared/components/ui/tabs", () => ({
  Tabs: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) => {
    tabs.value = value;
    tabs.change = onValueChange;
    return <div data-testid="tabs" data-value={value}>{children}</div>;
  },
  TabsList: ({ children }: { children: ReactNode }) => <div role="tablist" aria-label="Finance views">{children}</div>,
  TabsTrigger: ({ value, children }: { value: string; children: ReactNode }) => <button role="tab" aria-selected={tabs.value === value} onClick={() => tabs.change?.(value)}>{children}</button>,
  TabsContent: ({ value, children }: { value: string; children: ReactNode }) => tabs.value === value ? <div role="tabpanel">{children}</div> : null,
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ isLoading, isError, error, data, onRetry, children }: {
    isLoading?: boolean; isError?: boolean; error?: unknown; data?: FinanceSummary;
    onRetry?: () => void; children: (data: FinanceSummary) => ReactNode;
  }) => {
    if (isLoading) return <p role="status">Finance loading</p>;
    if (isError) return <div><p role="alert">{error instanceof Error ? error.message : "Finance error"}</p><button type="button" onClick={onRetry}>Retry finance</button></div>;
    return data ? <div data-testid="finance-success">{children(data)}</div> : null;
  },
}));
vi.mock("../ManagerFinanceSummary", () => ({
  ManagerFinanceTotal: ({ data, title, contribution, subtitle }: { data: FinanceSummary; title?: string; contribution?: string; subtitle?: string }) => (
    <div data-testid="finance-total">{title ?? "Project total"}: {data.totalAmount}{contribution ? ` · ${contribution}` : ""}{subtitle ? <p>{subtitle}</p> : null}</div>
  ),
  ManagerFinanceSummary: ({ onArea, onTransactions }: { onArea: (id: string) => void; onTransactions: () => void }) => (
    <div data-testid="finance-summary"><button type="button" onClick={() => onArea("area-1")}>Open Area Satu</button><button type="button" onClick={onTransactions}>See transactions</button></div>
  ),
}));
vi.mock("../ManagerFinanceChart", () => ({ ManagerFinanceChart: ({ title }: { title?: string }) => <p data-testid="finance-chart">{title ?? "Category chart"}</p> }));
vi.mock("../ManagerFinanceFilters", () => ({
  ManagerFinanceFilters: ({ onChange }: { onChange: (values: Record<string, string | undefined>) => void }) => <button type="button" onClick={() => onChange({ category: "MEAL" })}>Filter meal</button>,
  ManagerFinanceSort: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => <button type="button" onClick={() => onChange("highest")}>Sort from {value}</button>,
}));
vi.mock("../ManagerFinanceEmpty", () => ({
  ManagerFinanceEmpty: ({ onPrevious, onReset }: { onPrevious: () => void; onReset: () => void }) => <div><button type="button" onClick={onPrevious}>Previous week</button><button type="button" onClick={onReset}>Reset finance</button></div>,
}));
vi.mock("../ManagerFinanceList", () => ({ ManagerFinanceList: ({ page }: { page: { change: (values: Record<string, string | undefined>) => void } }) => <button type="button" onClick={() => page.change({ page: "2" })}>Next transaction page</button> }));

const data = (overrides: Partial<FinanceSummary> = {}): FinanceSummary => ({
  projectId: "project-1",
  weekStart: "2026-12-14",
  weekEnd: "2026-12-20",
  totalAmount: "12000",
  transactionCount: 2,
  proofPhotoCount: 3,
  categories: [{ category: "MEAL", amount: "12000", count: 2, percentage: 100 }],
  areaBreakdown: [{ areaId: "area-1", code: "A-01", name: "Area Satu", amount: "8400", transactionCount: 2, proofPhotoCount: 3, percentage: 70, supervisors: [{ id: "spv-1", name: "Budi" }] }],
  ...overrides,
});
type Page = ReturnType<typeof useManagerFinancePage>;
function page(overrides: Partial<Page> = {}): Page {
  const summary = { isLoading: false, isFetching: false, isError: false, error: null, data: data(), refetch: vi.fn() };
  const context = {
    isLoading: false,
    isFetching: false,
    isError: false,
    error: null,
    data: { projects: [{ id: "project-1", code: "P-01", name: "Proyek Satu" }], areas: [{ id: "area-1", code: "A-01", name: "Area Satu", projectId: "project-1" }] },
  };
  const stub = {
    tab: "summary",
    scope: { projectId: "project-1", weekStart: "2026-12-14", page: 1, sortBy: "newest" } as ManagerFinanceScope,
    valid: true,
    validWeek: true,
    detailAreaId: undefined,
    context,
    summary,
    projectSummary: { ...summary },
    change: vi.fn(),
    openArea: vi.fn(),
    shift: vi.fn(),
    reset: vi.fn(),
    ...overrides,
  };
  return stub as unknown as Page;
}
describe("ManagerFinancePanels", () => {
  it("renders the summary tab and forwards area and transaction navigation", () => {
    const financePage = page();
    render(<ManagerFinancePanels page={financePage} />);

    expect(screen.getByRole("tab", { name: "Ringkasan" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /Transaksi/ })).toHaveTextContent("2");
    expect(screen.getByTestId("finance-total")).toHaveTextContent("Project total: 12000");
    fireEvent.click(screen.getByRole("button", { name: "Open Area Satu" }));
    expect(financePage.openArea).toHaveBeenCalledWith("area-1");
    fireEvent.click(screen.getByRole("button", { name: "See transactions" }));
    expect(financePage.change).toHaveBeenCalledWith({ tab: "transactions", areaId: undefined, category: undefined });
  });
  it("shows loading and error states and retries summary data", () => {
    const loadingPage = page({ projectSummary: { isLoading: true, isFetching: true, isError: false, error: null, data: undefined, refetch: vi.fn() } as never });
    const view = render(<ManagerFinancePanels page={loadingPage} />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance loading");

    const refetch = vi.fn();
    const errorPage = page({ projectSummary: { isLoading: false, isFetching: false, isError: true, error: new Error("Summary failed"), data: undefined, refetch } as never });
    view.rerender(<ManagerFinancePanels page={errorPage} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Summary failed");
    fireEvent.click(screen.getByRole("button", { name: "Retry finance" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
  it("keeps each panel in loading state until its scope context resolves", () => {
    const context = { isLoading: true, isFetching: true, isError: false, error: null, data: undefined };
    const view = render(<ManagerFinancePanels page={page({ valid: false, context: context as never, projectSummary: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined, refetch: vi.fn() } as never })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance loading");

    view.rerender(<ManagerFinancePanels page={page({ valid: false, tab: "transactions", scope: { projectId: "project-1", weekStart: "2026-12-14", areaId: undefined, category: "MEAL", page: 1, sortBy: "newest" }, context: context as never, summary: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined, refetch: vi.fn() } as never, projectSummary: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined, refetch: vi.fn() } as never })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance loading");

    view.rerender(<ManagerFinancePanels page={page({ valid: false, detailAreaId: "area-1", context: context as never, summary: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined, refetch: vi.fn() } as never })} />);
    expect(screen.getByRole("status")).toHaveTextContent("Finance loading");
    expect(screen.getByRole("button", { name: "Next transaction page" })).toBeInTheDocument();
  });
  it("omits data panels while an invalid scope is not loading", () => {
    render(<ManagerFinancePanels page={page({ valid: false, context: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined } as never })} />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByTestId("finance-total")).not.toBeInTheDocument();
  });
  it("offers previous-week and reset actions when the summary has no transactions", () => {
    const financePage = page({ projectSummary: { isLoading: false, isFetching: false, isError: false, error: null, data: data({ totalAmount: "0", transactionCount: 0, categories: [], areaBreakdown: [] }), refetch: vi.fn() } as never });
    render(<ManagerFinancePanels page={financePage} />);

    fireEvent.click(screen.getByRole("button", { name: "Previous week" }));
    fireEvent.click(screen.getByRole("button", { name: "Reset finance" }));
    expect(financePage.shift).toHaveBeenCalledWith(-7);
    expect(financePage.reset).toHaveBeenCalledOnce();
  });
  it("renders the transactions tab filters, hides total strip when unfiltered, and shows it when filtered", () => {
    const financePage = page({ tab: "transactions" });
    const view = render(<ManagerFinancePanels page={financePage} />);

    expect(screen.getByRole("tab", { name: /Transaksi/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByText(/Hasil filter/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Filter meal" }));
    fireEvent.click(screen.getByRole("button", { name: "Next transaction page" }));
    expect(financePage.change).toHaveBeenNthCalledWith(1, { category: "MEAL" });
    expect(financePage.change).toHaveBeenNthCalledWith(2, { page: "2" });
    fireEvent.click(screen.getByRole("tab", { name: "Ringkasan" }));
    expect(financePage.change).toHaveBeenCalledWith({ tab: "summary" });

    view.rerender(<ManagerFinancePanels page={page({ tab: "transactions", scope: { projectId: "project-1", weekStart: "2026-12-14", areaId: undefined, category: "MEAL", page: 1, sortBy: "newest" } })} />);
    expect(screen.getByText(/Hasil filter · 2 transaksi/)).toBeInTheDocument();
  });

  it("retries transaction summary requests in the transactions tab when a filter is active", () => {
    const refetch = vi.fn();
    const financePage = page({ tab: "transactions", scope: { projectId: "project-1", weekStart: "2026-12-14", areaId: "area-1", category: undefined, page: 1, sortBy: "newest" }, summary: { isLoading: false, isFetching: false, isError: true, error: new Error("Transactions summary failed"), data: undefined, refetch } as never });
    render(<ManagerFinancePanels page={financePage} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Transactions summary failed");
    fireEvent.click(screen.getByRole("button", { name: "Retry finance" }));
    expect(refetch).toHaveBeenCalledOnce();
  });
  it("shows area total, contribution, supervisors, and sort callback in detail", () => {
    const financePage = page({ detailAreaId: "area-1" });
    render(<ManagerFinancePanels page={financePage} />);

    expect(screen.getByTestId("finance-total")).toHaveTextContent("Total Area Satu: 12000 · 70% dari cakupan proyek");
    expect(screen.getByText("Dicatat oleh: Budi")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Transaksi Area/ })).toHaveTextContent("2");
    fireEvent.click(screen.getByRole("button", { name: "Sort from newest" }));
    expect(financePage.change).toHaveBeenCalledWith({ sortBy: "highest" });
  });

  it("uses area fallbacks, shows no-supervisor copy, and retries detail errors", () => {
    const refetch = vi.fn();
    const financePage = page({
      detailAreaId: "missing-area",
      context: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined } as never,
      projectSummary: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined, refetch: vi.fn() } as never,
      summary: { isLoading: false, isFetching: false, isError: false, error: null, data: data({ areaBreakdown: [{ ...data().areaBreakdown[0]!, supervisors: [] }] }), refetch } as never,
    });
    const view = render(<ManagerFinancePanels page={financePage} />);

    expect(screen.getByTestId("finance-total")).toHaveTextContent("Total Area: 12000");
    expect(screen.getByText("Tidak ada pengeluaran tercatat pada minggu ini.")).toBeInTheDocument();

    view.rerender(<ManagerFinancePanels page={page({
      detailAreaId: "missing-area",
      context: { isLoading: false, isFetching: false, isError: false, error: null, data: undefined } as never,
      projectSummary: { isLoading: false, isFetching: false, isError: false, error: null, data: data({ areaBreakdown: [] }), refetch: vi.fn() } as never,
    })} />);
    expect(screen.getByTestId("finance-total")).toHaveTextContent("Total Area: 12000 · 0% dari cakupan proyek");

    const errorPage = page({ detailAreaId: "area-1", summary: { isLoading: false, isFetching: false, isError: true, error: new Error("Area summary failed"), data: undefined, refetch } as never });
    view.rerender(<ManagerFinancePanels page={errorPage} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Area summary failed");
    fireEvent.click(screen.getByRole("button", { name: "Retry finance" }));
    expect(refetch).toHaveBeenCalledOnce();
    view.unmount();
  });
});
