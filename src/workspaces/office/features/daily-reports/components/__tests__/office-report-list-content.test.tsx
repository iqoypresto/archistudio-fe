// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PaginatedReportsResponse } from "@/workspaces/office/features/daily-reports/types/report.types";
import type { DailyReportListItem, ListReportsQuery } from "@/workspaces/office/features/daily-reports/types/report.types";
import { OfficeReportListContent } from "../OfficeReportListContent";

const mocks = vi.hoisted(() => ({
  useReportsQuery: vi.fn(),
  routerReplace: vi.fn(),
  pathname: "/office/reports",
  searchParams: new URLSearchParams(),
  role: "OWNER",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.routerReplace }),
  usePathname: () => mocks.pathname,
  useSearchParams: () => mocks.searchParams,
}));

vi.mock("@/core/auth/auth.store", () => ({
  useAuthStore: (selector: (state: { user: { role: string } | null }) => unknown) =>
    selector({ user: mocks.role ? { role: mocks.role } : null }),
}));

vi.mock("@/workspaces/office/features/daily-reports/hooks/report.hooks", () => ({
  useOfficeReportsQuery: mocks.useReportsQuery,
}));

vi.mock("@/shared/components/ui/PageInfoDialog", () => ({
  PageInfoDialog: ({ title }: { title: string }) => <button type="button">{title}</button>,
}));

vi.mock("@/workspaces/office/features/daily-reports/components/OfficeReportFilters", () => ({
  OfficeReportFilters: ({ filters, onChange, onReset }: {
    filters: ListReportsQuery;
    onChange: (patch: Partial<ListReportsQuery>) => void;
    onReset: () => void;
  }) => (
    <nav aria-label="Report filters">
      <output aria-label="Current filter query">{JSON.stringify(filters)}</output>
      <button type="button" onClick={() => onChange({ search: "updated query", projectId: "project-1" })}>Change filters</button>
      <button type="button" onClick={onReset}>Reset all filters</button>
    </nav>
  ),
}));

