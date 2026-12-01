"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRequestExpenseRevisionMutation } from "@/hooks/expense.hooks";
import type { ApiSurface } from "@/lib/api/api-surface";

export function ExpenseRevisionRequestButton({ expenseId, surface }: { expenseId: string; surface: ApiSurface }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const mutation = useRequestExpenseRevisionMutation();
  async function submit() {
    if (!reason.trim()) return;
    try { await mutation.mutateAsync({ expenseId, reason: reason.trim(), surface }); setOpen(false); setReason(""); toast.success("Permintaan revisi pengeluaran dikirim."); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Permintaan revisi gagal dikirim."); }
  }
  return <><Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>Minta revisi</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>Permintaan Revisi Pengeluaran</DialogTitle><DialogDescription>Jelaskan kesalahan yang perlu dikoreksi Supervisor.</DialogDescription></DialogHeader><Textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} placeholder="Alasan revisi" /><DialogFooter><Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button><Button disabled={!reason.trim() || mutation.isPending} onClick={() => void submit()}>{mutation.isPending ? "Mengirim…" : "Kirim Permintaan"}</Button></DialogFooter></DialogContent></Dialog></>;
}
