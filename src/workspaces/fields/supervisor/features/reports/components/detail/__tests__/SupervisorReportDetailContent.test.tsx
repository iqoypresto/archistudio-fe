// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import type { DailyReportDetail } from "../../../types/report.types";
import { useReportDetailQuery } from "../../../hooks/use-supervisor-reports";
import { SupervisorReportDetailContent } from "../SupervisorReportDetailContent";

vi.mock("../../../hooks/use-supervisor-reports", () => ({ useReportDetailQuery: vi.fn() }));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorAsyncStateView", () => ({
  SupervisorAsyncStateView: ({ data, children, isError, error, onRetry, isLoading, loadingFallback, emptyTitle }: {
    data?: DailyReportDetail;
    children: (value: DailyReportDetail) => ReactNode;
    isError: boolean;
    error?: unknown;
    onRetry: () => void;
    isLoading: boolean;
    loadingFallback?: ReactNode;
    emptyTitle: string;
  }) => (
    <div data-testid="async-state" data-error={isError}>
      {isLoading ? loadingFallback : data ? children(data) : <p>{emptyTitle}</p>}
      {isError && <p role="alert">{error instanceof Error ? error.message : String(error)}</p>}
      <button type="button" onClick={onRetry}>Coba ulang</button>
    </div>
  ),
}));

const detail: DailyReportDetail = {
  archivedAt: null,
  id: "report-1",
  reportNumber: "LAP-2025-001",
  reportDate: "2025-08-09",
  reportType: "NO_WORK",
  status: "SUBMITTED",
  isLate: false,
  lateLabel: null,
  submittedAt: null,
  signedByName: null,
  signedByTitle: null,
  photoCount: 0,
  area: { id: "area-1", code: "A1", name: "Area Utara" },
  project: { id: "project-1", code: "PRJ1", name: "Gedung Contoh", timezone: "Asia/Jakarta" },
  supervisor: { id: "supervisor-1", name: "Siti", jobTitle: "Supervisor" },
  progressText: null,
  obstaclesText: null,
  tomorrowPlanText: null,
  weather: null,
  workerCount: null,
  noWorkReason: "Hujan deras",
  photos: [],
};

function query(overrides: Record<string, unknown> = {}) {
  return {
    data: detail,
    error: null,
    isPlaceholderData: false,
    isFetching: false,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useReportDetailQuery>;
}

describe("SupervisorReportDetailContent", () => {
  beforeEach(() => vi.mocked(useReportDetailQuery).mockReset());

  it("requests the supervisor-scoped report and renders returned detail data", () => {
    vi.mocked(useReportDetailQuery).mockReturnValue(query());

    render(<SupervisorReportDetailContent reportId="report-1" backHref="/reports" />);

    expect(useReportDetailQuery).toHaveBeenCalledWith("report-1", "fields/supervisor");
    expect(screen.getByText("Area Utara")).toBeInTheDocument();
    expect(screen.getByText("Hujan deras")).toBeInTheDocument();
    expect(screen.getByTestId("async-state")).toHaveAttribute("data-error", "false");
  });

  it("passes through loading state with a detail skeleton", () => {
    vi.mocked(useReportDetailQuery).mockReturnValue(query({ data: undefined, isLoading: true }));

    render(<SupervisorReportDetailContent reportId="report-1" backHref="/reports" />);

    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "detail");
  });

  it.each([
    new ApiError("MISSING", "Tidak ada", 404),
    new ApiError("RESOURCE_NOT_FOUND", "Akses sudah ditutup", 403),
  ])("maps not-found API errors to the empty report state", (error) => {
    vi.mocked(useReportDetailQuery).mockReturnValue(query({ data: undefined, error, isError: true }));

    render(<SupervisorReportDetailContent reportId="missing" backHref="/reports" />);

    expect(screen.getByText("Laporan tidak ditemukan")).toBeInTheDocument();
    expect(screen.getByTestId("async-state")).toHaveAttribute("data-error", "false");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("passes other errors through and retries the detail query", () => {
    const error = new ApiError("NETWORK_ERROR", "Jaringan bermasalah", 0);
    const refetch = vi.fn();
    vi.mocked(useReportDetailQuery).mockReturnValue(query({ data: undefined, error, isError: true, refetch }));

    render(<SupervisorReportDetailContent reportId="report-1" backHref="/reports" />);

    expect(screen.getByTestId("async-state")).toHaveAttribute("data-error", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Jaringan bermasalah");
    fireEvent.click(screen.getByRole("button", { name: "Coba ulang" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("treats non-API errors as regular failures", () => {
    vi.mocked(useReportDetailQuery).mockReturnValue(query({ data: undefined, error: new Error("Unexpected"), isError: true }));

    render(<SupervisorReportDetailContent reportId="report-1" backHref="/reports" />);

    expect(screen.getByTestId("async-state")).toHaveAttribute("data-error", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Unexpected");
  });
});
