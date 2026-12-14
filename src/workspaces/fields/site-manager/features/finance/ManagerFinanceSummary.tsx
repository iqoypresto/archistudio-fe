"use client";
import { ChevronRight } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import type { ManagerFinanceSummary as Summary } from "./api/manager-finance.api";
import { financeMoney } from "./manager-finance-display";
import { ManagerFinanceChart } from "./ManagerFinanceChart";
export function ManagerFinanceTotal({ data, title = "Total Proyek · Seluruh area berizin", contribution }: { data: Summary; title?: string; contribution?: string }) {
  return <Card className="manager-finance-card manager-finance-total"><CardContent><h2>{title}</h2><p>{financeMoney(data.totalAmount)}</p>
    <div><span>{data.transactionCount} transaksi</span><span>{data.proofPhotoCount} foto bukti</span><span>{contribution ?? `${data.areaBreakdown.length} area berizin`}</span></div>
  </CardContent></Card>;
}
export function ManagerFinanceSummary({ data, onArea, onTransactions }: { data: Summary; onArea: (id: string) => void; onTransactions: () => void }) {
  return <div className="manager-finance-summary"><ManagerFinanceChart data={data} />
    <section className="manager-finance-areas"><div className="manager-finance-section-title"><h2>Rekap per Area ({data.areaBreakdown.length})</h2><Button variant="ghost" onClick={onTransactions}>Lihat Transaksi <ChevronRight aria-hidden /></Button></div>
      {data.areaBreakdown.map(area => <Button key={area.areaId} variant="outline" className="manager-finance-area-card" onClick={() => onArea(area.areaId)}>
        <span><strong>{area.code} · {area.name}</strong><small>{area.transactionCount} transaksi</small><small>{area.supervisors.length ? `Dicatat oleh: ${area.supervisors.map(s => s.name).join(", ")}` : "Tidak ada pengeluaran tercatat"}</small></span>
        <span><strong>{financeMoney(area.amount)}</strong><small>{area.percentage}% dari cakupan proyek</small></span><ChevronRight aria-hidden />
      </Button>)}
    </section>
  </div>;
}
