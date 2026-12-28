import { describe, expect, it } from "vitest";
import type { PaginatedReportsResponse } from "../types/sm-supervisor-report.types";
import { formatSupervisorReportDate, formatSupervisorSubmittedAt, groupSupervisorReportsByPeriod } from "../lib/sm-supervisor-report-date";

const report = (id: string, reportDate: string): PaginatedReportsResponse["data"][number] => ({
  archivedAt: null,
  id,
  reportNumber: id,
  reportDate,
  reportType: "WORK",
  status: "SUBMITTED",
  isLate: false,
  lateLabel: null,
  submittedAt: null,
  signedByName: null,
  signedByTitle: null,
  photoCount: 0,
  area: { id: "a-1", code: "AR-01", name: "Area Dapur" },
  project: { id: "p-1", code: "KDA", name: "Kedai Ahmed", timezone: "Asia/Jakarta" },
  supervisor: { id: "s-1", name: "Budi Santoso", jobTitle: "Supervisor" },
});

describe("sm-supervisor-report-date", () => {
  it("groups reports into current week, previous week, and month-year buckets in Asia/Jakarta", () => {
    const now = new Date("2026-12-29T02:00:00.000Z"); // Selasa, 29 Des 2026 WIB
    const groups = groupSupervisorReportsByPeriod([
      report("r-1", "2026-12-28"),
      report("r-2", "2026-12-26"),
      report("r-3", "2026-12-22"),
      report("r-4", "2026-11-18"),
    ], now);

    expect(groups.map(group => ({ label: group.label, ids: group.reports.map(item => item.id) }))).toEqual([
      { label: "Minggu ini", ids: ["r-1"] },
      { label: "Minggu lalu", ids: ["r-2", "r-3"] },
      { label: "November 2026", ids: ["r-4"] },
    ]);
  });

  it("formats weekday date and submitted time with safe fallback", () => {
    expect(formatSupervisorReportDate("2026-12-26")).toBe("Sabtu, 26 Des 2026");
    expect(formatSupervisorSubmittedAt("2026-12-26T07:53:00.000Z", "Asia/Jakarta")).toBe("Dikirim 14:53 WIB");
    expect(formatSupervisorSubmittedAt(null)).toBe("Waktu kirim tidak tersedia");
    expect(formatSupervisorSubmittedAt("invalid")).toBe("Waktu kirim tidak tersedia");
  });
});