vi.mock("@/workspaces/office/features/daily-reports/components/OfficeReportTable", () => ({
  OfficeReportTable: ({ data, meta, onPageChange, onPageSizeChange, isUpdating }: {
    data: DailyReportListItem[];
    meta: { page: number; totalPages: number };
    onPageChange: (page: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    isUpdating: boolean;
  }) => (
    <div aria-label="Report table" aria-busy={isUpdating}>
      <p>{data.length} report rows</p>
      <p>Page {meta.page} of {meta.totalPages}</p>
      {data.map((item) => <a key={item.id} href={`/office/reports/${item.id}`}>{item.reportNumber}</a>)}
      <button type="button" onClick={() => onPageChange(3)}>Next page</button>
      <button type="button" onClick={() => onPageSizeChange?.(40)}>Use 40 rows</button>
    </div>
  ),
}));

vi.mock("@/workspaces/office/features/dashboard/components/PdfExportDialog", () => ({
  PdfExportDialog: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => isOpen ? (
    <div role="dialog" aria-label="PDF export dialog">
      <button type="button" onClick={onClose}>Close PDF export</button>
    </div>
  ) : null,
}));

const report: DailyReportListItem = {
  id: "report-1",
  reportNumber: "RPT-2026-001",
  reportDate: "2026-12-21",
  reportType: "WORK",
  status: "SUBMITTED",
  archivedAt: null,
  isLate: false,
  lateLabel: null,
  submittedAt: "2026-12-21T09:00:00.000Z",
  signedByName: null,
  signedByTitle: null,
  photoCount: 2,
  area: { id: "area-1", code: "A-01", name: "Area Barat" },
  project: { id: "project-1", code: "PRJ-01", name: "Gedung Utama", timezone: "Asia/Jakarta" },
  supervisor: { id: "supervisor-1", name: "Bima", jobTitle: "Supervisor", role: "SUPERVISOR" },
};

function response(data: DailyReportListItem[] = [report], overrides: Record<string, unknown> = {}): PaginatedReportsResponse | Record<string, unknown> {
  return {
    success: true,
    message: "ok",
    data,
    meta: { page: 1, pageSize: 20, totalItems: data.length, totalPages: 3, hasNextPage: true, hasPreviousPage: false },
    ...overrides,
  };
}

function setSearchParams(value = "") {
  mocks.searchParams = new URLSearchParams(value);
}

function lastFilters(): ListReportsQuery | undefined {
  return mocks.useReportsQuery.mock.calls.at(-1)?.[0] as ListReportsQuery | undefined;
}

function lastRoute(): string | undefined {
  return mocks.routerReplace.mock.calls.at(-1)?.[0] as string | undefined;
}

function routeParams() {
  const route = lastRoute();
  return new URLSearchParams(route?.split("?")[1] ?? "");
}

describe("OfficeReportListContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.pathname = "/office/reports";
    mocks.role = "OWNER";
    setSearchParams();
    mocks.useReportsQuery.mockReturnValue({
      data: response(),
      isLoading: false,
      isFetching: false,
      isPlaceholderData: false,
      isError: false,
      error: undefined,
      refetch: vi.fn(),
    });
  });

  it("shows loading and the daily PDF export control for an office role", () => {
    mocks.useReportsQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: true,
      isPlaceholderData: false,
      isError: false,
      refetch: vi.fn(),
    });
    render(<OfficeReportListContent />);

    expect(screen.getByRole("heading", { name: "Laporan Harian" })).toBeInTheDocument();
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export Rekap Harian Proyek" })).toBeInTheDocument();
  });

  it("shows an error and calls retry", () => {
    const refetch = vi.fn();
    mocks.useReportsQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isPlaceholderData: false,
      isError: true,
      error: new Error("Reports service unavailable"),
      refetch,
    });
    render(<OfficeReportListContent />);

    expect(screen.getByRole("alert")).toHaveTextContent("Reports service unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("distinguishes an unfiltered empty result from an empty filtered result and resets the URL", () => {
    mocks.useReportsQuery.mockReturnValue({
      data: response([]), isLoading: false, isFetching: false, isPlaceholderData: false, isError: false, refetch: vi.fn(),
    });
    const { rerender } = render(<OfficeReportListContent />);
    expect(screen.getByRole("heading", { name: "Belum ada laporan harian" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset Filter" })).not.toBeInTheDocument();

    setSearchParams("search=miss");
    rerender(<OfficeReportListContent />);
    expect(screen.getByRole("heading", { name: "Tidak ada laporan yang cocok dengan filter" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(lastRoute()).toBe("/office/reports");
    expect(mocks.routerReplace).toHaveBeenLastCalledWith("/office/reports", { scroll: false });
  });

  it("renders report rows, forwards pagination and page-size changes, and updates filters in the URL", () => {
    setSearchParams("projectId=project-1&reportType=WORK&page=2");
    render(<OfficeReportListContent />);

    expect(lastFilters()).toMatchObject({ projectId: "project-1", reportType: "WORK", page: 2, pageSize: 20 });
    expect(screen.getByText("RPT-2026-001")).toHaveAttribute("href", "/office/reports/report-1");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(routeParams().get("page")).toBe("3");
    expect(routeParams().get("projectId")).toBe("project-1");
    fireEvent.click(screen.getByRole("button", { name: "Use 40 rows" }));
    expect(routeParams().get("page")).toBeNull();
    expect(routeParams().get("pageSize")).toBe("40");
    expect(routeParams().get("reportType")).toBe("WORK");

    fireEvent.click(screen.getByRole("button", { name: "Change filters" }));
    expect(routeParams().get("page")).toBeNull();
    expect(routeParams().get("search")).toBe("updated query");
    expect(routeParams().get("projectId")).toBe("project-1");
  });

  it("cleans legacy view parameters and keeps export preview open until its close callback", () => {
    setSearchParams("view=archived&archiveState=archived&projectId=project-1");
    const { rerender } = render(<OfficeReportListContent />);
    expect(mocks.routerReplace).toHaveBeenCalledWith("/office/reports?projectId=project-1", { scroll: false });

    fireEvent.click(screen.getByRole("button", { name: "Export Rekap Harian Proyek" }));
    expect(screen.getByRole("dialog", { name: "PDF export dialog" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close PDF export" }));
    expect(screen.queryByRole("dialog", { name: "PDF export dialog" })).not.toBeInTheDocument();

    mocks.role = "SUPERVISOR";
    rerender(<OfficeReportListContent />);
    expect(screen.queryByRole("button", { name: "Export Rekap Harian Proyek" })).not.toBeInTheDocument();
  });

  it("marks cached results busy during a placeholder refresh", () => {
    mocks.useReportsQuery.mockReturnValue({
      data: response(),
      isLoading: false,
      isFetching: true,
      isPlaceholderData: true,
      isError: false,
      refetch: vi.fn(),
    });
    render(<OfficeReportListContent />);

    expect(screen.getByText(/Memperbarui hasil\. Hasil sebelumnya masih ditampilkan/)).toBeInTheDocument();
    const table = screen.getByLabelText("Report table");
    expect(table).toHaveAttribute("aria-busy", "true");
    expect(table.parentElement).toHaveAttribute("inert");
  });
});
