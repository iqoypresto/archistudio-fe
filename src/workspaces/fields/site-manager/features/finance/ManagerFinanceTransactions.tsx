"use client";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent } from "@/shared/components/ui/card";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { formatIdDate } from "@/shared/lib/formatters";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import type { ExpenseItem } from "./types/expense.types";
import { financeMoney, financeProofs } from "./manager-finance-display";
import { ManagerFinanceProofViewer, type FinanceProofSelection } from "./ManagerFinanceProofViewer";
export function ManagerFinanceTransactions({ items, hideArea = false }: { items: ExpenseItem[]; hideArea?: boolean }) {
  const [selection, setSelection] = useState<FinanceProofSelection | null>(null);
  return <><ul className="manager-finance-transactions">{items.map((item, transaction) => {
    const photos = financeProofs(item);
    return <li key={item.id}><Card className="manager-finance-card"><CardContent>
      <div className="manager-finance-transaction-top">{!hideArea && <Badge variant="secondary" className="manager-finance-category">{item.area.name}</Badge>}<span>{formatIdDate(item.expenseDate)}</span><span>SPV: {item.supervisor.name}</span></div>
      <div className="manager-finance-transaction-value"><strong className="manager-finance-amount">{financeMoney(item.amount)}</strong><Badge variant="secondary" className="manager-finance-category">{EXPENSE_CATEGORIES.find(c => c.value === item.category)?.label}</Badge></div>
      <p className="manager-finance-description">{item.description}</p>
      <div className="manager-finance-thumbnails">{photos.slice(0, 3).map((photo, index) => <button key={photo.storedFileId} type="button" aria-label={`Lihat bukti ${index + 1} dari ${photos.length}`} onClick={() => setSelection({ transaction, photo: index })}>
        <StoredFileImage contentPath={photo.contentPath} variant="thumb" alt={`Thumbnail bukti ${index + 1}`} className="manager-finance-thumbnail" />{index === 2 && photos.length > 3 && <span>+{photos.length - 3}</span>}
      </button>)}<span>{photos.length} foto bukti</span></div>
      <Button variant="outline" className="manager-finance-proof" disabled={!photos.length} onClick={() => setSelection({ transaction, photo: 0 })}><ImageIcon aria-hidden />Lihat Bukti ({photos.length})</Button>
    </CardContent></Card></li>;
  })}</ul><ManagerFinanceProofViewer items={items} selection={selection} onSelect={setSelection} /></>;
}
