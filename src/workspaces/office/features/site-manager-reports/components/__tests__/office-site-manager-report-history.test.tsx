// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import type { OfficeSiteManagerReportFilters as FilterState } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { OfficeSiteManagerReportHistory } from "../OfficeSiteManagerReportHistory";

const mocks = vi.hoisted(() => ({
  useHistoryQuery: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.ComponentProps<"a"> & { href: string }) => <a href={href} {...props}>{children}</a>,
}));

vi.mock("@/workspaces/office/features/site-manager-reports/hooks/site-manager-report.hooks", () => ({
  useOfficeSiteManagerReportHistoryQuery: mocks.useHistoryQuery,
}));

vi.mock("../OfficeSiteManagerReportFilters", () => ({
  OfficeSiteManagerReportFilters: ({
    projectId,
    type,
    dateFrom,
    dateTo,
    onProjectChange,
    onTypeChange,
    onApplyDateRange,
    onReset,
  }: {
    projectId?: string;
    type?: "WEEKLY" | "URGENT";
    dateFrom?: string;
    dateTo?: string;
    onProjectChange: (value?: string) => void;
    onTypeChange: (value?: "WEEKLY" | "URGENT") => void;
    onApplyDateRange: (range: { dateFrom?: string; dateTo?: string }) => void;
    onReset: () => void;
  }) => (
    <nav aria-label="Test filters">
      <output aria-label="Applied filters">{projectId ?? "all"}|{type ?? "all"}|{dateFrom ?? "none"}|{dateTo ?? "none"}</output>
      <button type="button" onClick={() => onProjectChange("project-1")}>Pick project</button>
      <button type="button" onClick={() => onTypeChange("URGENT")}>Pick urgent type</button>
      <button type="button" onClick={() => onApplyDateRange({ dateFrom: "2026-12-01", dateTo: "2026-12-05" })}>Pick date range</button>
      <button type="button" onClick={onReset}>Reset mock filters</button>
    </nav>
  ),
}));

const reportItems: SiteManagerReportListItem[] = [
  {
    id: "report-weekly",
    type: "WEEKLY",
    periodLabel: "1–7 Desember 2026",
    submittedAt: "2026-12-07T08:30:00.000Z",
    submittedAtLabel: "07 Des 2026, 15.30 WIB",
    late: true,
    preview: "Progres minggu ini berjalan sesuai rencana.",
    photoCount: 2,
    area: { id: "area-1", code: "A-01", name: "Area Barat", project: { id: "project-1", code: "PRJ-01", name: "Gedung Utama" } },
    author: { id: "manager-1", name: "Rani" },
    bodyBlocks: [{ type: "paragraph", text: "Laporan mingguan." }],
  },
  {
    id: "report-urgent",
    type: "URGENT",
    eventDate: "2026-12-08",
    periodLabel: "8 Desember 2026",
    submittedAt: "2026-12-08T03:00:00.000Z",
    project: { id: "project-2", code: "PRJ-02", name: "Gudang Barat" },
    area: { id: "area-2", code: "B-01", name: "Area Timur", project: { id: "project-2", code: "PRJ-02", name: "Gudang Barat" } },
    bodyBlocks: [{ type: "bullet", text: "Ada hambatan akses alat." }],
    photos: [{ storedFileId: "photo-1", contentPath: "/photo.jpg", caption: "Akses", position: 0 }],
  },
];

function response(data: SiteManagerReportListItem[] = reportItems, overrides: Record<string, unknown> = {}) {
  return {
    data: {
      data,
      meta: { page: 1, pageSize: 20, totalItems: data.length, totalPages: 3, hasNextPage: true, hasPreviousPage: false },
    },
    isLoading: false,
    isError: false,
    isFetching: false,
    isPlaceholderData: false,
    refetch: vi.fn(),
    ...overrides,
  };
}

function lastFilters(): FilterState | undefined {
  return mocks.useHistoryQuery.mock.calls.at(-1)?.[0] as FilterState | undefined;
}

