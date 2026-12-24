// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { DashboardSummaryResponse } from "@/workspaces/office/features/dashboard/types/dashboard.types";
import { DashboardContent } from "../DashboardContent";

const mocks = vi.hoisted(() => ({
  summary: vi.fn(),
  lateness: vi.fn(),
  maintenance: vi.fn(),
}));

vi.mock("@/workspaces/office/features/dashboard/hooks/dashboard.hooks", () => ({
  useDashboardSummary: mocks.summary,
  useSupervisorLateness: mocks.lateness,
}));
vi.mock("@/workspaces/office/features/dashboard/hooks/use-owner-maintenance", () => ({ useOwnerMaintenance: mocks.maintenance }));
vi.mock("@/shared/lib/formatters", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/shared/lib/formatters")>(),
  getTodayInJakarta: () => "2026-12-23",
}));

vi.mock("../DashboardFilterBar", () => ({
  DashboardFilterBar: ({ projectId, targetDate, onProjectChange, onTargetDateChange, onOpenExportDialog }: {
    projectId: string;
    targetDate: string;
    onProjectChange: (value: string) => void;
    onTargetDateChange: (value: string) => void;
    onOpenExportDialog: () => void;
  }) => (
    <div>
      <output aria-label="Dashboard filters">{projectId}|{targetDate}</output>
      <button type="button" onClick={() => onProjectChange("project-2")}>Set project</button>
      <button type="button" onClick={() => onTargetDateChange("2026-12-22")}>Set target date</button>
      <button type="button" onClick={onOpenExportDialog}>Open PDF export</button>
    </div>
  ),
}));
vi.mock("../DashboardPanelToolbars", () => ({
  DashboardAreaToolbar: ({ onSearchChange, onStatusFilterChange }: {
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: string) => void;
  }) => (
    <div>
      <button type="button" onClick={() => onSearchChange("north wing")}>Search areas</button>
      <button type="button" onClick={() => onStatusFilterChange("LATE")}>Filter late areas</button>
    </div>
  ),
  DashboardSupervisorToolbar: ({ onDateFromChange, onDateToChange, onTierFilterChange }: {
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onTierFilterChange: (value: string) => void;
  }) => (
    <div>
      <button type="button" onClick={() => onDateFromChange("2026-12-01")}>Set from date</button>
      <button type="button" onClick={() => onDateToChange("2026-12-15")}>Set to date</button>
      <button type="button" onClick={() => onTierFilterChange("LOW")}>Filter low discipline</button>
    </div>
  ),
}));
vi.mock("../DashboardKpiCards", () => ({ DashboardKpiCards: () => <div>KPI summary</div> }));
vi.mock("../DashboardAreaTable", () => ({
  DashboardAreaTable: ({ areas }: { areas: Array<{ areaName: string }> }) => <div>Area rows: {areas.map((area) => area.areaName).join(", ") || "none"}</div>,
}));
vi.mock("../SupervisorLatenessTable", () => ({
  SupervisorLatenessTable: ({ items }: { items: unknown[] }) => <div>Supervisor rows: {items.length}</div>,
}));
vi.mock("../DashboardSystemStatusBanner", () => ({
  countDashboardSystemAlerts: () => 2,
  DashboardSystemStatusBanner: ({ onOpenSystemTab }: { onOpenSystemTab: () => void }) => <button type="button" onClick={onOpenSystemTab}>Open system tab from banner</button>,
}));
vi.mock("../DashboardSystemOverviewPanel", () => ({ DashboardSystemOverviewPanel: () => <div>System overview panel</div> }));
vi.mock("../PdfExportDialog", () => ({
  PdfExportDialog: ({ defaultProjectId, defaultDate, onClose }: { defaultProjectId: string; defaultDate: string; onClose: () => void }) => (
    <section role="dialog" aria-label="PDF export">
      <p>{defaultProjectId}|{defaultDate}</p>
      <button type="button" onClick={onClose}>Close PDF export</button>
    </section>
  ),
}));

const area = {
  areaId: "area-1", areaCode: "A-01", areaName: "North Wing", projectId: "project-1", projectCode: "PRJ-01",
  projectName: "Main Building", projectTimezone: "Asia/Jakarta", supervisor: null, status: "TERKIRIM" as const,
  reportId: "report-1", reportNumber: "RPT-001", submittedAt: "2026-12-23T08:00:00.000Z", isLate: false,
};
const overview = {
  projects: { running: 1, preparing: 0, completed: 0, archivedManual: 0, areasWithoutSiteManager: 1 },
  team: { totalActive: 3, inactiveCount: 0, ownerCount: 1, adminCount: 1, siteManagerCount: 1, supervisorCount: 0, unassignedAreasCount: 1, areasWithInactiveSupervisorCount: 0 },
  recentActivity: { days: 7, commsInCount: 1, commsOutCount: 0, drawingsCount: 2, documentsCount: null },
  payments: null,
};
const summary: DashboardSummaryResponse = {
  metrics: { totalProjects: 1, activeAreas: 1, reportsSubmittedToday: 1, lateReports: 0 },
  targetDate: "2026-12-23", areas: [area],
};

