// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportObligationCard } from "../ReportObligationCard";
import { SupervisorReportObligationsContent } from "../SupervisorReportObligationsContent";
import type { SupervisorReportWorkItem } from "../../../types/report-obligation.types";
vi.mock("@/workspaces/fields/supervisor/shell/SupervisorMainMenu", () => ({ SupervisorMainMenu: () => null }));
const state = vi.hoisted(() => ({ hook: vi.fn(), context: { data: undefined as unknown }, data: undefined as unknown, isError: false, isLoading: false, isFetching: false, refetch: vi.fn(), error: null as unknown }));
vi.mock("../../../hooks/use-report-obligations", () => ({ useMyReportWorkItemsQuery: (...args: unknown[]) => { state.hook(...args); return state; } }));
vi.mock("@/workspaces/fields/supervisor/features/finance/hooks/expense.hooks", () => ({ useExpenseContextQuery: () => state.context }));
const item: SupervisorReportWorkItem = { id: "o", reportId: null, projectId: "p", projectName: "Tower", areaId: "a", areaCode: "A", areaName: "Lobby", reportDate: "2026-01-05", status: "MISSING", action: "CREATE_REPORT", canCreate: true, blockedReason: null, requiredReportDate: null, wouldBeLate: true };
const meta = { page: 1, pageSize: 10, totalItems: 20, totalPages: 2, hasPreviousPage: false, hasNextPage: true };
describe("Supervisor pending report obligations", () => {
  beforeEach(() => { Object.assign(state, { context: { data: undefined }, data: undefined, isError: false, isLoading: false, isFetching: false, error: null }); });
  it("links a ready obligation and explains locked prerequisites", () => {
    const view = render(<ReportObligationCard item={item} />);
    expect(screen.getByRole("link", { name: "Buat Laporan" })).toHaveAttribute("href", "/fields/supervisor/reports/new?areaId=a&date=2026-01-05");
    view.rerender(<ReportObligationCard item={{ ...item, canCreate: false }} />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Selesaikan laporan sebelumnya dulu")).toBeVisible();
    view.rerender(<ReportObligationCard item={{ ...item, canCreate: false, requiredReportDate: "2026-01-04" }} />);
    expect(screen.getByText(/Selesaikan laporan 4 Jan/)).toBeVisible();
  });
  it("shows pending count, forwards pagination and refresh", () => {
    state.data = { data: [item], meta };
    render(<SupervisorReportObligationsContent />);
    expect(screen.getByLabelText("Jumlah laporan perlu diselesaikan")).toHaveTextContent("20");
    fireEvent.click(screen.getByRole("button", { name: "Segarkan" })); expect(state.refetch).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: /berikut/i }));
    expect(state.hook).toHaveBeenLastCalledWith({ status: "ALL", page: 2, pageSize: 10 });
  });
  it("shows empty/error states, preparing notice, and disables refresh while fetching", () => {
    state.data = { data: [], meta };
    const view = render(<SupervisorReportObligationsContent />);
    expect(screen.getByText("Tidak ada laporan yang perlu ditindaklanjuti")).toBeVisible();
    state.context = { data: { active: null, history: [], preparing: { project: { id: "p", code: "P", name: "Kedai Ahmed" }, area: { id: "a", code: "A", name: "Dapur" } } } };
    view.rerender(<SupervisorReportObligationsContent />);
    expect(screen.getByText("Proyek masih berstatus Persiapan")).toBeVisible();
    expect(screen.getByText(/Proyek Kedai Ahmed masih berstatus Persiapan/)).toBeVisible();
    state.context = { data: undefined };
    Object.assign(state, { data: undefined, isError: true, error: new Error("Offline") });
    view.rerender(<SupervisorReportObligationsContent />);
    expect(screen.getByLabelText("Jumlah laporan perlu diselesaikan")).toHaveTextContent("—");
    fireEvent.click(screen.getByRole("button", { name: /coba lagi/i }));
    expect(state.refetch).toHaveBeenCalledOnce();
    Object.assign(state, { isError: false, isLoading: true, isFetching: true });
    view.rerender(<SupervisorReportObligationsContent />);
    expect(screen.getByRole("button", { name: "Segarkan" })).toBeDisabled();
  });
});