describe("OfficeSiteManagerReportHistory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useHistoryQuery.mockReturnValue(response());
  });

  it("renders weekly and urgent reports with detail links and optional metadata", () => {
    render(<OfficeSiteManagerReportHistory />);

    expect(screen.getByRole("heading", { name: "PRJ-01 · Gedung Utama — Area Barat" })).toBeInTheDocument();
    expect(screen.getByText("Rutin Mingguan")).toBeInTheDocument();
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
    expect(screen.getByText("Rani")).toBeInTheDocument();
    expect(screen.getByText("Pekan 1–7 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("2 foto")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "PRJ-02 · Gudang Barat — Area Timur" })).toBeInTheDocument();
    expect(screen.getByText("Mendesak")).toBeInTheDocument();
    expect(screen.getByText("Kejadian 8 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("1 foto")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Lihat Detail" })[0]).toHaveAttribute("href", "/office/site-manager-reports/report-weekly");
  });

  it("shows the unfiltered empty state without a reset action", () => {
    mocks.useHistoryQuery.mockReturnValue(response([]));
    render(<OfficeSiteManagerReportHistory />);

    expect(screen.getByRole("heading", { name: "Belum ada laporan terkirim" })).toBeInTheDocument();
    expect(screen.getByText("Laporan rutin dan mendesak yang sudah dikirim akan muncul di sini.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset Filter" })).not.toBeInTheDocument();
  });

  it("updates query filters and returns to the first page when a filter changes", () => {
    render(<OfficeSiteManagerReportHistory />);
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(lastFilters()).toMatchObject({ page: 2, pageSize: 20 });

    fireEvent.click(screen.getByRole("button", { name: "Pick project" }));
    expect(lastFilters()).toMatchObject({ projectId: "project-1", page: 1, pageSize: 20 });
    fireEvent.click(screen.getByRole("button", { name: "Pick urgent type" }));
    expect(lastFilters()).toMatchObject({ projectId: "project-1", type: "URGENT", page: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Pick date range" }));
    expect(lastFilters()).toMatchObject({ dateFrom: "2026-12-01", dateTo: "2026-12-05", page: 1 });
    expect(screen.getByLabelText("Applied filters")).toHaveTextContent("project-1|URGENT|2026-12-01|2026-12-05");
  });

  it("clears filters from the filtered empty state and resets pagination", () => {
    mocks.useHistoryQuery.mockImplementation((filters: FilterState) => response(filters.projectId ? [] : reportItems));
    render(<OfficeSiteManagerReportHistory />);
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(lastFilters()?.page).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Pick project" }));

    expect(screen.getByRole("heading", { name: "Tidak ada laporan yang cocok" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset Filter" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset Filter" }));

    expect(lastFilters()).toMatchObject({ page: 1, pageSize: 20 });
    expect(lastFilters()?.projectId).toBeUndefined();
    expect(screen.getByLabelText("Applied filters")).toHaveTextContent("all|all|none|none");
  });

  it("supports pagination boundaries and hides pagination for a single page", () => {
    const view = render(<OfficeSiteManagerReportHistory />);
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
    expect(screen.getByText("Hal 1 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(screen.getByText("Hal 2 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sebelumnya" })).toBeEnabled();

    mocks.useHistoryQuery.mockReturnValue(response(reportItems, {
      data: { data: reportItems, meta: { page: 2, pageSize: 20, totalItems: 2, totalPages: 2, hasNextPage: false, hasPreviousPage: true } },
    }));
    view.rerender(<OfficeSiteManagerReportHistory />);
    expect(screen.getByText("Hal 2 / 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();

    mocks.useHistoryQuery.mockReturnValue(response(reportItems, {
      data: { data: reportItems, meta: { page: 1, pageSize: 20, totalItems: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false } },
    }));
    view.rerender(<OfficeSiteManagerReportHistory />);
    expect(screen.queryByText(/Hal \d+ \/ \d+/)).not.toBeInTheDocument();
  });

  it("renders initial loading, retries a request error, and retains cached data for a refresh error", () => {
    const refetch = vi.fn();
    const initial = response([], { data: undefined, isLoading: true, refetch });
    mocks.useHistoryQuery.mockReturnValue(initial);
    const view = render(<OfficeSiteManagerReportHistory />);
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();

    mocks.useHistoryQuery.mockReturnValue(response([], { data: undefined, isError: true, error: new Error("Reports unavailable"), refetch }));
    view.rerender(<OfficeSiteManagerReportHistory />);
    expect(screen.getByRole("alert")).toHaveTextContent("Reports unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();

    mocks.useHistoryQuery.mockReturnValue(response([reportItems[0]!], {
      isError: true,
      isFetching: false,
      error: new Error("Temporary refresh error"),
    }));
    view.rerender(<OfficeSiteManagerReportHistory />);
    expect(screen.getByText(/Pembaruan gagal\. Menampilkan data terakhir pada pilihan ini\./)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "PRJ-01 · Gedung Utama — Area Barat" })).toBeInTheDocument();
  });
});
