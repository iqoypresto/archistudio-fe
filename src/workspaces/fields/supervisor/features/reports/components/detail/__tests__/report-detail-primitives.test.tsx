// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { CalendarDays } from "lucide-react";
import { describe, expect, it } from "vitest";
import type { DailyReportDetail } from "../../../types/report.types";
import { ReportDetailIdentity } from "../ReportDetailIdentity";
import { ReportDetailSectionCard } from "../ReportDetailSectionCard";
import { ReportDetailSkeleton } from "../ReportDetailSkeleton";
import { ReportNarrativeCards } from "../ReportNarrativeCards";
import { ReportSummaryCard } from "../ReportSummaryCard";
import { SupervisorReportDetailView } from "../SupervisorReportDetailView";

function report(overrides: Partial<DailyReportDetail> = {}): DailyReportDetail {
  return {
    archivedAt: null,
    id: "report-1",
    reportNumber: "LAP-2025-001",
    reportDate: "2025-08-09",
    reportType: "WORK",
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
    noWorkReason: null,
    photos: [],
    ...overrides,
  };
}

describe("report detail display components", () => {
  it("renders section title, custom icon, trailing action and chosen content class", () => {
    render(
      <ReportDetailSectionCard title="Rincian" icon={CalendarDays} trailing={<button type="button">Aksi</button>} contentClassName="custom-content">
        <p>Konten</p>
      </ReportDetailSectionCard>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Rincian" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Aksi" })).toBeInTheDocument();
    expect(screen.getByText("Konten").parentElement).toHaveClass("custom-content");
  });

  it("shows identity, date and punctual submission status", () => {
    render(<ReportDetailIdentity report={report({ submittedAt: "2025-08-09T09:30:00.000Z" })} />);

    expect(screen.getByText("Gedung Contoh")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Area Utara" })).toBeInTheDocument();
    expect(screen.getByText("Terkirim")).toBeInTheDocument();
    expect(screen.getByText(/Dikirim/)).toBeInTheDocument();
    expect(screen.getByRole("time")).toHaveAttribute("datetime", "2025-08-09");
    expect(document.querySelector(".spv-detail-submission")).toHaveAttribute("data-late", "false");
  });

  it.each([null, "not-a-date"]) ("shows the missing-submission fallback for %s", (submittedAt) => {
    render(<ReportDetailIdentity report={report({ submittedAt, isLate: true })} />);

    expect(screen.getByText("Diunggah Terlambat")).toBeInTheDocument();
    expect(screen.getByText(/Waktu pengiriman tidak tercatat/)).toBeInTheDocument();
    expect(document.querySelector(".spv-detail-submission")).toHaveAttribute("data-late", "true");
  });

  it("renders only populated work narratives and hides narratives for a no-work report", () => {
    const work = report({
      progressText: "  Pengecoran selesai  ",
      obstaclesText: " Akses terbatas ",
      tomorrowPlanText: "  Lanjutkan curing ",
    });
    const { rerender } = render(<ReportNarrativeCards report={work} />);

    expect(screen.getByText("Uraian Pekerjaan")).toBeInTheDocument();
    expect(screen.getByText("Pengecoran selesai")).toBeInTheDocument();
    expect(screen.getByText("Hambatan")).toBeInTheDocument();
    expect(screen.getByText("Akses terbatas")).toBeInTheDocument();
    expect(screen.getByText("Rencana Besok")).toBeInTheDocument();
    expect(screen.getByText("Lanjutkan curing")).toBeInTheDocument();

    rerender(<ReportNarrativeCards report={report({ reportType: "NO_WORK", progressText: "disembunyikan" })} />);
    expect(screen.queryByText("Uraian Pekerjaan")).not.toBeInTheDocument();
    expect(screen.queryByText("disembunyikan")).not.toBeInTheDocument();
  });

  it("skips blank work narratives", () => {
    render(<ReportNarrativeCards report={report({ progressText: "  ", obstaclesText: null, tomorrowPlanText: "" })} />);
    expect(screen.queryByText("Uraian Pekerjaan")).not.toBeInTheDocument();
    expect(screen.queryByText("Hambatan")).not.toBeInTheDocument();
    expect(screen.queryByText("Rencana Besok")).not.toBeInTheDocument();
  });

  it("shows and trims a no-work reason or supplies its fallback", () => {
    const { rerender } = render(<ReportSummaryCard report={report({ reportType: "NO_WORK", noWorkReason: "  Hujan deras  " })} />);
    expect(screen.getByText("Hari Tanpa Pekerjaan")).toBeInTheDocument();
    expect(screen.getByText("Hujan deras")).toBeInTheDocument();

    rerender(<ReportSummaryCard report={report({ reportType: "NO_WORK", noWorkReason: "   " })} />);
    expect(screen.getByText("Alasan tidak tercatat.")).toBeInTheDocument();
  });

  it.each([
    ["CERAH", "Cerah"],
    ["BERAWAN", "Berawan"],
    ["HUJAN", "Hujan"],
  ] as const)("shows work summary facts for %s weather", (weather, weatherLabel) => {
    render(<ReportSummaryCard report={report({ weather, workerCount: 0 })} />);
    expect(screen.getByText(weatherLabel)).toBeInTheDocument();
    expect(screen.getByText("0 orang")).toBeInTheDocument();
    expect(screen.getByText("Rincian laporan belum tersedia.")).toBeInTheDocument();
  });

  it.each([
    { progressText: "Ada progres" },
    { obstaclesText: "Ada hambatan" },
    { tomorrowPlanText: "Ada rencana" },
    { noWorkReason: "Ada alasan" },
  ])("hides the empty-work message when narrative exists", (fields) => {
    render(<ReportSummaryCard report={report(fields)} />);
    expect(screen.queryByText("Rincian laporan belum tersedia.")).not.toBeInTheDocument();
  });

  it("renders the detail loading skeleton", () => {
    render(<ReportDetailSkeleton />);
    expect(screen.getByRole("status", { name: "Memuat konten halaman" })).toHaveAttribute("data-supervisor-skeleton", "detail");
  });

  it("shows signed responsible details and initials in the report detail view", () => {
    render(<SupervisorReportDetailView report={report({ signedByName: "  Andi Wijaya  ", signedByTitle: "Site Manager" })} />);

    expect(screen.getByRole("heading", { level: 3, name: "Penanggung Jawab" })).toBeInTheDocument();
    expect(screen.getByText("Andi Wijaya")).toBeInTheDocument();
    expect(screen.getByText("Site Manager")).toBeInTheDocument();
    expect(screen.getByText("AW")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Dokumentasi foto laporan" })).toBeInTheDocument();
  });

  it("falls back to the supervisor name and title when the signed details are empty", () => {
    render(<SupervisorReportDetailView report={report({ signedByName: null, signedByTitle: "", supervisor: { id: "supervisor-1", name: "Siti Aminah", jobTitle: "Supervisor" } })} />);

    expect(screen.getByText("Siti Aminah")).toBeInTheDocument();
    expect(screen.getByText("Supervisor")).toBeInTheDocument();
    expect(screen.getByText("SA")).toBeInTheDocument();
  });

  it("shows the generic avatar when only a responsible title is present and omits an empty responsible card", () => {
    const reportWithTitle = report({ signedByName: "", signedByTitle: "Pengawas", supervisor: { id: "supervisor-1", name: "", jobTitle: "" } });
    const { rerender } = render(<SupervisorReportDetailView report={reportWithTitle} />);
    expect(screen.getByText("Pengawas")).toBeInTheDocument();
    expect(screen.queryByText("Siti")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Penanggung Jawab" })).toBeInTheDocument();

    rerender(<SupervisorReportDetailView report={report({ signedByName: "", signedByTitle: "", supervisor: { id: "supervisor-1", name: "", jobTitle: "" } })} />);
    expect(screen.queryByRole("heading", { level: 3, name: "Penanggung Jawab" })).not.toBeInTheDocument();
  });
});
