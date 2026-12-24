// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { SiteManagerReportDetail } from "../SiteManagerReportDetail";

const state = vi.hoisted(() => ({ query: { data: null as SiteManagerReportListItem | null, isLoading: false, isError: false, error: null as Error | null, isPlaceholderData: false, isFetching: false, refetch: vi.fn() }, backgroundError: false, push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: state.push }) }));
vi.mock("@/workspaces/fields/site-manager/features/reports/hooks/site-manager-report.hooks", () => ({ useSiteManagerReportDetailQuery: () => state.query }));
vi.mock("@/workspaces/fields/site-manager/shell/manager-async-state", () => ({ managerAsyncState: () => ({ backgroundError: state.backgroundError }) }));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerAsyncStateView", () => ({
  ManagerAsyncStateView: ({ data, isError, onRetry, children, emptyTitle }: { data?: SiteManagerReportListItem; isError: boolean; onRetry: () => void; children: (report: SiteManagerReportListItem) => ReactNode; emptyTitle?: string }) => isError && !state.backgroundError ? <button onClick={onRetry}>Retry detail</button> : data ? <>{children(data)}</> : <p>{emptyTitle}</p>,
}));
vi.mock("../ManagerReportRecord", () => ({ ManagerReportRecord: ({ children, onBack }: { children: ReactNode; onBack: () => void }) => <article><button onClick={onBack}>Back to history</button>{children}</article> }));
vi.mock("../ManagerRoutineReportDetail", () => ({ ManagerRoutineReportDetail: ({ report, surface, onBack }: { report: SiteManagerReportListItem; surface: string; onBack: () => void }) => <div><p>{report.id} on {surface}</p><button onClick={onBack}>Back from detail</button></div> }));

const report = { id: "report-1" } as SiteManagerReportListItem;

describe("SiteManagerReportDetail", () => {
  beforeEach(() => {
    state.query = { data: report, isLoading: false, isError: false, error: null, isPlaceholderData: false, isFetching: false, refetch: vi.fn() };
    state.backgroundError = false;
    state.push.mockReset();
  });

  it("renders the report on the default field surface and routes back", () => {
    render(<SiteManagerReportDetail reportId="report-1" />);
    expect(screen.getByText("report-1 on fields/site-manager")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back from detail" }));
    expect(state.push).toHaveBeenCalledWith("/fields/site-manager/reports?tab=history");
  });

  it("keeps field report data visible during a background error", () => {
    state.query.isError = true;
    state.backgroundError = true;
    render(<SiteManagerReportDetail reportId="report-1" />);
    expect(screen.getByText("report-1 on fields/site-manager")).toBeInTheDocument();
  });

  it("uses the error view for field data when the error is not a background refresh", () => {
    state.query.isError = true;
    render(<SiteManagerReportDetail reportId="report-1" />);
    fireEvent.click(screen.getByRole("button", { name: "Retry detail" }));
    expect(state.query.refetch).toHaveBeenCalledOnce();
    expect(screen.queryByText("report-1 on fields/site-manager")).not.toBeInTheDocument();
  });

  it("falls back to the record empty/error view for Office and missing reports", () => {
    state.query.isError = true;
    const { rerender } = render(<SiteManagerReportDetail reportId="report-1" surface="office" />);
    fireEvent.click(screen.getByRole("button", { name: "Retry detail" }));
    expect(state.query.refetch).toHaveBeenCalledOnce();
    state.query.data = null;
    state.query.isError = false;
    rerender(<SiteManagerReportDetail reportId="missing" />);
    expect(screen.getByText("Laporan tidak ditemukan")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to history" }));
    expect(state.push).toHaveBeenCalledWith("/fields/site-manager/reports?tab=history");
  });
});
