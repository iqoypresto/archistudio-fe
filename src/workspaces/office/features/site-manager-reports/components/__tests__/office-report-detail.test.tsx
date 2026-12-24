// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { OfficeSiteManagerReportDetail } from "../OfficeSiteManagerReportDetail";
const state = vi.hoisted(() => ({ query: vi.fn(), refetch: vi.fn(), data: undefined as SiteManagerReportListItem | undefined, isLoading: false, isError: false, error: undefined as unknown }));
vi.mock("../../hooks/site-manager-report.hooks", () => ({ useOfficeSiteManagerReportDetailQuery: (id: string) => { state.query(id); return state; } }));
vi.mock("@/shared/components/reports/SiteManagerPdfButton", () => ({ SiteManagerPdfButton: ({ reportId, surface }: { reportId: string; surface: string }) => <button>PDF {surface}:{reportId}</button> }));
vi.mock("../OfficeSiteManagerReportPhotos", () => ({ OfficeSiteManagerReportPhotos: ({ photos }: { photos: unknown[] }) => <div>Photos: {photos.length}</div> }));
const project = { id: "p", code: "P", name: "Tower" };
const report: SiteManagerReportListItem = {
  id: "r", type: "WEEKLY", submittedAt: "2026-02-01", area: { id: "a", code: "A", name: "Lobby", project },
  bodyBlocks: [{ type: "paragraph", text: "Progress" }, { type: "bullet", text: "Issue" }],
};
describe("Office Site Manager report detail", () => {
  beforeEach(() => { Object.assign(state, { data: undefined, isLoading: false, isError: false, error: undefined }); });
  it("shows missing, loading and retryable errors with a back link", () => {
    const { rerender } = render(<OfficeSiteManagerReportDetail reportId="r" />);
    expect(state.query).toHaveBeenCalledWith("r");
    expect(screen.getByText("Laporan tidak ditemukan")).toBeVisible();
    expect(screen.getByRole("link", { name: "Kembali ke Daftar" })).toHaveAttribute("href", "/office/site-manager-reports");
    state.isLoading = true;
    rerender(<OfficeSiteManagerReportDetail reportId="r" />);
    expect(screen.getByLabelText("Memuat data")).toBeVisible();
    Object.assign(state, { isLoading: false, isError: true, error: new Error("Unavailable") });
    rerender(<OfficeSiteManagerReportDetail reportId="r" />);
    fireEvent.click(screen.getByRole("button", { name: /coba/i }));
    expect(state.refetch).toHaveBeenCalledOnce();
  });
  it("uses the area project and raw submission date for weekly reports", () => {
    state.data = report;
    render(<OfficeSiteManagerReportDetail reportId="r" />);
    for (const text of ["Laporan Rutin Mingguan", "Progress", "Issue", "Dikirim 2026-02-01", "Photos: 0"]) expect(screen.getByText(text)).toBeVisible();
    expect(screen.getByRole("button", { name: "PDF office:r" })).toBeVisible();
    expect(screen.queryByText("Terlambat")).not.toBeInTheDocument();
  });
  it("shows urgent period, late warning, author and submitted label", () => {
    state.data = { ...report, project: { ...project, name: "Office Tower" }, type: "URGENT", periodLabel: "2 Februari", submittedAtLabel: "Senin", late: true, author: { id: "u", name: "Andi" }, photos: [] };
    const { rerender } = render(<OfficeSiteManagerReportDetail reportId="r" />);
    for (const text of ["Laporan Mendesak", "Tanggal kejadian 2 Februari", "Terlambat", "Andi", "Dikirim Senin"]) expect(screen.getByText(text)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Office Tower — Lobby" })).toBeVisible();
    state.data = { ...report, periodLabel: "1–7 Februari" };
    rerender(<OfficeSiteManagerReportDetail reportId="r" />);
    expect(screen.getByText("Periode 1–7 Februari")).toBeVisible();
  });
});
