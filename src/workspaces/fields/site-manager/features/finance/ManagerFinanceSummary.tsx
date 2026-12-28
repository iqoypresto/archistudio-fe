"use client";
import { ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { ManagerFinanceSummary as Summary } from "./api/manager-finance.api";
import { financeMoney, formatFinancePercent } from "./manager-finance-display";
import { ManagerFinanceChart } from "./ManagerFinanceChart";
export function ManagerFinanceTotal({ data, title = "Total Proyek · Seluruh area berizin", contribution, subtitle }: { data: Summary; title?: string; contribution?: string; subtitle?: string }) {
  return <Card className="manager-finance-card manager-finance-total"><CardContent>
    <div className="manager-finance-total-head">
      <h2>{title}</h2>
      <p className="manager-finance-total-amount">{financeMoney(data.totalAmount)}</p>
      <div className="manager-finance-total-meta"><span>{data.transactionCount} transaksi</span><span>{data.proofPhotoCount} foto bukti</span><span>{contribution ?? `${data.areaBreakdown.length} area berizin`}</span></div>
      {subtitle && <p className="manager-finance-total-sub">{subtitle}</p>}
    </div>
    <ManagerFinanceChart embedded data={data} />
  </CardContent></Card>;
}
export function ManagerFinanceSummary({ data, onArea, onTransactions }: { data: Summary; onArea: (id: string) => void; onTransactions: () => void }) {
  return <div className="manager-finance-summary">
    <section className="manager-finance-areas"><div className="manager-finance-section-title"><h2 className="manager-finance-heading-badge"><span>Rekap per Area</span><span className="manager-finance-count-badge">{data.areaBreakdown.length}</span></h2><Button variant="ghost" onClick={onTransactions}>Lihat Transaksi <ChevronRight aria-hidden /></Button></div>
      {data.areaBreakdown.map(area => <Button key={area.areaId} variant="outline" className="manager-finance-area-card" onClick={() => onArea(area.areaId)}>
        <span className="manager-finance-area-info"><strong>{area.code} · {area.name}</strong><small>{area.transactionCount} transaksi</small><small>{area.supervisors.length ? `Dicatat oleh: ${area.supervisors.map(s => s.name).join(", ")}` : "Tidak ada pengeluaran tercatat"}</small></span>
        <span className="manager-finance-area-amount"><strong>{financeMoney(area.amount)}</strong><small>{formatFinancePercent(area.percentage)} cakupan</small></span><ChevronRight aria-hidden />
      </Button>)}
    </section>
  </div>;
}