function latestSummaryParams() {
  return mocks.summary.mock.calls.at(-1)?.[0] as { projectId?: string; date?: string; statusFilter: string; search?: string } | undefined;
}

describe("DashboardContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.summary.mockReturnValue({ data: summary, isLoading: false, isError: false, isFetching: false, refetch: vi.fn() });
    mocks.lateness.mockReturnValue({ data: { data: [{ supervisorName: "Rani" }], summary: {} }, isLoading: false, isFetching: false, isPlaceholderData: false, isError: false, refetch: vi.fn() });
  });
  afterEach(() => vi.useRealTimers());

  it("shows summary loading and lets the user retry an initial error", () => {
    const refetch = vi.fn();
    mocks.summary.mockReturnValue({ data: undefined, isLoading: true, isError: false, refetch });
    const { rerender } = render(<DashboardContent />);
    expect(screen.getByLabelText("Memuat data")).toBeInTheDocument();

    mocks.summary.mockReturnValue({ data: undefined, isLoading: false, isError: true, error: new Error("Dashboard unavailable"), refetch });
    rerender(<DashboardContent />);
    expect(screen.getByRole("alert")).toHaveTextContent("Dashboard unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it("shows areas without a system overview and passes filter toolbar changes to summary query", () => {
    vi.useFakeTimers();
    render(<DashboardContent />);
    expect(screen.getByText("Area rows: North Wing")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /Ringkasan Sistem/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Set project" }));
    fireEvent.click(screen.getByRole("button", { name: "Set target date" }));
    fireEvent.click(screen.getByRole("button", { name: "Filter late areas" }));
    expect(latestSummaryParams()).toMatchObject({ projectId: "project-2", date: "2026-12-22", statusFilter: "LATE" });
    fireEvent.click(screen.getByRole("button", { name: "Search areas" }));
    act(() => vi.advanceTimersByTime(300));
    expect(latestSummaryParams()?.search).toBe("north wing");
  });

  it("keeps existing summary visible during refresh and reports a background refresh failure", () => {
    const { rerender } = render(<DashboardContent />);
    mocks.summary.mockReturnValue({ data: summary, isLoading: false, isError: false, isFetching: true, refetch: vi.fn() });
    rerender(<DashboardContent />);
    expect(screen.getByText("Memperbarui ringkasan pemantauan...")).toBeInTheDocument();
    mocks.summary.mockReturnValue({ data: summary, isLoading: false, isError: true, isFetching: false, error: new Error("stale"), refetch: vi.fn() });
    rerender(<DashboardContent />);
    expect(screen.getByText("Ringkasan belum berhasil diperbarui. Data sebelumnya tetap ditampilkan.")).toBeInTheDocument();
    expect(screen.getByText("Area rows: North Wing")).toBeInTheDocument();
  });

  it("enables the supervisor query on its tab and applies period and discipline toolbar callbacks", () => {
    render(<DashboardContent />);
    fireEvent.click(screen.getByRole("tab", { name: /Kedisiplinan Pengawas/ }));
    expect(screen.getByText("Supervisor rows: 1")).toBeInTheDocument();
    expect(mocks.lateness.mock.calls.at(-1)?.[1]).toEqual({ enabled: true });
    fireEvent.click(screen.getByRole("button", { name: "Set from date" }));
    fireEvent.click(screen.getByRole("button", { name: "Set to date" }));
    fireEvent.click(screen.getByRole("button", { name: "Filter low discipline" }));
    expect(mocks.lateness.mock.calls.at(-1)?.[0]).toMatchObject({ dateFrom: "2026-12-01", dateTo: "2026-12-15", tier: "LOW" });
  });

  it("shows system tab only with overview and opens it from the status banner", () => {
    mocks.summary.mockReturnValue({ data: { ...summary, systemOverview: overview }, isLoading: false, isError: false, isFetching: false, refetch: vi.fn() });
    render(<DashboardContent />);
    expect(screen.getByRole("tab", { name: /Ringkasan Sistem/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open system tab from banner" }));
    expect(screen.getByText("System overview panel")).toBeInTheDocument();
  });

  it("opens PDF export with current project/date filters and closes the dialog", () => {
    render(<DashboardContent />);
    fireEvent.click(screen.getByRole("button", { name: "Set project" }));
    fireEvent.click(screen.getByRole("button", { name: "Set target date" }));
    fireEvent.click(screen.getByRole("button", { name: "Open PDF export" }));
    expect(screen.getByRole("dialog", { name: "PDF export" })).toHaveTextContent("project-2|2026-12-22");
    fireEvent.click(screen.getByRole("button", { name: "Close PDF export" }));
    expect(screen.queryByRole("dialog", { name: "PDF export" })).not.toBeInTheDocument();
  });
});
