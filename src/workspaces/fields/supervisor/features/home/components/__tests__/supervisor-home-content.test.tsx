// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupervisorHomeData } from "../../api/supervisor-home.api";
import { useSupervisorHomeQuery } from "@/workspaces/fields/supervisor/features/home/hooks/use-supervisor-home";
import { useMyReportHistoryQuery } from "@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports";
import { SupervisorHomeContent } from "../SupervisorHomeContent";

vi.mock("@/workspaces/fields/supervisor/features/home/hooks/use-supervisor-home", () => ({ useSupervisorHomeQuery: vi.fn() }));
vi.mock("@/workspaces/fields/supervisor/features/reports/hooks/use-supervisor-reports", () => ({ useMyReportHistoryQuery: vi.fn() }));
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorPageLayout", () => ({
  SupervisorPageLayout: ({ headerContent, children }: { headerContent: ReactNode; children: ReactNode }) => <div>{headerContent}{children}</div>,
}));
vi.mock("@/workspaces/fields/supervisor/components/SupervisorAsyncStateView", () => ({
  SupervisorAsyncStateView: ({ data, isLoading, isError, loadingFallback, children, onRetry }: {
    data?: SupervisorHomeData;
    isLoading: boolean;
    isError: boolean;
    loadingFallback?: ReactNode;
    children: (value: SupervisorHomeData) => ReactNode;
    onRetry: () => void;
  }) => isLoading ? loadingFallback : isError
    ? <button type="button" onClick={onRetry}>Retry home</button>
    : data ? children(data) : null,
}));
vi.mock("../SupervisorHomeHeader", () => ({ SupervisorHomeHeader: () => <h1>Beranda supervisor</h1> }));
vi.mock("../SupervisorHomeTaskCard", () => ({ SupervisorHomeTaskCard: ({ areas, retry }: { areas: unknown[]; retry: () => void }) => <><p data-testid="task-card">Tugas {areas.length}</p><button type="button" onClick={retry}>Retry tasks</button></> }));
vi.mock("../SupervisorHomeAssignmentSummary", () => ({
  SupervisorHomeAssignmentSummary: ({ counts, scopeLabel, onRetry }: { counts: { onTime: number | null; late: number | null; missing: number | null }; scopeLabel: string; onRetry: () => void }) => (
    <><p data-testid="assignment-summary">{scopeLabel}: {counts.onTime ?? "-"}/{counts.late ?? "-"}/{counts.missing ?? "-"}</p><button type="button" onClick={onRetry}>Retry summary</button></>
  ),
}));
vi.mock("../SupervisorHomeReportList", () => ({
  SupervisorHomeReportList: ({ reports, loading, failed, error, retry }: { reports?: unknown[]; loading: boolean; failed: boolean; error?: Error | null; retry: () => void }) => (
    <><p data-testid="report-list">Reports {reports?.length ?? "none"}; {loading ? "loading" : failed ? `failed ${error?.message ?? ""}` : "ready"}</p><button type="button" onClick={retry}>Retry reports</button></>
  ),
}));

function home(overrides: Partial<SupervisorHomeData> = {}): SupervisorHomeData {
  return {
    generatedAt: "2025-08-09T00:00:00.000Z",
    reportTasks: [] as unknown as SupervisorHomeData["reportTasks"],
    assignmentSummary: { onTime: 0, late: 0, missing: 0 },
    ...overrides,
  };
}
function query(overrides: Record<string, unknown> = {}) {
  return { data: home(), isPlaceholderData: false, isFetching: false, isLoading: false, isError: false, error: null, refetch: vi.fn(), ...overrides } as unknown as ReturnType<typeof useSupervisorHomeQuery>;
}
function reportsQuery(overrides: Record<string, unknown> = {}) {
  return { data: { data: [] }, isLoading: false, isError: false, error: null, isFetching: false, refetch: vi.fn(), ...overrides } as unknown as ReturnType<typeof useMyReportHistoryQuery>;
}

describe("SupervisorHomeContent", () => {
  beforeEach(() => {
    vi.mocked(useSupervisorHomeQuery).mockReset();
    vi.mocked(useMyReportHistoryQuery).mockReset();
  });

  it("renders tasks and report history while choosing multi-area scope", () => {
    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query({ data: home({
      reportTasks: [{ areaName: "Area A", projectName: "Project A" }, { areaName: "Area B", projectName: "Project B" }] as unknown as SupervisorHomeData["reportTasks"],
      assignmentSummary: { onTime: 3, late: 1, missing: 2 },
    }) }));
    vi.mocked(useMyReportHistoryQuery).mockReturnValue(reportsQuery({ data: { data: [{ id: "report-1" }, { id: "report-2" }] } }));

    render(<SupervisorHomeContent />);

    expect(screen.getByRole("heading", { name: "Beranda supervisor" })).toBeInTheDocument();
    expect(screen.getByTestId("task-card")).toHaveTextContent("Tugas 2");
    expect(screen.getByTestId("assignment-summary")).toHaveTextContent("2 area tugas aktif: 3/1/2");
    expect(screen.getByTestId("report-list")).toHaveTextContent("Reports 2; ready");
  });

  it.each([
    { tasks: [{ areaName: "Area Utara", projectName: "Gedung Contoh" }], scope: "Area Utara / Gedung Contoh: 0/2/0" },
    { tasks: [], scope: "Belum ada penugasan aktif: 0/2/0" },
  ])("uses a single-area or no-assignment scope label", ({ tasks, scope }) => {
    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query({ data: home({ reportTasks: tasks as unknown as SupervisorHomeData["reportTasks"], assignmentSummary: { onTime: 0, late: 2, missing: 0 } }) }));
    vi.mocked(useMyReportHistoryQuery).mockReturnValue(reportsQuery({ data: undefined, isLoading: true }));

    render(<SupervisorHomeContent />);

    expect(screen.getByTestId("assignment-summary")).toHaveTextContent(scope);
    expect(screen.getByTestId("report-list")).toHaveTextContent("Reports none; loading");
  });

  it("renders the home skeleton and retries failed home data", () => {
    const refetch = vi.fn();
    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query({ data: undefined, isLoading: true, refetch }));
    vi.mocked(useMyReportHistoryQuery).mockReturnValue(reportsQuery());
    const { rerender } = render(<SupervisorHomeContent />);
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "home-summary");

    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query({ data: undefined, isError: true, error: new Error("Gagal"), refetch }));
    rerender(<SupervisorHomeContent />);
    fireEvent.click(screen.getByRole("button", { name: "Retry home" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("passes a report history failure through while home data remains available", () => {
    const refetch = vi.fn();
    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query());
    vi.mocked(useMyReportHistoryQuery).mockReturnValue(reportsQuery({ data: undefined, isError: true, error: new Error("History unavailable"), refetch }));

    render(<SupervisorHomeContent />);

    expect(screen.getByTestId("report-list")).toHaveTextContent("Reports none; failed History unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Retry reports" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("routes task and assignment retry actions to the home query", () => {
    const refetch = vi.fn();
    vi.mocked(useSupervisorHomeQuery).mockReturnValue(query({ refetch }));
    vi.mocked(useMyReportHistoryQuery).mockReturnValue(reportsQuery());

    render(<SupervisorHomeContent />);
    fireEvent.click(screen.getByRole("button", { name: "Retry tasks" }));
    fireEvent.click(screen.getByRole("button", { name: "Retry summary" }));

    expect(refetch).toHaveBeenCalledTimes(2);
  });
});
