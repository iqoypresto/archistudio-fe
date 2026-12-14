"use client";
import { useState } from "react";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { ManagerFinanceSummary } from "./api/manager-finance.api";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import { financeColor, financeMoney } from "./manager-finance-display";
export function ManagerFinanceChart({ data, title = "Pengeluaran per Kategori" }: { data: ManagerFinanceSummary; title?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const categories = [...data.categories].sort((a, b) => BigInt(a.amount) === BigInt(b.amount) ? a.category.localeCompare(b.category) : BigInt(a.amount) > BigInt(b.amount) ? -1 : 1);
  const active = categories.find(c => c.category === selected && BigInt(c.amount) > BigInt(0));
  const label = (key: string) => EXPENSE_CATEGORIES.find(c => c.value === key)?.label ?? key;
  const toggle = (key: string) => setSelected(selected === key ? null : key);
  const visible = categories.filter(c => BigInt(c.amount) > BigInt(0));
  const shareOf = (amount: string) => Number(BigInt(amount) * BigInt(1000000) / BigInt(data.totalAmount)) / 10000;
  return <Card className="manager-finance-card"><CardContent><h2>{title}</h2>
    <div className="manager-finance-chart">
      <svg viewBox="0 0 220 220" aria-label="Diagram pengeluaran per kategori" className="manager-finance-chart-ring">
        <circle cx="110" cy="110" r="90" fill="none" stroke="var(--sm-rule)" strokeWidth="28" />
        {visible.map((c, index) => {
          const start = visible.slice(0, index).reduce((sum, item) => sum + shareOf(item.amount), 0);
          const share = index === visible.length - 1 ? 100 - start : shareOf(c.amount);
          return <circle key={c.category} cx="110" cy="110" r="90" fill="none" stroke={financeColor(c.category)} strokeWidth="28" pathLength="100"
            strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 110 110)"
            role="button" tabIndex={0} aria-label={`${label(c.category)}: ${financeMoney(c.amount)}, ${c.percentage}%`} aria-pressed={active?.category === c.category}
            style={{ opacity: active && active.category !== c.category ? 0.25 : 1, pointerEvents: "stroke", cursor: "pointer" }}
            onClick={() => toggle(c.category)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(c.category); } }} />;
        })}
      </svg>
      <div className="manager-finance-chart-center" aria-live="polite"><span>{active ? label(active.category) : "Total pengeluaran"}</span><strong>{financeMoney(active?.amount ?? data.totalAmount)}</strong><span>{active?.count ?? data.transactionCount} transaksi</span></div>
    </div>
    <ul className="manager-finance-chart-legend">{categories.map(c => <li key={c.category}><button type="button" disabled={BigInt(c.amount) === BigInt(0)} aria-pressed={active?.category === c.category} onClick={() => toggle(c.category)}>
      <span className="manager-finance-color" style={{ background: financeColor(c.category) }} /><span>{label(c.category)}</span><strong>{financeMoney(c.amount)}</strong><span>{c.percentage}%</span>
    </button></li>)}</ul>
    {!data.transactionCount && <p className="manager-finance-transaction-meta">Belum ada pengeluaran pada minggu ini.</p>}
  </CardContent></Card>;
}
