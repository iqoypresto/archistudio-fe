import type { ExpenseSummary } from "../types/expense.types";
import { EXPENSE_CATEGORIES, rupiah } from "../lib/expense.utils";

export function ExpenseSummaryCard({ summary, currentWeek }: { summary: ExpenseSummary; currentWeek: boolean }) {
  const stops = summary.categories.filter(item => Number(item.amount) > 0).reduce<{ offset: number; stops: string[] }>((acc, item) => {
    const color = EXPENSE_CATEGORIES.find(entry => entry.value === item.category)?.color ?? "var(--expense-other)";
    const next = acc.offset + item.percentage;
    return { offset: next, stops: [...acc.stops, `${color} ${acc.offset}% ${next}%`] };
  }, { offset: 0, stops: [] }).stops;
  return <section aria-label="Ringkasan pengeluaran" className="rounded-2xl border border-border bg-surface p-5">
    <p className="text-center text-base font-medium text-text-secondary">Total Pengeluaran {currentWeek ? "Minggu Ini" : "Minggu Terpilih"}</p>
    <p className="mt-2 break-words text-center text-3xl font-bold tracking-tight text-text-primary tabular-nums">{rupiah(summary.totalAmount)}</p>
    {stops.length ? <>
      <div role="img" aria-label="Diagram pengeluaran per kategori; rincian tersedia di bawah" className="mx-auto my-6 size-44 rounded-full border border-border" style={{ background: `conic-gradient(${stops.join(", ")})` }} />
      <dl className="space-y-3">
        {summary.categories.map(item => {
          const category = EXPENSE_CATEGORIES.find(entry => entry.value === item.category);
          return <div key={item.category} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-l-4 pl-3" style={{ borderColor: category?.color }}>
            <dt className="text-base text-text-secondary">{category?.label}</dt>
            <dd className="text-right text-base font-semibold tabular-nums">{rupiah(item.amount)}<span className="block text-sm font-normal text-text-secondary">{item.percentage}%</span></dd>
          </div>;
        })}
      </dl>
    </> : <p className="mt-5 text-center text-base text-text-secondary">Belum ada pengeluaran pada minggu ini.</p>}
  </section>;
}
