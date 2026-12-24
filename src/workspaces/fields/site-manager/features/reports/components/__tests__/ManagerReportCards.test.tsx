// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SiteManagerReportListItem, SiteManagerReportObligation } from "../../types/site-manager-report.types";
import { ManagerObligationCard } from "../ManagerObligationCard";
import { ManagerReportMetadata } from "../ManagerReportMetadata";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
}));

const report = (overrides: Partial<SiteManagerReportListItem> = {}): SiteManagerReportListItem => ({
  id: "report-12",
  type: "WEEKLY",
  periodLabel: "14–20 Desember 2026",
  submittedAtLabel: "20 Desember 2026, 16.30",
  typeLabel: "Laporan rutin",
  statusLabel: "Tepat waktu",
  statusTone: "on-time",
  bodyBlocks: [{ type: "paragraph", text: "Pekerjaan berjalan lancar." }],
  submittedAt: "2026-12-20T09:30:00.000Z",
  routineWeekStart: "2026-12-14",
  routineWeekEnd: "2026-12-20",
  area: { id: "area-4", code: "A-04", name: "Area Timur", project: { id: "project-2", code: "P-02", name: "Gedung Utama" } },
  author: { id: "manager-1", name: "Rina" },
  ...overrides,
});

const obligation = (overrides: Partial<SiteManagerReportObligation> = {}): SiteManagerReportObligation => ({
  area: { id: "area-4", code: "A-04", name: "Area Timur", project: { id: "project-2", code: "P-02", name: "Gedung Utama" } },
  weekStart: "2026-12-14",
  weekEnd: "2026-12-20",
  periodLabel: "14–20 Desember 2026",
  deadlineAt: "2026-12-20T10:00:00.000Z",
  deadlineLabel: "20 Desember, 17.00 WIB",
  submissionState: "MISSING",
  timeliness: "DUE",
  statusTone: "due",
  statusLabel: "Perlu dikirim",
  actionLabel: "Buat laporan",
  canCreate: true,
  status: "DUE",
  reportId: null,
  submittedAt: null,
  ...overrides,
});

describe("ManagerReportMetadata", () => {
  it("shows urgent event-date copy and sent, location, author, and status metadata", () => {
    render(<ManagerReportMetadata report={report({
      type: "URGENT",
      typeLabel: "Laporan mendesak",
      periodLabel: "20 Desember 2026",
      statusLabel: "Mendesak",
      statusTone: "urgent",
    })} />);

    expect(screen.getByText("Tanggal Kejadian")).toBeInTheDocument();
    expect(screen.getByText("20 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("Rina (Site Manager)")).toBeInTheDocument();
    expect(screen.getByText("20 Desember 2026, 16.30")).toBeInTheDocument();
    expect(screen.getByText("P-02 · Area Timur")).toBeInTheDocument();
    expect(screen.getByText("Mendesak")).toBeInTheDocument();
  });

  it("prefixes routine periods and uses fallbacks for a missing period and author", () => {
    const { rerender } = render(<ManagerReportMetadata report={report()} />);

    expect(screen.getByText("Periode")).toBeInTheDocument();
    expect(screen.getByText("Minggu 14–20 Desember 2026")).toBeInTheDocument();
    rerender(<ManagerReportMetadata report={report({ periodLabel: null, author: undefined })} />);
    expect(screen.getAllByText("Tidak tersedia")).toHaveLength(2);
  });
});

describe("ManagerObligationCard", () => {
  it("links an on-time submitted obligation to its report and shows period and deadline", () => {
    render(<ManagerObligationCard item={obligation({
      submissionState: "SUBMITTED",
      timeliness: "ON_TIME",
      status: "SUBMITTED",
      statusTone: "submitted",
      statusLabel: "Sudah dikirim",
      actionLabel: "Lihat laporan",
      reportId: "report-12",
      submittedAt: "2026-12-20T09:30:00.000Z",
      canCreate: false,
    })} />);

    expect(screen.getByRole("button", { name: "Lihat laporan" })).toHaveAttribute("href", "/fields/site-manager/reports/report-12");
    expect(screen.getByText("Sudah dikirim")).toBeInTheDocument();
    expect(screen.getByText("Minggu 14–20 Desember 2026")).toBeInTheDocument();
    expect(screen.getByText("Batas: 20 Desember, 17.00 WIB")).toBeInTheDocument();
    expect(document.querySelector(".manager-obligation-submitted-late")).not.toBeInTheDocument();
  });

  it("marks a late submitted obligation while keeping its report link", () => {
    render(<ManagerObligationCard item={obligation({
      submissionState: "SUBMITTED",
      timeliness: "LATE",
      status: "LATE",
      statusTone: "late",
      statusLabel: "Terlambat",
      actionLabel: "Buka laporan",
      reportId: "report-late",
      canCreate: false,
    })} />);

    expect(screen.getByRole("button", { name: "Buka laporan" })).toHaveAttribute("href", "/fields/site-manager/reports/report-late");
    expect(document.querySelector(".manager-obligation-submitted-late")).toBeInTheDocument();
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
  });

  it("links a current missing obligation to the new report form with its area and week", () => {
    render(<ManagerObligationCard item={obligation()} />);

    expect(screen.getByRole("button", { name: "Buat laporan" })).toHaveAttribute(
      "href",
      "/fields/site-manager/reports/new?areaId=area-4&weekStart=2026-12-14",
    );
  });

  it("disables action when an unavailable missing obligation cannot be created", () => {
    render(<ManagerObligationCard item={obligation({ canCreate: false, actionLabel: "Tidak tersedia" })} />);

    expect(screen.getByRole("button", { name: "Tidak tersedia" })).toBeDisabled();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
