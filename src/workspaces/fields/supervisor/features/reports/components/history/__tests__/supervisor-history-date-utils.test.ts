import { describe, expect, it, vi } from "vitest";
import type { DailyReportListItem } from "../../../types/report.types";
import {
  formatSupervisorHistoryDate,
  formatSupervisorHistoryDateRange,
  formatSupervisorSubmittedAt,
  groupSupervisorHistoryReports,
} from "../supervisor-history-date.utils";

function report(id: string, reportDate: string): DailyReportListItem {
  return {
    id, reportDate, archivedAt: null, reportNumber: id, reportType: "WORK", status: "SUBMITTED",
    isLate: false, lateLabel: null, submittedAt: null, signedByName: null, signedByTitle: null, photoCount: 0,
    area: { id: "area-1", code: "A1", name: "Area Utama" },
    project: { id: "project-1", code: "P1", name: "Proyek Utama", timezone: "Asia/Jakarta" },
    supervisor: { id: "spv-1", name: "Rani", jobTitle: "Supervisor" },
  };
}

describe("supervisor history date formatting", () => {
  it("formats a history date in Indonesian and Jakarta time", () => {
    expect(formatSupervisorHistoryDate("2026-12-23T20:00:00.000Z")).toContain("23 Des 2026");
    expect(formatSupervisorHistoryDate("2026-12-23T20:00:00.000Z")).toContain("Rabu");
  });

  it("shows unavailable copy for missing and invalid submission timestamps", () => {
    expect(formatSupervisorSubmittedAt(null)).toBe("Waktu kirim tidak tersedia");
    expect(formatSupervisorSubmittedAt("not-a-date")).toBe("Waktu kirim tidak tersedia");
  });

  it("formats submission time in the supplied timezone", () => {
    expect(formatSupervisorSubmittedAt("2026-12-23T08:30:00.000Z")).toBe("Dikirim 15:30 WIB");
    expect(formatSupervisorSubmittedAt("2026-12-23T08:30:00.000Z", "Asia/Makassar")).toBe("Dikirim 16:30 WITA");
  });

  it("uses empty parts when the runtime omits date fields", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([]);

    expect(formatSupervisorSubmittedAt("2026-12-23T08:30:00.000Z")).toBe("Dikirim : ");
  });

  it("formats date ranges with both, start-only, end-only, and no dates", () => {
    expect(formatSupervisorHistoryDateRange("2026-12-01", "2026-12-07")).toBe("01/12/2026 – 07/12/2026");
    expect(formatSupervisorHistoryDateRange("2026-12-01")).toBe("Dari 01/12/2026");
    expect(formatSupervisorHistoryDateRange(undefined, "2026-12-07")).toBe("Sampai 07/12/2026");
    expect(formatSupervisorHistoryDateRange()).toBe("Semua tanggal");
  });
});

describe("groupSupervisorHistoryReports", () => {
  it("groups current week, previous week, and older reports in first-seen order", () => {
    const groups = groupSupervisorHistoryReports([
      report("today", "2026-12-23T00:00:00.000Z"),
      report("previous-1", "2026-12-18"),
      report("older", "2026-11-30"),
      report("current-2", "2026-12-22"),
    ], new Date("2026-12-23T06:00:00.000Z"));

    expect(groups.map(({ key, label }) => [key, label])).toEqual([
      ["current-week", "Minggu ini"],
      ["previous-week", "Minggu lalu"],
      ["month-2026-11", "November 2026"],
    ]);
    expect(groups[0]?.reports.map(({ id }) => id)).toEqual(["today", "current-2"]);
  });

  it("uses Monday as the start of a week when the Jakarta date is Sunday", () => {
    const groups = groupSupervisorHistoryReports([
      report("monday", "2026-12-21"),
      report("previous-sunday", "2026-12-20"),
    ], new Date("2026-12-27T04:00:00.000Z"));

    expect(groups.map(({ key }) => key)).toEqual(["current-week", "previous-week"]);
  });

  it("returns no groups for an empty report list", () => {
    expect(groupSupervisorHistoryReports([], new Date("2026-12-23T06:00:00.000Z"))).toEqual([]);
  });
});
