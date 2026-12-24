// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { SiteManagerReportHistory } from "../SiteManagerReportHistory";

const report = { id: "report-1", type: "WEEKLY", bodyBlocks: [], area: { name: "Area Barat" } } as unknown as SiteManagerReportListItem;
const state = vi.hoisted(() => ({
  query: { data: null as { data: SiteManagerReportListItem[]; meta: { page: number; pageSize: number; totalItems: number; totalPages: number; hasNextPage: boolean; hasPreviousPage: boolean } } | null, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
  getHistory: vi.fn(),
  onPage: vi.fn(),
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks", () => ({ useSiteManagerReportHistoryQuery: (...args: unknown[]) => { state.getHistory(...args); return state.query; } }));
vi.mock("../ManagerHistoryCard", () => ({ ManagerHistoryCard: ({ item, detailBaseHref }: { item: { id: string }; detailBaseHref: string }) => <div>{detailBaseHref}/{item.id}</div> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerPagination", () => ({ ManagerPagination: ({ page, onPage, label }: { page: number; onPage: (page: number) => void; label: string }) => <button aria-label={label} onClick={() => onPage(page + 1)}>Next page</button> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ data, isLoading, isError, onRetry, isEmpty, children, emptyTitle, emptyDescription }: { data?: SiteManagerReportListItem[]; isLoading: boolean; isError: boolean; onRetry: () => void; isEmpty?: (items: SiteManagerReportListItem[]) => boolean; children: (items: SiteManagerReportListItem[]) => ReactNode; emptyTitle: string; emptyDescription: string }) => isLoading ? <p role="status">Loading history</p> : isError ? <div role="alert"><p>History failed</p><button onClick={onRetry}>Retry history</button></div> : !data || (isEmpty?.(data) ?? false) ? <div><h2>{emptyTitle}</h2><p>{emptyDescription}</p></div> : children(data),
}));

const meta = (overrides: Partial<NonNullable<typeof state.query.data>['meta']> = {}) => ({ page: 1, pageSize: 20, totalItems: 1, totalPages: 2, hasNextPage: true, hasPreviousPage: false, ...overrides });

describe("SiteManagerReportHistory", () => {
  beforeEach(() => {
    state.query = { data: { data: [report], meta: meta() }, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn() };
    state.getHistory.mockClear();
    state.onPage.mockReset();
  });

  it("uses a local field page and links reports to their field detail", () => {
    render(<SiteManagerReportHistory />);
    expect(screen.getByRole("list", { name: "Riwayat laporan terkirim" })).toBeInTheDocument();
    expect(screen.getByText("/fields/site-manager/reports/report-1")).toBeInTheDocument();
    expect(state.getHistory).toHaveBeenCalledWith(1, 20, "fields/site-manager", {});
    fireEvent.click(screen.getByRole("button", { name: "Halaman riwayat laporan" }));
    expect(state.getHistory).toHaveBeenLastCalledWith(2, 20, "fields/site-manager", {});
  });

  it("uses controlled Office pagination and Office detail links", () => {
    state.query.data = { data: [report], meta: meta({ page: 2, hasPreviousPage: true, hasNextPage: false }) };
    render(<SiteManagerReportHistory surface="office" filters={{ projectId: "project-1" }} currentPage={2} onPage={state.onPage} />);
    expect(screen.getByText("/office/site-manager-reports/report-1")).toBeInTheDocument();
    expect(screen.getByText("Hal 2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(state.onPage).toHaveBeenCalledWith(1);
    expect(state.getHistory).toHaveBeenCalledWith(2, 20, "office", { projectId: "project-1" });
  });

  it("shows loading, empty and failed states and retries errors", () => {
    state.query.isLoading = true;
    const { rerender } = render(<SiteManagerReportHistory />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading history");
    state.query.isLoading = false;
    state.query.data = { data: [], meta: meta({ totalItems: 0, totalPages: 0, hasNextPage: false }) };
    rerender(<SiteManagerReportHistory />);
    expect(screen.getByRole("heading", { name: "Belum ada laporan terkirim" })).toBeInTheDocument();
    state.query.isError = true;
    rerender(<SiteManagerReportHistory />);
    fireEvent.click(screen.getByRole("button", { name: "Retry history" }));
    expect(state.query.refetch).toHaveBeenCalledOnce();
  });
});
