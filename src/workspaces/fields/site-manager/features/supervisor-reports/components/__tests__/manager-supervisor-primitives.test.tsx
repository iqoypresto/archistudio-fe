// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DailyReportDetail, PaginatedReportsResponse } from "../../types/sm-supervisor-report.types";
import { ManagerSupervisorCard } from "../ManagerSupervisorCard";
import { ManagerSupervisorInformation } from "../ManagerSupervisorInformation";
import { ManagerSupervisorNarrative } from "../ManagerSupervisorNarrative";
import { ManagerSupervisorPhotos } from "../ManagerSupervisorPhotos";

vi.mock("@/shared/components/files/StoredFileImage", () => ({
  StoredFileImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));
vi.mock("@/workspaces/fields/site-manager/shell/ManagerFilePreview", () => ({
  ManagerFilePreview: ({ file, onClose }: { file: { fileName: string; mimeType: string; sizeBytes: number } | null; onClose: () => void }) => file && (
    <div role="dialog" aria-label="Preview supervisor photo">
      <output>{`${file.fileName}|${file.mimeType}|${file.sizeBytes}`}</output>
      <button type="button" onClick={onClose}>Close photo</button>
    </div>
  ),
}));

const report: DailyReportDetail = {
  id: "report-1", archivedAt: null, reportNumber: "RPT-001", reportDate: "2026-12-19",
  reportType: "WORK", status: "SUBMITTED", isLate: false, lateLabel: null,
  submittedAt: "2026-12-19T09:30:00.000Z", signedByName: null, signedByTitle: null, photoCount: 1,
  area: { id: "area-1", code: "AR-01", name: "Area Utama" },
  project: { id: "project-1", code: "PRJ-01", name: "Proyek Utama", timezone: "Asia/Jakarta" },
  supervisor: { id: "user-1", name: "Dina Putri", jobTitle: "Supervisor" },
  progressText: "Pengecoran selesai", obstaclesText: null, tomorrowPlanText: null,
  weather: "CERAH", workerCount: 8, noWorkReason: null,
  photos: [{ id: "photo-1", storedFileId: "file-1", contentPath: "/files/1", caption: "Pengecoran", sortOrder: 1, takenAt: null, uploadedAt: "2026-12-19T09:00:00.000Z" }],
};

const listItem: PaginatedReportsResponse["data"][number] = {
  id: report.id, archivedAt: null, reportNumber: report.reportNumber, reportDate: report.reportDate,
  reportType: "NO_WORK", status: "SUBMITTED", isLate: true, lateLabel: "Terlambat",
  submittedAt: null, signedByName: null, signedByTitle: null, photoCount: 0,
  area: report.area, project: report.project, supervisor: report.supervisor,
};

describe("Manager supervisor report components", () => {
  it("renders late status, date strip, area heading, sender footer, missing submitted time, and detail link in the list card", () => {
    render(<ManagerSupervisorCard report={listItem} />);
    expect(screen.getByText("Sabtu, 19 Des 2026")).toBeInTheDocument();
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Area Utama" })).toBeInTheDocument();
    expect(screen.getByText("Proyek Utama")).toBeInTheDocument();
    expect(screen.getByText(/Pengirim:/)).toHaveTextContent("Pengirim: Dina Putri");
    expect(screen.getByText("Waktu kirim tidak tersedia")).toBeInTheDocument();
    expect(screen.queryByText(/foto/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat detail laporan/ })).toHaveAttribute("href", "/fields/site-manager/supervisor-reports/report-1");
  });

  it("renders report sender, submitted time, weather, and worker count", () => {
    render(<ManagerSupervisorInformation report={report} />);
    expect(screen.getByText("Dina Putri")).toBeInTheDocument();
    expect(screen.getByText("Tepat waktu")).toBeInTheDocument();
    expect(screen.getByText("Cerah")).toBeInTheDocument();
    expect(screen.getByText("8 Orang")).toBeInTheDocument();
  });

  it("uses fallback initials and missing-time text when sender metadata is absent", () => {
    render(<ManagerSupervisorInformation report={{ ...report, submittedAt: null, supervisor: { ...report.supervisor, name: "  ", jobTitle: "" }, weather: null, workerCount: null, reportType: "NO_WORK", isLate: true }} />);
    expect(screen.getByText("Terkirim terlambat")).toBeInTheDocument();
    expect(screen.getByText("Waktu kirim tidak tersedia")).toBeInTheDocument();
    expect(screen.getByText("Supervisor")).toBeInTheDocument();
    expect(screen.queryByText("Cuaca")).not.toBeInTheDocument();
  });

  it("renders work narrative and optional obstacle/plan sections", () => {
    render(<ManagerSupervisorNarrative report={{ ...report, obstaclesText: "Material terlambat", tomorrowPlanText: "Lanjut pengecoran" }} />);
    expect(screen.getByText("Pengecoran selesai")).toBeInTheDocument();
    expect(screen.getByText("Material terlambat")).toBeInTheDocument();
    expect(screen.getByText("Lanjut pengecoran")).toBeInTheDocument();
  });

  it("renders no-work narrative fallbacks", () => {
    render(<ManagerSupervisorNarrative report={{ ...report, reportType: "NO_WORK", progressText: null, noWorkReason: null }} />);
    expect(screen.getByText("Alasan tidak dicantumkan.")).toBeInTheDocument();
  });

  it("opens and closes the full photo preview and handles an empty gallery", () => {
    const view = render(<ManagerSupervisorPhotos photos={report.photos} />);
    expect(screen.getByRole("img", { name: "Pengecoran" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka dokumentasi 1: Pengecoran" }));
    expect(screen.getByRole("dialog", { name: "Preview supervisor photo" })).toHaveTextContent("Dokumentasi 1|image/jpeg|0");
    fireEvent.click(screen.getByRole("button", { name: "Close photo" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    view.rerender(<ManagerSupervisorPhotos photos={[]} />);
    expect(screen.getByText("Laporan ini tidak menyertakan foto dokumentasi.")).toBeInTheDocument();
  });
});
