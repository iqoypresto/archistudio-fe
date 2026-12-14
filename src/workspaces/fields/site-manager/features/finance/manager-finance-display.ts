import { getTodayInJakarta } from "@/shared/lib/formatters";
import type { ExpenseItem } from "./types/expense.types";
export const financeMoney = (value: string) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(BigInt(value));
export const financeColor = (category: string) => `var(--sm-finance-${category.toLowerCase().replaceAll("_", "-")})`;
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
