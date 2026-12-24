// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SiteManagerReportListItem } from "../../types/site-manager-report.types";
import { ManagerHistoryCard } from "../ManagerHistoryCard";
import { ManagerUrgentBanner } from "../ManagerUrgentBanner";

const report: SiteManagerReportListItem = {
  id: "report-1",
  type: "URGENT",
  eventDate: "2026-12-23",
  late: false,
  preview: "Pipa utama mengalami kebocoran.",
  photoCount: 3,
  routineWeekStart: null,
  routineWeekEnd: null,
  periodLabel: "23 Desember 2026",
  submittedAtLabel: "23 Des 2026, 09.00",
  typeLabel: "Mendesak",
  statusLabel: "Terkirim",
  statusTone: "urgent",
  bodyBlocks: [{ type: "paragraph", text: "Ringkasan dari isi laporan." }],
  submittedAt: "2026-12-23T02:00:00.000Z",
  area: {
    id: "area-1",
    code: "A-01",
    name: "Area Utama",
    project: { id: "project-1", code: "PRJ-01", name: "Villa Melati" },
  },
  photos: [
    { storedFileId: "file-1", contentPath: "/files/1", caption: "Pipa", position: 1 },
    { storedFileId: "file-2", contentPath: "/files/2", caption: "Area", position: 2 },
    { storedFileId: "file-3", contentPath: "/files/3", caption: "Detail", position: 3 },
  ],
};

describe("ManagerUrgentBanner", () => {
  it("shows an actionable report link by default", () => {
    render(<ManagerUrgentBanner />);

    expect(screen.getByRole("heading", { name: "Ada kendala darurat di proyek?" })).toBeInTheDocument();
    expect(screen.getByText("Kirim laporan insiden kapan saja")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mendesak" })).toHaveAttribute("href", "/fields/site-manager/reports/new?type=URGENT");
  });

  it("renders a preview label without exposing a link action", () => {
    render(<ManagerUrgentBanner preview />);

    expect(screen.getByText("Mendesak")).toHaveAttribute("data-slot", "button");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("ManagerHistoryCard", () => {
  it("shows urgent report details, explicit photo count and the preview text", () => {
    render(<ManagerHistoryCard item={report} detailBaseHref="/office/site-manager-reports" />);

    expect(screen.getByText("Mendesak • 23 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("Terkirim")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "PRJ-01 · Area Utama" })).toBeInTheDocument();
    expect(screen.getByText("Jumlah Foto: 3 Foto")).toBeInTheDocument();
    expect(screen.getByText("Laporan: Pipa utama mengalami kebocoran.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat detail laporan PRJ-01, Area Utama, 23 Desember 2026" }))
      .toHaveAttribute("href", "/office/site-manager-reports/report-1");
  });

  it("falls back to submitted date, photo-array length and first body block", () => {
    const view = render(
      <ManagerHistoryCard item={{ ...report, type: "WEEKLY", periodLabel: null, photoCount: undefined, preview: "", }} detailBaseHref="/fields/site-manager/reports" />,
    );

    expect(screen.getByText("Rutin • 23 Des 2026, 09.00")).toBeInTheDocument();
    expect(screen.getByText("Jumlah Foto: 3 Foto")).toBeInTheDocument();
    expect(screen.getByText("Laporan: Ringkasan dari isi laporan.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat detail laporan/ })).toHaveAttribute("href", "/fields/site-manager/reports/report-1");

    view.rerender(
      <ManagerHistoryCard
        item={{ ...report, periodLabel: null, photoCount: undefined, photos: undefined, preview: "", bodyBlocks: [] }}
        detailBaseHref="/fields/site-manager/reports"
      />,
    );
    expect(screen.getByText("Jumlah Foto: 0 Foto")).toBeInTheDocument();
    expect(screen.getByText("Laporan: Tidak ada ringkasan laporan.")).toBeInTheDocument();
  });
});
