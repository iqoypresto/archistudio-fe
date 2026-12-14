import { Inbox } from "lucide-react";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
export function ManagerFinanceEmpty({ onPrevious, onReset }: { onPrevious: () => void; onReset: () => void }) {
  return <Card className="manager-finance-card manager-finance-empty"><CardContent><span className="manager-finance-empty-icon"><Inbox aria-hidden /></span><h2>Belum ada pengeluaran di periode dan cakupan ini</h2><p>Coba ganti rentang tanggal atau atur ulang filter Anda.</p><div><Button variant="secondary" onClick={onPrevious}>Cek Minggu Lalu</Button><Button variant="outline" onClick={onReset}>Reset Filter</Button></div></CardContent></Card>;
}
