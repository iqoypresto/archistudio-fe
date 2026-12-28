"use client";
import { useState } from "react";
import { ReceiptText } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { ManagerFinanceSummary } from "./api/manager-finance.api";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import { financeColor, financeMoney, formatFinancePercent } from "./manager-finance-display";
export function ManagerFinanceChart({ data, title = "Pengeluaran per Kategori", embedded = false }: { data: ManagerFinanceSummary; title?: string; embedded?: boolean }) {
  const [selected, setSelected] = useState<string | null>(null);
  const categories = [...data.categories].sort((a, b) => BigInt(a.amount) === BigInt(b.amount) ? a.category.localeCompare(b.category) : BigInt(a.amount) > BigInt(b.amount) ? -1 : 1);
  const visible = categories.filter(c => BigInt(c.amount) > BigInt(0));
  const zero = categories.filter(c => BigInt(c.amount) === BigInt(0));
  const active = visible.find(c => c.category === selected);
  const label = (key: string) => EXPENSE_CATEGORIES.find(c => c.value === key)?.label ?? key;
  const toggle = (key: string) => setSelected(selected === key ? null : key);
  const zeroNames = zero.map(c => label(c.category)).join(", ");
  const total = BigInt(data.totalAmount);
  const shareOf = (amount: string) => total > BigInt(0) ? Number(BigInt(amount) * BigInt(1000000) / total) / 10000 : 0;
  const body = <>
    {!embedded && <h2>{title}</h2>}
    {visible.length > 0 && <div className="manager-finance-chart">
      <svg viewBox="0 0 220 220" aria-label="Diagram pengeluaran per kategori" className="manager-finance-chart-ring">
        <circle cx="110" cy="110" r="90" fill="none" stroke="var(--sm-rule)" strokeWidth="28" />
        {visible.map((c, index) => {
          const start = visible.slice(0, index).reduce((sum, item) => sum + shareOf(item.amount), 0);
          const share = index === visible.length - 1 ? 100 - start : shareOf(c.amount);
          return <circle key={c.category} cx="110" cy="110" r="90" fill="none" stroke={financeColor(c.category)} strokeWidth="28" pathLength="100"
            strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 110 110)"
            role="button" tabIndex={0} aria-label={`${label(c.category)}: ${financeMoney(c.amount)}, ${formatFinancePercent(c.percentage)}`} aria-pressed={active?.category === c.category}
            style={{ opacity: active && active.category !== c.category ? 0.25 : 1, pointerEvents: "stroke", cursor: "pointer" }}
            onClick={() => toggle(c.category)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(c.category); } }} />;
        })}
      </svg>
      <div className="manager-finance-chart-center" aria-live="polite">
        {active ? <><span>{label(active.category)}</span><strong>{financeMoney(active.amount)}</strong><span>{active.count} transaksi</span></>
          : <><strong>{data.transactionCount} Transaksi</strong><span>Total</span></>}
      </div>
    </div>}
    {visible.length > 0 && <ul className="manager-finance-chart-legend">{visible.map(c => <li key={c.category}><button type="button" aria-pressed={active?.category === c.category} onClick={() => toggle(c.category)}>
      <span className="manager-finance-color-bar" style={{ background: financeColor(c.category) }} />
      <span className="manager-finance-legend-label">{label(c.category)}</span>
      <span className="manager-finance-legend-value"><strong>{financeMoney(c.amount)}</strong> <span>({formatFinancePercent(c.percentage)})</span></span>
    </button></li>)}</ul>}
    {visible.length > 0 && zero.length > 0 && <div className="manager-finance-zero-categories" title={zeroNames ? `${zero.length} kategori lainnya: ${zeroNames}` : undefined}>
      <ReceiptText aria-hidden="true" />
      <span className="manager-finance-zero-label">Belum ada pengeluaran di kategori lain</span>
      <strong className="manager-finance-zero-amount">{financeMoney("0")}</strong>
    </div>}
    {!data.transactionCount && <p className="manager-finance-no-total">Belum ada pengeluaran pada minggu ini.</p>}
  </>;
  return embedded ? <div className="manager-finance-chart-section">{body}</div> : <Card className="manager-finance-card"><CardContent>{body}</CardContent></Card>;
}
