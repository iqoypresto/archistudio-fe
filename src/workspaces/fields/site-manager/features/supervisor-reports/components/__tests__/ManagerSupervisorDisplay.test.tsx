// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { DailyReportDetail, PaginatedReportsResponse } from "../../types/sm-supervisor-report.types";
import { ManagerSupervisorCard } from "../ManagerSupervisorCard";
import { ManagerSupervisorInformation } from "../ManagerSupervisorInformation";
import { ManagerSupervisorNarrative } from "../ManagerSupervisorNarrative";
import { ManagerSupervisorPhotos } from "../ManagerSupervisorPhotos";

vi.mock("next/link", () => ({ default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a> }));
vi.mock("@/shared/components/files/StoredFileImage", () => ({ StoredFileImage: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} /> }));
vi.mock("../../../shell/ManagerFilePreview", () => ({
  ManagerFilePreview: ({ file, onClose }: { file: { fileName: string } | null; onClose: () => void }) => file
    ? <div role="dialog" aria-label={file.fileName}><button onClick={onClose}>Tutup pratinjau</button></div>
    : null,
}));

const report: DailyReportDetail = {
  archivedAt: null,
  id: "report-1",
  reportNumber: "RPT-001",
  reportDate: "2026-12-23",
  reportType: "WORK",
  status: "SUBMITTED",
  isLate: false,
  lateLabel: null,
  submittedAt: "2026-12-23T09:30:00.000Z",
  signedByName: "Ari",
  signedByTitle: "Supervisor",
  photoCount: 1,
  preview: "Pekerjaan pondasi berjalan.",
  area: { id: "area-1", code: "A-1", name: "Area Barat" },
  project: { id: "project-1", code: "P-1", name: "Proyek Satu", timezone: "Asia/Jakarta" },
  supervisor: { id: "user-1", name: "Ari Saputra", jobTitle: "Supervisor Lapangan" },
  progressText: "Pondasi selesai 40%.",
  obstaclesText: "Hujan sore.",
  tomorrowPlanText: "Lanjut kolom.",
  weather: "HUJAN",
  workerCount: 8,
  noWorkReason: null,
  photos: [{ id: "photo-1", storedFileId: "file-1", contentPath: "/files/photo-1", caption: "Pekerjaan pondasi", sortOrder: 0, takenAt: null, uploadedAt: "2026-12-23T09:00:00.000Z" }],
};

const listItem: PaginatedReportsResponse["data"][number] = report;

describe("ManagerSupervisorCard", () => {
  it("shows timing, preview, photo count and detail link", () => {
    render(<ManagerSupervisorCard report={listItem} />);
    expect(screen.getByText("P-1 · Area Barat")).toBeInTheDocument();
    expect(screen.getByText("Tepat Waktu")).toBeInTheDocument();
    expect(screen.getByText("Pekerjaan pondasi berjalan.")).toBeInTheDocument();
    expect(screen.getByText("1 foto")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat detail laporan/ })).toHaveAttribute("href", "/fields/site-manager/supervisor-reports/report-1");
  });

  it("uses late and empty-preview fallbacks for work and no-work reports", () => {
    const { rerender } = render(<ManagerSupervisorCard report={{ ...listItem, isLate: true, preview: "", reportType: "NO_WORK" }} />);
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada pekerjaan pada tanggal laporan ini.")).toBeInTheDocument();
    rerender(<ManagerSupervisorCard report={{ ...listItem, preview: "", reportType: "WORK" }} />);
    expect(screen.getByText("Lihat detail untuk membaca laporan lengkap.")).toBeInTheDocument();
  });
});

describe("ManagerSupervisorInformation", () => {
  it("shows submitted details, status, initials, weather and workers", () => {
    render(<ManagerSupervisorInformation report={report} />);
    expect(screen.getByRole("heading", { name: "Area Barat" })).toBeInTheDocument();
    expect(screen.getByText("Tepat waktu")).toBeInTheDocument();
    expect(screen.getByText("AS")).toBeInTheDocument();
    expect(screen.getByText("Supervisor Lapangan")).toBeInTheDocument();
    expect(screen.getByText("Hujan")).toBeInTheDocument();
    expect(screen.getByText("8 Orang")).toBeInTheDocument();
  });

  it("shows missing sender time, default title and no-work details without optional conditions", () => {
    const { rerender } = render(<ManagerSupervisorInformation report={{ ...report, reportType: "NO_WORK", isLate: true, submittedAt: null, supervisor: { ...report.supervisor, name: "  ", jobTitle: "" }, weather: null, workerCount: null }} />);
    expect(screen.getByText("Terkirim terlambat")).toBeInTheDocument();
    expect(screen.getByText("Supervisor", { selector: "span" })).toBeInTheDocument();
    expect(screen.getByText("Waktu kirim tidak tersedia")).toBeInTheDocument();
    expect(screen.queryByText("Cuaca")).not.toBeInTheDocument();
    expect(screen.queryByText("Pekerja")).not.toBeInTheDocument();

    rerender(<ManagerSupervisorInformation report={{ ...report, weather: "BERAWAN" }} />);
    expect(screen.getByText("Berawan")).toBeInTheDocument();
    rerender(<ManagerSupervisorInformation report={{ ...report, weather: "CERAH" }} />);
    expect(screen.getByText("Cerah")).toBeInTheDocument();
  });
});

describe("ManagerSupervisorNarrative", () => {
  it("shows a work narrative and optional obstacle and plan", () => {
    render(<ManagerSupervisorNarrative report={report} />);
    expect(screen.getByText("Pekerjaan hari ini")).toBeInTheDocument();
    expect(screen.getByText("Pondasi selesai 40%.")).toBeInTheDocument();
    expect(screen.getByText("Kendala lapangan")).toBeInTheDocument();
    expect(screen.getByText("Rencana berikutnya")).toBeInTheDocument();
  });

  it("uses no-work and empty narrative fallbacks", () => {
    render(<ManagerSupervisorNarrative report={{ ...report, reportType: "NO_WORK", noWorkReason: null, obstaclesText: null, tomorrowPlanText: null }} />);
    expect(screen.getByText("Alasan tidak ada pekerjaan")).toBeInTheDocument();
    expect(screen.getByText("Alasan tidak dicantumkan.")).toBeInTheDocument();
  });

  it("uses the fallback when a work progress description is empty", () => {
    render(<ManagerSupervisorNarrative report={{ ...report, progressText: null, obstaclesText: null, tomorrowPlanText: null }} />);
    expect(screen.getByText("Uraian pekerjaan tidak dicantumkan.")).toBeInTheDocument();
  });
});

describe("ManagerSupervisorPhotos", () => {
  it("shows the empty state when there are no photos", () => {
    render(<ManagerSupervisorPhotos photos={[]} />);
    expect(screen.getByText("0 foto")).toBeInTheDocument();
    expect(screen.getByText("Laporan ini tidak menyertakan foto dokumentasi.")).toBeInTheDocument();
  });

  it("opens a full-size preview from a photo and closes it", () => {
    render(<ManagerSupervisorPhotos photos={[...report.photos, { ...report.photos[0]!, id: "photo-2", storedFileId: "file-2", caption: "", contentPath: "/files/photo-2" }]} />);
    expect(screen.getByRole("img", { name: "Pekerjaan pondasi" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Dokumentasi lapangan 2" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka dokumentasi 1: Pekerjaan pondasi" }));
    expect(screen.getByRole("dialog", { name: "Dokumentasi 1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lihat ukuran penuh dokumentasi 1" }));
    expect(screen.getByRole("dialog", { name: "Dokumentasi 1" })).toBeInTheDocument();
  });
});
