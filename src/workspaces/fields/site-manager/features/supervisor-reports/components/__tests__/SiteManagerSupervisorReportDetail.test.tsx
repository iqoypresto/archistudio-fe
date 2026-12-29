// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DailyReportDetail } from "../../types/sm-supervisor-report.types";
import { SiteManagerSupervisorReportDetail } from "../SiteManagerSupervisorReportDetail";

const mocks = vi.hoisted(() => ({ query: { data: null as DailyReportDetail | null, isError: false, isLoading: false, isFetching: false, isPlaceholderData: false, error: null as Error | null, refetch: vi.fn() } }));
vi.mock("../../hooks/sm-supervisor-report.hooks", () => ({ useReportDetailQuery: () => mocks.query }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportRecord", () => ({
  ManagerReportRecord: ({ backHref, backLabel, action, children }: { backHref: string; backLabel: string; action?: ReactNode; children: ReactNode }) => <main><a href={backHref}>{backLabel}</a>{action}{children}</main>,
}));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportPdfButton", () => ({ ManagerReportPdfButton: ({ reportLabel }: { reportLabel: string }) => <button>{reportLabel}</button> }));
vi.mock("@/workspaces/fields/site-manager/features/reports/components/ManagerReportPhotoSection", () => ({ ManagerReportPhotoSection: ({ photos }: { photos: unknown[] }) => <div>{photos.length} photos</div> }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ data, isError, onRetry, children, emptyTitle }: { data: DailyReportDetail | null; isError: boolean; onRetry: () => void; children: (report: DailyReportDetail) => ReactNode; emptyTitle: string }) => {
    if (isError) return <button onClick={onRetry}>Coba lagi detail</button>;
    return data ? <>{children(data)}</> : <p>{emptyTitle}</p>;
  },
}));
vi.mock("../ManagerSupervisorInformation", () => ({ ManagerSupervisorInformation: () => <h2>Informasi supervisor</h2> }));
vi.mock("../ManagerSupervisorNarrative", () => ({ ManagerSupervisorNarrative: () => <h2>Narasi laporan</h2> }));

const report = {
  id: "report-1", reportType: "WORK", reportDate: "2026-12-23", supervisor: { name: "Ari" }, area: { name: "Area Barat" }, photos: [{ id: "photo-1" }],
} as unknown as DailyReportDetail;

describe("SiteManagerSupervisorReportDetail", () => {
  beforeEach(() => {
    mocks.query = { data: report, isError: false, isLoading: false, isFetching: false, isPlaceholderData: false, error: null, refetch: vi.fn() };
  });

  it("renders the report, PDF action and detail sections", () => {
    render(<SiteManagerSupervisorReportDetail reportId="report-1" backHref="/reports" />);
    expect(screen.getByRole("link", { name: "Kembali ke Laporan Supervisor" })).toHaveAttribute("href", "/reports");
    expect(screen.getByRole("button", { name: "Laporan Harian Supervisor: Area Barat" })).toBeInTheDocument();
    expect(screen.getByText("Informasi supervisor")).toBeInTheDocument();
    expect(screen.getByText("Narasi laporan")).toBeInTheDocument();
    expect(screen.getByText("1 photos")).toBeInTheDocument();
  });

  it("uses a no-work PDF label, shows the empty state, and retries errors", () => {
    mocks.query.data = { ...report, reportType: "NO_WORK", photos: undefined } as unknown as DailyReportDetail;
    const { rerender } = render(<SiteManagerSupervisorReportDetail reportId="report-2" backHref="/reports" />);
    expect(screen.getByRole("button", { name: "Laporan Tidak Ada Pekerjaan: Area Barat" })).toBeInTheDocument();

    mocks.query.data = null;
    rerender(<SiteManagerSupervisorReportDetail reportId="report-2" backHref="/reports" />);
    expect(screen.getByText("Laporan tidak ditemukan")).toBeInTheDocument();
    mocks.query.isError = true;
    rerender(<SiteManagerSupervisorReportDetail reportId="report-2" backHref="/reports" />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi detail" }));
    expect(mocks.query.refetch).toHaveBeenCalledOnce();
  });
});
