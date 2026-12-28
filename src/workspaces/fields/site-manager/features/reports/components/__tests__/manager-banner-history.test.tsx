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
    expect(screen.getByRole("button", { name: "Mendesak" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Mendesak" })).toHaveAttribute("href", "/fields/site-manager/reports/new?type=URGENT");
  });

  it("renders a preview label without exposing a link action", () => {
    render(<ManagerUrgentBanner preview />);

    expect(screen.getByText("Mendesak")).toHaveAttribute("data-slot", "button");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("ManagerHistoryCard", () => {
  it("shows urgent report with type badge in header and without timeliness or summary preview", () => {
    render(<ManagerHistoryCard item={report} detailBaseHref="/office/site-manager-reports" />);

    expect(screen.getByText("23 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("Mendesak")).toBeInTheDocument();
    expect(screen.queryByText("Terkirim")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Area Utama" })).toBeInTheDocument();
    expect(screen.getByText("Villa Melati")).toBeInTheDocument();
    expect(screen.getByText("3 foto")).toBeInTheDocument();
    expect(screen.queryByText(/Pipa utama mengalami kebocoran/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat detail laporan PRJ-01, Area Utama, 23 Desember 2026" }))
      .toHaveAttribute("href", "/office/site-manager-reports/report-1");
  });

  it("shows Rutin badge in header and timeliness label beside area name for weekly reports", () => {
    const view = render(
      <ManagerHistoryCard item={{ ...report, type: "WEEKLY", statusLabel: "Tepat Waktu", statusTone: "on-time", periodLabel: null, photoCount: undefined, preview: "" }} detailBaseHref="/fields/site-manager/reports" />,
    );

    expect(screen.getByText("23 Des 2026, 09.00")).toBeInTheDocument();
    expect(screen.getByText("Rutin")).toBeInTheDocument();
    expect(screen.getByText("Tepat Waktu")).toBeInTheDocument();
    expect(screen.getByText("3 foto")).toBeInTheDocument();
    expect(screen.queryByText(/Ringkasan dari isi laporan/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lihat detail laporan/ })).toHaveAttribute("href", "/fields/site-manager/reports/report-1");

    view.rerender(
      <ManagerHistoryCard
        item={{ ...report, type: "WEEKLY", statusLabel: "Terlambat", statusTone: "late", periodLabel: null, photoCount: undefined, photos: undefined, preview: "", bodyBlocks: [] }}
        detailBaseHref="/fields/site-manager/reports"
      />,
    );
    expect(screen.getByText("Rutin")).toBeInTheDocument();
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
    expect(screen.getByText("0 foto")).toBeInTheDocument();
    expect(screen.queryByText(/Tidak ada ringkasan laporan/)).not.toBeInTheDocument();
  });
});
