// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaginatedReportsResponse } from "../../types/sm-supervisor-report.types";
import { SupervisorReportList } from "../SupervisorReportList";

const state = vi.hoisted(() => ({
  search: "",
  push: vi.fn(),
  areas: { data: undefined as { areas: Array<{ area: { id: string; code: string; name: string } }> } | undefined, isLoading: false, isError: false, refetch: vi.fn() },
  history: { data: null as { data: PaginatedReportsResponse["data"]; meta: PaginatedReportsResponse["meta"] } | null, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null as Error | null, refetch: vi.fn() },
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/fields/site-manager/supervisor-reports", useRouter: () => ({ push: state.push }), useSearchParams: () => new URLSearchParams(state.search) }));
vi.mock("@/workspaces/fields/site-manager/features/supervisor-reports/hooks/sm-supervisor-report.hooks", () => ({ useMyReportHistoryQuery: vi.fn(() => state.history) }));
vi.mock("@/workspaces/fields/site-manager/features/home/hooks/use-site-manager-bootstrap", () => ({ useSiteManagerBootstrapQuery: () => state.areas }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerHeader", () => ({ ManagerHeader: ({ title, footer }: { title: string; footer: ReactNode }) => <header><h1>{title}</h1>{footer}</header> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ data, isLoading, isError, onRetry, children, isEmpty, emptyAction, emptyTitle, emptyDescription }: { data?: unknown[]; isLoading: boolean; isError: boolean; onRetry: () => void; children: (items: unknown[]) => ReactNode; isEmpty?: (items: unknown[]) => boolean; emptyAction?: ReactNode; emptyTitle: string; emptyDescription: string }) => {
    if (isLoading) return <p role="status">Loading list</p>;
    if (isError) return <div role="alert"><p>{emptyDescription}</p><button onClick={onRetry}>Retry list</button></div>;
    if (!data || (isEmpty?.(data) ?? false)) return <div><h2>{emptyTitle}</h2><p>{emptyDescription}</p>{emptyAction}</div>;
    return <>{children(data)}</>;
  },
}));
vi.mock("@/shared/components/ui/button", () => ({ Button: ({ children, onClick, ...props }: { children: ReactNode; onClick?: () => void }) => <button onClick={onClick} {...props}>{children}</button> }));
vi.mock("../ManagerSupervisorFilters", () => ({ ManagerSupervisorFilters: ({ areas, onChange }: { areas: unknown[]; onChange: (values: Record<string, string | undefined>) => void }) => <><button data-area-count={areas.length} onClick={() => onChange({ areaId: "area-2" })}>Apply area</button><button onClick={() => onChange({ areaId: undefined })}>Clear area</button></> }));
vi.mock("../ManagerSupervisorCard", () => ({ ManagerSupervisorCard: ({ report }: { report: { id: string } }) => <span>Card {report.id}</span> }));
vi.mock("../ManagerSupervisorPagination", () => ({ ManagerSupervisorPagination: ({ navigate, href }: { navigate: (page: number) => void; href: (page: number) => string }) => <button onClick={() => navigate(3)}>{href(3)}</button> }));

const item = (id: string, reportDate: string): PaginatedReportsResponse["data"][number] => ({
  archivedAt: null, id, reportNumber: id, reportDate, reportType: "WORK", status: "SUBMITTED", isLate: false, lateLabel: null,
  submittedAt: null, signedByName: null, signedByTitle: null, photoCount: 0,
  area: { id: "area-1", code: "A-1", name: "Area Barat" }, project: { id: "project-1", code: "P-1", name: "Proyek Satu", timezone: "Asia/Jakarta" },
  supervisor: { id: "supervisor-1", name: "Ari", jobTitle: "Supervisor" },
});
const meta = { page: 2, pageSize: 20, totalItems: 2, totalPages: 2, hasNextPage: false, hasPreviousPage: true };

describe("SupervisorReportList", () => {
  beforeEach(() => {
    state.search = "";
    state.push.mockReset();
    state.areas = { data: { areas: [] }, isLoading: false, isError: false, refetch: vi.fn() };
    state.history = { data: null, isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn() };
  });

  it("groups reports by date, deduplicates area choices and updates URL filters and page", () => {
    state.search = "areaId=area-1&reportDate=2026-12-23&page=2";
    state.areas.data!.areas = [{ area: { id: "area-1", code: "A-1", name: "Area Barat" } }, { area: { id: "area-1", code: "A-1", name: "Area Barat" } }];
    state.history.data = { data: [item("report-1", "2026-12-23"), item("report-2", "2026-12-23"), item("report-3", "2026-12-22")], meta };
    render(<SupervisorReportList />);

    expect(screen.getByRole("heading", { name: "Laporan Supervisor" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply area" })).toHaveAttribute("data-area-count", "1");
    expect(screen.getByText("Card report-1")).toBeInTheDocument();
    expect(screen.getByText("Card report-2")).toBeInTheDocument();
    expect(screen.getByText("Card report-3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Apply area" }));
    expect(state.push).toHaveBeenCalledWith("/fields/site-manager/supervisor-reports?areaId=area-2&reportDate=2026-12-23");
    fireEvent.click(screen.getByRole("button", { name: "Clear area" }));
    expect(state.push).toHaveBeenLastCalledWith("/fields/site-manager/supervisor-reports?reportDate=2026-12-23");
    fireEvent.click(screen.getByRole("button", { name: /page=3/ }));
    expect(state.push).toHaveBeenLastCalledWith("/fields/site-manager/supervisor-reports?areaId=area-1&reportDate=2026-12-23&page=3");
  });

  it("shows area and list errors with retry actions", () => {
    state.areas.isError = true;
    state.history.isError = true;
    state.history.error = new Error("Network error");
    render(<SupervisorReportList />);
    expect(screen.getByText(/Filter area belum dapat dimuat/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(state.areas.refetch).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Retry list" }));
    expect(state.history.refetch).toHaveBeenCalledOnce();
  });

  it("provides a route back to the first page when filters return no reports", () => {
    state.search = "page=2&reportDate=2026-12-23";
    state.history.data = { data: [], meta };
    render(<SupervisorReportList />);
    expect(screen.getByRole("heading", { name: "Belum ada laporan Supervisor" })).toBeInTheDocument();
    expect(screen.getByText("Tidak ada laporan yang sesuai dengan filter. Coba pilih area atau tanggal lain.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Halaman Pertama" }));
    expect(state.push).toHaveBeenCalledWith("/fields/site-manager/supervisor-reports?page=1&reportDate=2026-12-23");
  });

  it("uses page one and the general empty message when the page query is invalid", () => {
    state.search = "page=0";
    state.areas.data = undefined;
    state.history.data = { data: [], meta: { ...meta, page: 1 } };
    render(<SupervisorReportList />);
    expect(screen.getByText("Laporan Supervisor dari area kelolaan Anda akan muncul di sini.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Kembali ke Halaman Pertama" })).not.toBeInTheDocument();
  });

  it("shows loading without pagination while history is pending", () => {
    state.history.isLoading = true;
    render(<SupervisorReportList />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading list");
    expect(screen.queryByRole("button", { name: /page=3/ })).not.toBeInTheDocument();
  });
});
