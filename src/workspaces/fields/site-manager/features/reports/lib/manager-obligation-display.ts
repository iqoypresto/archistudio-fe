import type { SiteManagerReportObligation } from "../types/site-manager-report.types";

const shortDate = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", timeZone: "Asia/Jakarta" });
export function managerWeeklyDeadline(weekStart: string) {
  const date = new Date(`${weekStart.slice(0, 10)}T11:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 5);
  return date.toISOString();
}
export function managerWeekRange(weekStart: string) {
  const start = new Date(`${weekStart.slice(0, 10)}T00:00:00Z`);
  const end = new Date(start.getTime() + 6 * 86400000);
  const firstYear = start.getUTCFullYear() === end.getUTCFullYear() ? "" : ` ${start.getUTCFullYear()}`;
  return `${shortDate.format(start)}${firstYear} – ${shortDate.format(end)} ${end.getUTCFullYear()}`;
}
export function managerDeadline(deadlineAt: string) {
  const date = new Date(deadlineAt);
  const day = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(date);
  const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" }).format(date);
  return `${day} · ${time} WIB`;
}
export function managerObligationState(item: Pick<SiteManagerReportObligation, "reportId" | "timeliness" | "canCreate">) {
  if (item.reportId) return { tone: "submitted", label: item.timeliness === "LATE" ? "Terkirim terlambat" : "Terkirim tepat waktu", action: "Lihat Laporan" };
  return item.timeliness === "LATE"
    ? { tone: "late", label: "Terlambat - belum dikirim", action: "Buat Susulan" }
    : { tone: "due", label: "Wajib dibuat", action: "Buat Laporan" };
}
