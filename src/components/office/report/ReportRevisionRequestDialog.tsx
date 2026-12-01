"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRequestReportRevisionMutation } from "@/hooks/report.hooks";
import type { ApiSurface } from "@/lib/api/api-surface";

export function ReportRevisionRequestDialog({ reportId, surface, open, onOpenChange }: { reportId: string; surface: ApiSurface; open: boolean; onOpenChange: (open: boolean) => void }) {
  const [reason, setReason] = useState("");
  const mutation = useRequestReportRevisionMutation();
  async function submit() {
    if (!reason.trim()) return;
    await mutation.mutateAsync({ reportId, reason: reason.trim(), surface });
    setReason(""); onOpenChange(false);
  }
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>Ajukan Revisi Laporan</DialogTitle><DialogDescription>Tuliskan bagian yang perlu diperbaiki. Perubahan isi tetap dilakukan oleh Supervisor.</DialogDescription></DialogHeader><Textarea value={reason} onChange={(event) => setReason(event.target.value)} maxLength={1000} placeholder="Alasan revisi" /><DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button><Button disabled={!reason.trim() || mutation.isPending} onClick={() => void submit()}>{mutation.isPending ? "Mengirim…" : "Kirim Permintaan"}</Button></DialogFooter></DialogContent></Dialog>;
}
