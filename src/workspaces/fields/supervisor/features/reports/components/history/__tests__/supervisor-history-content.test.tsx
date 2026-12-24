// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SupervisorHistoryContent } from "../SupervisorHistoryContent";
import type { SupervisorHistoryFilters } from "../supervisor-history.types";
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorMainMenu", () => ({ SupervisorMainMenu: () => null }));
const query = vi.hoisted(() => vi.fn());
vi.mock("../../../hooks/use-supervisor-reports", () => ({ useMyReportHistoryQuery: (filters: unknown) => { query(filters); return {}; } }));
vi.mock("../SupervisorHistoryControls", () => ({ SupervisorHistoryControls: ({ search, onSearchChange, onApplyFilters }: { search: string; onSearchChange: (value: string) => void; onApplyFilters: (filters: SupervisorHistoryFilters) => void }) => <><input aria-label="Search history" value={search} onChange={event => onSearchChange(event.target.value)} /><button onClick={() => onApplyFilters({ dateFrom: "2026-01-01", dateTo: "2026-01-31", sortOrder: "asc" })}>Apply dates</button></> }));
vi.mock("../SupervisorHistoryResults", () => ({ SupervisorHistoryResults: ({ onPageChange, onClearFilters }: { onPageChange: (page: number) => void; onClearFilters: () => void }) => <><button onClick={() => onPageChange(3)}>Page three</button><button onClick={onClearFilters}>Clear filters</button></> }));
describe("Supervisor history search orchestration", () => {
  afterEach(() => vi.useRealTimers());
  it("debounces searches and resets pagination when search or date filters change", () => {
    vi.useFakeTimers(); render(<SupervisorHistoryContent />);
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ scope: "own", page: 1, search: undefined, sortOrder: "desc" }));
    fireEvent.click(screen.getByText("Page three")); expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3 }));
    fireEvent.change(screen.getByLabelText("Search history"), { target: { value: "  Tower  " } });
    act(() => vi.advanceTimersByTime(299)); expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 3, search: undefined }));
    act(() => vi.advanceTimersByTime(1)); expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: "Tower" }));
    fireEvent.click(screen.getByText("Page three")); fireEvent.click(screen.getByText("Apply dates"));
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, dateFrom: "2026-01-01", dateTo: "2026-01-31", sortOrder: "asc" }));
    fireEvent.click(screen.getByText("Clear filters"));
    expect(screen.getByLabelText("Search history")).toHaveValue("");
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, search: undefined, dateFrom: undefined, dateTo: undefined, sortOrder: "desc" }));
  });
  it("cancels stale debounce timers when the user types again or unmounts", () => {
    vi.useFakeTimers(); const view = render(<SupervisorHistoryContent />);
    fireEvent.change(screen.getByLabelText("Search history"), { target: { value: "old" } });
    fireEvent.change(screen.getByLabelText("Search history"), { target: { value: "latest" } });
    act(() => vi.advanceTimersByTime(300)); expect(query).toHaveBeenLastCalledWith(expect.objectContaining({ search: "latest" }));
    fireEvent.change(screen.getByLabelText("Search history"), { target: { value: "pending" } });
    view.unmount(); const calls = query.mock.calls.length;
    act(() => vi.runAllTimers()); expect(query).toHaveBeenCalledTimes(calls);
  });
});
