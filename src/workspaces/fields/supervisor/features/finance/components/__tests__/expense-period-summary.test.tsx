// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExpensePeriodPicker } from "../ExpensePeriodPicker";
import { ExpenseSummaryAndHistory } from "../ExpenseSummaryAndHistory";
import type { useExpenseNavigation } from "../../hooks/use-expense-navigation";
const state = vi.hoisted(() => ({
  periods: { data: undefined as unknown, isLoading: false, isError: false, isFetching: false, error: null as unknown, refetch: vi.fn() },
  summary: { data: undefined as unknown, isLoading: false, isError: false, isFetching: false, error: null as unknown, refetch: vi.fn() },
  list: { data: undefined as unknown, isLoading: false, isError: false, isFetching: false, error: null as unknown, refetch: vi.fn() },
  periodHook: vi.fn(), release: vi.fn(),
}));
vi.mock("../../hooks/expense.hooks", () => ({ useExpensePeriodsQuery: (...args: unknown[]) => { state.periodHook(...args); return state.periods; }, useExpenseListQuery: () => state.list, useExpenseSummaryQuery: () => state.summary }));
vi.mock("@/workspaces/fields/supervisor/hooks/use-supervisor-account-back", () => ({ useSupervisorAccountBack: () => state.release }));
const meta = { page: 1, pageSize: 10, totalItems: 20, totalPages: 2, hasNextPage: true, hasPreviousPage: false };
describe("Expense week browsing", () => {
  beforeEach(() => {
    for (const query of [state.periods, state.list, state.summary]) Object.assign(query, { data: undefined, isLoading: false, isError: false, isFetching: false, error: null });
    state.release.mockResolvedValue(undefined);
  });
  it("loads the period drawer only when open and selects a week after releasing its overlay", async () => {
    state.periods.data = { data: [{ weekStart: "2026-01-05", totalAmount: "10000" }], earliestWeek: null, meta };
    const select = vi.fn();
    render(<ExpensePeriodPicker projectId="p" areaId="a" week="2026-01-05" onSelect={select} />);
    expect(state.periodHook).toHaveBeenLastCalledWith("p", "a", 1, "", false);
    fireEvent.click(screen.getByRole("button", { name: "Pilih periode minggu" }));
    expect(state.periodHook).toHaveBeenLastCalledWith("p", "a", 1, "", true);
    const option = screen.getAllByRole("button").find(button => button.className.includes("spv-finance-period-option"))!;
    fireEvent.click(option);
    await waitFor(() => expect(select).toHaveBeenCalledWith("2026-01-05"));
    expect(state.release).toHaveBeenCalledOnce();
  });
  it("explains empty periods and forwards pagination", () => {
    state.periods.data = { data: [], earliestWeek: null, meta };
    const view = render(<ExpensePeriodPicker projectId="p" areaId="a" week="2026-01-05" onSelect={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pilih periode minggu" }));
    expect(screen.getByText("Tidak ada periode")).toBeVisible();
    state.periods.data = { data: [{ weekStart: "2026-01-05", totalAmount: "10000" }], earliestWeek: null, meta };
    view.rerender(<ExpensePeriodPicker projectId="p" areaId="a" week="2026-01-05" onSelect={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /berikut/i }));
    expect(state.periodHook).toHaveBeenLastCalledWith("p", "a", 2, "", true);
    fireEvent.click(screen.getByRole("button", { name: "Semua" }));
    expect(state.periodHook).toHaveBeenLastCalledWith("p", "a", 1, "", true);
  });
  it("offers month filters from the earliest available period and resets pagination", () => {
    state.periods.data = { data: [{ weekStart: "2026-01-05", totalAmount: "10000" }], earliestWeek: "2026-01-05", meta: { ...meta, page: 2 } };
    render(<ExpensePeriodPicker projectId="p" areaId="a" week="2026-01-05" onSelect={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pilih periode minggu" }));
    fireEvent.click(screen.getByRole("button", { name: /berikut/i }));
    fireEvent.click(screen.getByRole("button", { name: "Jan 2026" }));

    expect(state.periodHook).toHaveBeenLastCalledWith("p", "a", 1, "2026-01", true);
  });
  it("shows empty weekly history, create permission, current-week reset and query retry", () => {
    const setWeek = vi.fn();
    const navigation: ReturnType<typeof useExpenseNavigation> = { weekStart: "2000-01-03", page: 1, areaId: "a", setWeek, setArea: vi.fn(), setPage: vi.fn() };
    state.list.data = { data: [], meta }; state.summary.data = { totalAmount: "0", categories: [], weekStart: "2000-01-03", weekEnd: "2000-01-09", projectId: "p" };
    const context = { project: { id: "p", code: "P", name: "Tower" }, area: { id: "a", code: "A", name: "Lobby" } };
    const view = render(<ExpenseSummaryAndHistory context={context} navigation={navigation} canCreate />);
    expect(screen.getByText("Belum ada catatan pengeluaran untuk area dan minggu ini.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Catat Pengeluaran" })).toHaveAttribute("href", "/fields/supervisor/finance/new");
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Minggu Ini" })); expect(setWeek).toHaveBeenCalledOnce();
    Object.assign(state.summary, { data: undefined, isError: true, error: new Error("Summary offline") });
    view.rerender(<ExpenseSummaryAndHistory context={context} navigation={navigation} canCreate={false} />);
    expect(screen.queryByRole("link", { name: "Catat Pengeluaran" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /coba/i })); expect(state.summary.refetch).toHaveBeenCalledOnce();
  });
});
