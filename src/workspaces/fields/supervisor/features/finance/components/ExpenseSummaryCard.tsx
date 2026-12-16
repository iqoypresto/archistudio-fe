import type { ExpenseSummary } from "../types/expense.types";
import { EXPENSE_CATEGORIES, rupiah } from "../lib/expense.utils";
import { ReceiptText } from "lucide-react";

export function ExpenseSummaryCard({ summary, currentWeek }: { summary: ExpenseSummary; currentWeek: boolean }) {
  const positive = summary.categories.filter(item => Number(item.amount) > 0);
  const zero = summary.categories.filter(item => Number(item.amount) === 0);
  const stops = positive.reduce<{ offset: number; stops: string[] }>((acc, item) => {
    const color = EXPENSE_CATEGORIES.find(entry => entry.value === item.category)?.color ?? "var(--expense-other)";
    const next = acc.offset + item.percentage;
    return { offset: next, stops: [...acc.stops, `${color} ${acc.offset}% ${next}%`] };
  }, { offset: 0, stops: [] }).stops;
  const count = summary.categories.reduce((sum, item) => sum + item.count, 0);
  return <div className="spv-finance-totals">
    <p className="spv-finance-total">{rupiah(summary.totalAmount)}</p>
    {positive.length ? <>
      <div role="img" aria-label={`Diagram donat pengeluaran, ${count} transaksi; rincian kategori tersedia di bawah`} className="spv-finance-donut" style={{ background: `conic-gradient(${stops.join(", ")})` }}>
        <div><strong>{count} Transaksi</strong><span>Total</span></div>
      </div>
      <dl className="spv-finance-legend">{positive.map(item => {
        const category = EXPENSE_CATEGORIES.find(entry => entry.value === item.category);
        return <div key={item.category}><dt><i aria-hidden="true" style={{ background: category?.color }} />{category?.label}</dt><dd>{rupiah(item.amount)} ({Math.round(item.percentage)}%)</dd></div>;
      })}</dl>
      {zero.length > 0 && <p className="spv-finance-zero-categories"><ReceiptText aria-hidden="true" /><span>{zero.length} kategori lainnya ({zero.map(item => EXPENSE_CATEGORIES.find(c => c.value === item.category)?.label).join(", ")})</span><strong>{rupiah(0)}</strong></p>}
    </> : <p className="spv-finance-no-total">Belum ada pengeluaran pada {currentWeek ? "minggu ini" : "minggu yang dipilih"}.</p>}
  </div>;
}
