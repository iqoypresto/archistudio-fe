// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { OfficeReportTable } from "../OfficeReportTable";
import type { DailyReportListItem } from "../../types/report.types";

const row: DailyReportListItem = {
  id: "r1", reportNumber: "RPT-001", reportDate: "2026-02-01", reportType: "WORK", status: "SUBMITTED",
  isLate: false, lateLabel: null, submittedAt: "2026-02-01T03:00:00Z", archivedAt: null,
  signedByName: null, signedByTitle: null, photoCount: 2,
  project: { id: "p", code: "P", name: "Tower", timezone: "Asia/Jakarta" },
  area: { id: "a", code: "A", name: "Lobby" },
  supervisor: { id: "s", name: "Budi", jobTitle: "Pengawas", role: "SUPERVISOR" },
};
const meta = { page: 1, pageSize: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

describe("Office report table", () => {
  it("shows on-time work reports with mobile and desktop detail links", () => {
    render(<OfficeReportTable data={[row]} meta={meta} onPageChange={() => {}} />);
    expect(screen.getAllByText("Tepat Waktu")).toHaveLength(2);
    expect(screen.getAllByText(/Ada Pekerjaan/)).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Detail" })).toHaveAttribute("href", "/office/reports/r1");
    expect(screen.getByRole("link", { name: "Lihat Detail Laporan" })).toHaveAttribute("href", "/office/reports/r1");
    expect(screen.getAllByText(/10:00/)).toHaveLength(2);
    expect(screen.queryByText(/Diarsipkan/)).not.toBeInTheDocument();
  });

  it("shows Site Manager, missing submission time, late fallback, and archived date", () => {
    render(<OfficeReportTable data={[{ ...row, submittedAt: null, isLate: true, archivedAt: "2026-02-02", reportType: "NO_WORK", supervisor: { ...row.supervisor, role: "SITE_MANAGER" } }]} meta={meta} onPageChange={() => {}} showArchivedAt bare isUpdating />);
    expect(screen.getAllByText("Terlambat")).toHaveLength(2);
    expect(screen.getAllByText(/Tanpa Pekerjaan/)).toHaveLength(2);
    expect(screen.getAllByText(/Site Manager/)).toHaveLength(2);
    expect(screen.getAllByText(/Diarsipkan/)).toHaveLength(2);
    expect(screen.queryByText(/10:00/)).not.toBeInTheDocument();
  });

  it("preserves a custom late label and hides archival information unless requested", () => {
    render(<OfficeReportTable data={[{ ...row, isLate: true, lateLabel: "Terlambat 2 hari", archivedAt: "2026-02-02" }]} meta={meta} onPageChange={() => {}} />);
    expect(screen.getAllByText("Terlambat 2 hari")).toHaveLength(2);
    expect(screen.queryByText(/Diarsipkan/)).not.toBeInTheDocument();
  });
});
