"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { ServerPagination } from "@/shared/components/ui/ServerPagination";
import type { PaginatedResponse } from "@/core/types/api.types";
import { SupervisorPhotoViewer } from "@/workspaces/fields/supervisor/components/SupervisorPhotoViewer";
import type { ExpenseItem } from "../types/expense.types";
import { EXPENSE_CATEGORIES, expenseDateLabel, rupiah } from "../lib/expense.utils";

export function ExpenseHistoryList({ result, onPageChange, updating }: {
  result: PaginatedResponse<ExpenseItem>; onPageChange: (page: number) => void; updating: boolean;
}) {
  const [proof, setProof] = useState<ExpenseItem | null>(null);
  const [active, setActive] = useState(0);
  return <div className="space-y-4" aria-busy={updating || undefined}>
    <ul className="space-y-3">
      {result.data.map(item => {
        const category = EXPENSE_CATEGORIES.find(entry => entry.value === item.category);
        return <li key={item.id} className="space-y-3 rounded-2xl border border-border border-l-4 bg-surface p-4 shadow-[var(--project-card-shadow)]" style={{ borderLeftColor: category?.color }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold">{category?.label}</h3><p className="text-lg font-bold tabular-nums">{rupiah(item.amount)}</p>
          </div>
          <p className="text-sm text-text-secondary">{expenseDateLabel(item.expenseDate)}</p>
          <p className="whitespace-pre-wrap break-words text-base leading-6">{item.description}</p>
          <p className="text-sm text-text-secondary">{item.project.name} / {item.area.name}</p>
          <Button type="button" variant="outline" className="w-full text-base" onClick={() => setProof(item)}><Eye className="size-4" /> Lihat Bukti</Button>
        </li>;
      })}
    </ul>
    <ServerPagination meta={result.meta} onPageChange={onPageChange} isUpdating={updating} />
    <SupervisorPhotoViewer photos={proof ? (proof.proofPhotos?.length ? proof.proofPhotos.map(photo => ({ id: photo.storedFileId, contentPath: photo.contentPath, caption: proof.description })) : [{ id: proof.proofStoredFileId, contentPath: proof.proofContentPath, caption: proof.description }]) : []}
      activeIndex={proof ? active : null} onIndexChange={index => { if (index === null) { setProof(null); setActive(0); } else setActive(index); }} />
  </div>;
}
