// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportDetailContent } from "../ReportDetailContent";
const state = vi.hoisted(() => ({
  role: "OWNER" as string | undefined,
  query: { data: undefined as undefined | { id: string; reportNumber: string; project: { status: string } }, isLoading: false, isError: false, error: undefined as unknown, refetch: vi.fn() },
  back: vi.fn(), push: vi.fn(), detail: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => state }));
vi.mock("@/core/auth/auth.store", () => ({ useAuthStore: (select: (v: unknown) => unknown) => select({ user: state.role ? { role: state.role } : null }) }));
vi.mock("../../hooks/report.hooks", () => ({ useReportDetailQuery: (...args: unknown[]) => { state.detail(...args); return state.query; } }));
vi.mock("../ReportDetailView", () => ({ ReportDetailView: ({ report }: { report: { id: string } }) => <div>Report {report.id}</div> }));
vi.mock("../SingleReportPdfButton", () => ({ SingleReportPdfButton: ({ reportNumber }: { reportNumber: string }) => <button>PDF {reportNumber}</button> }));
describe("Office report detail screen", () => {
  beforeEach(() => {
    state.role = "OWNER";
    Object.assign(state.query, { data: undefined, isLoading: false, isError: false, error: undefined });
  });
  it("shows loading, missing report and retryable errors", () => {
    state.query.isLoading = true;
    const { rerender } = render(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    expect(screen.getByLabelText("Memuat data")).toBeVisible();
    expect(state.detail).toHaveBeenLastCalledWith("r", "office");
    state.query.isLoading = false;
    rerender(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    expect(screen.getByText("Laporan tidak ditemukan")).toBeVisible();
    Object.assign(state.query, { isError: true, error: new Error("Not allowed") });
    rerender(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    expect(screen.getByText("Not allowed")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /coba/i }));
    expect(state.query.refetch).toHaveBeenCalledOnce();
  });
  it.each(["OWNER", "ADMIN", "SUPERVISOR", undefined])("gates PDF download for %s", (role) => {
    state.role = role;
    state.query.data = { id: "r", reportNumber: "R1", project: { status: "SELESAI" } };
    render(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    expect(screen.getByText("Report r")).toBeVisible();
    expect(screen.getByText(/Proyek ini berstatus selesai/)).toBeVisible();
    if (role === "OWNER" || role === "ADMIN") expect(screen.getByRole("button", { name: "PDF R1" })).toBeVisible();
    else expect(screen.queryByRole("button", { name: "PDF R1" })).not.toBeInTheDocument();
  });
  it("navigates back when history exists, otherwise uses the supplied destination", () => {
    vi.spyOn(window.history, "length", "get").mockReturnValue(2);
    const { rerender } = render(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(state.back).toHaveBeenCalledOnce();
    vi.spyOn(window.history, "length", "get").mockReturnValue(1);
    rerender(<ReportDetailContent reportId="r" backHref="/office/reports" />);
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(state.push).toHaveBeenCalledWith("/office/reports");
  });
});
