"use client";
import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { StoredFileImage } from "@/shared/components/files/StoredFileImage";
import { formatIdDate } from "@/shared/lib/formatters";
import { EXPENSE_CATEGORIES } from "./ExpenseCategories";
import { ManagerFinanceCategoryIcon } from "./ManagerFinanceCategoryIcon";
import type { ExpenseItem } from "./types/expense.types";
import { financeMoney, financeProofs } from "./manager-finance-display";
import { ManagerFinanceProofViewer, type FinanceProofSelection } from "./ManagerFinanceProofViewer";
export function ManagerFinanceTransactions({ items, hideArea = false }: { items: ExpenseItem[]; hideArea?: boolean }) {
  const [selection, setSelection] = useState<FinanceProofSelection | null>(null);
  return <><ul className="manager-finance-transactions">{items.map((item, transaction) => {
    const photos = financeProofs(item);
    const categoryLabel = EXPENSE_CATEGORIES.find(c => c.value === item.category)?.label ?? item.category;
    return <li key={item.id}><Card className="manager-finance-card manager-finance-tx-card"><CardContent>
      <div className="manager-finance-tx-head">
        <ManagerFinanceCategoryIcon category={item.category} />
        <div className="manager-finance-tx-main">
          <strong className="manager-finance-amount">{financeMoney(item.amount)}</strong>
          <p className="manager-finance-tx-category">{categoryLabel}</p>
        </div>
      </div>
      <div className={`manager-finance-tx-meta ${hideArea ? "is-area-detail" : ""}`}>
        {hideArea ? <><span>Pengirim: <strong className="manager-finance-tx-strong">{item.supervisor.name}</strong></span><span>{formatIdDate(item.expenseDate)}</span></> : <>
          <div className="manager-finance-tx-meta-row"><strong className="manager-finance-tx-strong">{item.area.name}</strong><span>{formatIdDate(item.expenseDate)}</span></div>
          <p>Pengirim: <strong className="manager-finance-tx-strong">{item.supervisor.name}</strong></p>
        </>}
      </div>
      {item.description && <p className="manager-finance-tx-note">{item.description}</p>}
      <div className="manager-finance-tx-footer">
        <div className="manager-finance-thumbnails">{photos.slice(0, 3).map((photo, index) => <button key={photo.storedFileId} type="button" aria-label={`Lihat bukti ${index + 1} dari ${photos.length}`} onClick={() => setSelection({ transaction, photo: index })}>
          <StoredFileImage contentPath={photo.contentPath} variant="thumb" alt={`Pratinjau bukti ${index + 1}`} className="manager-finance-thumbnail" fallbackClassName="manager-finance-thumbnail is-loading" />{index === 2 && photos.length > 3 && <span>+{photos.length - 3}</span>}
        </button>)}{!photos.length && <span>Belum ada foto</span>}</div>
        <Button variant="outline" className="manager-finance-proof" disabled={!photos.length} onClick={() => setSelection({ transaction, photo: 0 })}><ImageIcon aria-hidden /><span>Lihat Bukti</span><span className="manager-finance-count-badge">{photos.length}</span></Button>
      </div>
    </CardContent></Card></li>;
  })}</ul><ManagerFinanceProofViewer items={items} selection={selection} onSelect={setSelection} /></>;
}
