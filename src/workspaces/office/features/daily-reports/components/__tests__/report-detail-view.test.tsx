// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportDetailView } from "../ReportDetailView";
import type { DailyReportDetail } from "../../types/report.types";
vi.mock("../ReportPhotoGallery", () => ({ ReportPhotoGallery: () => <div>Photo gallery</div> }));
const report: DailyReportDetail = {
  id: "r", reportNumber: "RPT-001", reportDate: "2026-02-01", reportType: "WORK", status: "SUBMITTED",
  isLate: false, lateLabel: null, archivedAt: null, submittedAt: "2026-02-01T03:00:00Z",
  signedByName: null, signedByTitle: null, photoCount: 0, photos: [],
  project: { id: "p", name: "Tower", code: "P", timezone: "Asia/Jakarta" },
  area: { id: "a", name: "Lobby", code: "A" }, supervisor: { id: "s", name: "Budi", jobTitle: "Pengawas" },
  progressText: "Pengecoran", obstaclesText: "Hujan deras", tomorrowPlanText: "Bekisting", weather: "HUJAN", workerCount: 12, noWorkReason: null,
};
describe("Office daily report detail", () => {
  it("shows progress, conditions, sender and an Office project link", () => {
    render(<ReportDetailView report={report} />);
    expect(screen.getByRole("link", { name: "Tower" })).toHaveAttribute("href", "/office/projects/p");
    for (const text of ["Pengecoran", "Hujan deras", "Bekisting", "Budi", "Pengawas", "Tepat Waktu"]) expect(screen.getByText(text)).toBeVisible();
    expect(screen.getAllByText("12 orang")).toHaveLength(2);
    expect(screen.getAllByText("Hujan")).toHaveLength(2);
    expect(screen.getByText(/Terkirim.*10:00/)).toBeVisible();
  });

  it("shows fallbacks for absent work details, weather and submission", () => {
    render(<ReportDetailView report={{ ...report, progressText: "", obstaclesText: null, tomorrowPlanText: null, workerCount: null, weather: null, submittedAt: null, isLate: true }} surface="fields/site-manager" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Tidak ada hambatan tercatat.")).toBeVisible();
    expect(screen.getAllByText("0 orang")).toHaveLength(2);
    expect(screen.getByText("Diunggah Terlambat")).toBeVisible();
    expect(screen.getByText("Terkirim (WIB)")).toBeVisible();
  });

  it("shows no-work reasons, archival status and the recorded signatory", () => {
    const { rerender } = render(<ReportDetailView report={{ ...report, reportType: "NO_WORK", noWorkReason: "Libur", archivedAt: "2026-02-02", signedByName: "Andi", signedByTitle: "Manager", isLate: true, lateLabel: "Terlambat sehari" }} />);
    for (const text of ["Libur", "Arsip Harian", "Andi", "Manager", "Terlambat sehari"]) expect(screen.getByText(text)).toBeVisible();
    expect(screen.queryByText("Kondisi Lapangan")).not.toBeInTheDocument();
    rerender(<ReportDetailView report={{ ...report, reportType: "NO_WORK", noWorkReason: null }} />);
    expect(screen.getByText("-")).toBeVisible();
  });
});
