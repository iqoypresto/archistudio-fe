import { getTodayInJakarta } from "@/shared/lib/formatters";
import type { ExpenseItem } from "./types/expense.types";
const shortDate = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", timeZone: "Asia/Jakarta" });
export function managerWeekRange(weekStart: string) {
  const start = new Date(`${weekStart.slice(0, 10)}T00:00:00Z`);
  const end = new Date(start.getTime() + 6 * 86400000);
  const firstYear = start.getUTCFullYear() === end.getUTCFullYear() ? "" : ` ${start.getUTCFullYear()}`;
  return `${shortDate.format(start)}${firstYear} – ${shortDate.format(end)} ${end.getUTCFullYear()}`;
}
export const financeMoney = (value: string) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(BigInt(value));
export const financeColor = (category: string) => `var(--sm-finance-${category.toLowerCase().replaceAll("_", "-")})`;
export function formatFinancePercent(percentage: number): string {
  if (percentage <= 0) return "0%";
  if (percentage < 1) return "<1%";
  return `${Math.round(percentage)}%`;
}
export function financeWeek(raw: string | null, today = getTodayInJakarta()) {
  const date = new Date(`${today}T00:00:00Z`); date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  const fallback = date.toISOString().slice(0, 10);
  if (!raw) return { weekStart: fallback, validWeek: true };
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T00:00:00Z`) : new Date(NaN);
  const validWeek = Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === raw && parsed.getUTCDay() === 1;
  return { weekStart: validWeek ? raw : fallback, validWeek };
}
export function financeProofs(item: ExpenseItem) {
  const photos = item.proofPhotos?.length ? item.proofPhotos : [{ storedFileId: item.proofStoredFileId, contentPath: item.proofContentPath }];
  return [...new Map(photos.filter(photo => photo.storedFileId && photo.contentPath).map(photo => [photo.storedFileId, photo])).values()];
}
