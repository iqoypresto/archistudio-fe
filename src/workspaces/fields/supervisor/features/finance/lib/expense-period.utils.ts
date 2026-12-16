import { expenseDateLabel, mondayOf, shiftDays, todayJakarta } from "./expense.utils";

export function expenseWeekLabel(week: string) {
  const current = mondayOf(todayJakarta());
  return week === current ? "Minggu Ini" : week === shiftDays(current, -7) ? "Minggu Lalu" : expenseDateLabel(week);
}
export function expenseWeekRange(week: string) {
  const end = shiftDays(week, 6);
  const full = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const start = week.slice(0, 7) === end.slice(0, 7) ? String(Number(week.slice(8))) : new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(week));
  return `${start} - ${full.format(new Date(end))}`;
}
export function expenseMonthOptions(earliest: string | null) {
  if (!earliest) return [];
  const result = []; const date = new Date(`${todayJakarta().slice(0, 7)}-01T00:00:00Z`);
  while (date.toISOString().slice(0, 7) >= earliest.slice(0, 7) && result.length < 120) {
    result.push({ value: date.toISOString().slice(0, 7), label: new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" }).format(date) });
    date.setUTCMonth(date.getUTCMonth() - 1);
  }
  return result;
}
