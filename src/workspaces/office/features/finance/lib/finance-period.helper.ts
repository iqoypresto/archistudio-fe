import { formatRupiahBigInt, getTodayInJakarta } from "@/shared/lib/formatters";
import type {
  ExpenseCategory,
  ExpenseItem,
  ExpensePeriod,
  ExpenseProofPhoto,
  ExpenseSortBy,
} from "@/workspaces/office/features/finance/types/expense.types";

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const SHORT_MONTHS_ID = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
] as const;

const LONG_MONTHS_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  MEAL: "Konsumsi",
  TRANSPORT_FUEL: "Transportasi & BBM",
  LODGING: "Penginapan",
  MATERIAL_SUPPLIES: "Material & Perlengkapan",
  OTHER: "Lainnya",
};

export const CATEGORY_OPTIONS: readonly { value: ExpenseCategory; label: string }[] = [
  { value: "MEAL", label: CATEGORY_LABELS.MEAL },
  { value: "TRANSPORT_FUEL", label: CATEGORY_LABELS.TRANSPORT_FUEL },
  { value: "LODGING", label: CATEGORY_LABELS.LODGING },
  { value: "MATERIAL_SUPPLIES", label: CATEGORY_LABELS.MATERIAL_SUPPLIES },
  { value: "OTHER", label: CATEGORY_LABELS.OTHER },
] as const;

export const PERIOD_OPTIONS: readonly { value: ExpensePeriod; label: string }[] = [
  { value: "daily", label: "Harian" },
  { value: "weekly", label: "Mingguan" },
  { value: "monthly", label: "Bulanan" },
] as const;

export const SORT_OPTIONS: readonly { value: ExpenseSortBy; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "highest", label: "Nominal Tertinggi" },
] as const;

export const PROJECT_STATUS_LABELS: Record<string, string> = {
  BERJALAN: "Berjalan",
  PERSIAPAN: "Persiapan",
  SELESAI: "Selesai",
};

export const PERIOD_TOTAL_TITLES: Record<ExpensePeriod, string> = {
  daily: "Total pengeluaran harian",
  weekly: "Total pengeluaran mingguan",
  monthly: "Total pengeluaran bulanan",
};

export const PERIOD_NAV_LABELS: Record<ExpensePeriod, { prev: string; next: string; input: string }> = {
  daily: { prev: "Hari sebelumnya", next: "Hari berikutnya", input: "Pilih tanggal" },
  weekly: { prev: "Minggu sebelumnya", next: "Minggu berikutnya", input: "Pilih tanggal dalam minggu" },
  monthly: { prev: "Bulan sebelumnya", next: "Bulan berikutnya", input: "Pilih bulan" },
};

function parseIsoUtcParts(dateValue: string): { year: number; monthIndex: number; day: number } {
  const normalized = dateValue.trim().slice(0, 10);
  const match = ISO_DATE_PATTERN.exec(normalized);
  if (!match) {
    const fallback = getTodayInJakarta();
    const fb = ISO_DATE_PATTERN.exec(fallback);
    return { year: Number(fb?.[1] ?? 2026), monthIndex: Number(fb?.[2] ?? 1) - 1, day: Number(fb?.[3] ?? 1) };
  }
  return { year: Number(match[1]), monthIndex: Number(match[2]) - 1, day: Number(match[3]) };
}

function toIsoUtc(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function getDefaultFinanceAnchorDate(): string {
  return getTodayInJakarta();
}

export function resolveFinancePeriodRange(
  period: ExpensePeriod,
  anchorDate: string,
): { dateFrom: string; dateTo: string } {
  const { year, monthIndex, day } = parseIsoUtcParts(anchorDate);
  const baseUtc = Date.UTC(year, monthIndex, day);

  if (period === "daily") {
    const iso = toIsoUtc(baseUtc);
    return { dateFrom: iso, dateTo: iso };
  }

  if (period === "weekly") {
    const dayOfWeek = new Date(baseUtc).getUTCDay();
    const offsetToMonday = (dayOfWeek + 6) % 7;
    const mondayUtc = Date.UTC(year, monthIndex, day - offsetToMonday);
    const sundayUtc = Date.UTC(year, monthIndex, day - offsetToMonday + 6);
    return { dateFrom: toIsoUtc(mondayUtc), dateTo: toIsoUtc(sundayUtc) };
  }

  const firstDayUtc = Date.UTC(year, monthIndex, 1);
  const lastDayUtc = Date.UTC(year, monthIndex + 1, 0);
  return { dateFrom: toIsoUtc(firstDayUtc), dateTo: toIsoUtc(lastDayUtc) };
}

export function shiftFinanceAnchorDate(
  period: ExpensePeriod,
  anchorDate: string,
  delta: -1 | 1,
): string {
  const { year, monthIndex, day } = parseIsoUtcParts(anchorDate);
  if (period === "daily") return toIsoUtc(Date.UTC(year, monthIndex, day + delta));
  if (period === "weekly") return toIsoUtc(Date.UTC(year, monthIndex, day + delta * 7));

  const targetMonthStart = new Date(Date.UTC(year, monthIndex + delta, 1));
  const targetYear = targetMonthStart.getUTCFullYear();
  const targetMonth = targetMonthStart.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return toIsoUtc(Date.UTC(targetYear, targetMonth, Math.min(day, daysInMonth)));
}

export function formatFinanceDate(dateValue: string): string {
  const normalized = dateValue?.trim().slice(0, 10) ?? "";
  const match = ISO_DATE_PATTERN.exec(normalized);
  if (!match) return "-";
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = SHORT_MONTHS_ID[monthIndex];
  return monthLabel ? `${day} ${monthLabel} ${year}` : "-";
}

export function formatFinancePeriodLabel(
  period: ExpensePeriod,
  dateFrom: string,
  dateTo: string,
): string {
  const start = parseIsoUtcParts(dateFrom);
  if (period === "daily") {
    return `${start.day} ${SHORT_MONTHS_ID[start.monthIndex]} ${start.year}`;
  }
  if (period === "monthly") {
    return `${LONG_MONTHS_ID[start.monthIndex]} ${start.year}`;
  }
  const end = parseIsoUtcParts(dateTo);
  if (start.year !== end.year) {
    return `${start.day} ${SHORT_MONTHS_ID[start.monthIndex]} ${start.year} – ${end.day} ${SHORT_MONTHS_ID[end.monthIndex]} ${end.year}`;
  }
  return `${start.day} ${SHORT_MONTHS_ID[start.monthIndex]} – ${end.day} ${SHORT_MONTHS_ID[end.monthIndex]} ${end.year}`;
}

export function pickDefaultFinanceProjectId(
  projects: readonly { id: string; status: string }[],
): string {
  const running = projects.find((project) => project.status === "BERJALAN");
  return running?.id ?? projects[0]?.id ?? "";
}

export function formatFinanceRupiah(value: string | number): string {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^-?\d+$/.test(trimmed)) return formatRupiahBigInt(trimmed);
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? formatRupiahBigInt(Math.round(parsed)) : "Rp 0";
  }
  return Number.isFinite(value) ? formatRupiahBigInt(Math.round(value)) : "Rp 0";
}

export function extractExpenseProofPhotos(item: ExpenseItem): ExpenseProofPhoto[] {
  if (item.proofPhotos && item.proofPhotos.length > 0) {
    return [...item.proofPhotos].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  if (!item.proofStoredFileId || !item.proofContentPath) return [];
  return [{ storedFileId: item.proofStoredFileId, sortOrder: 0, contentPath: item.proofContentPath }];
}
