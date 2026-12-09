"use client";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";

export function ExpenseExitDialog({ open, onCancel, onLeave }: { open: boolean; onCancel: () => void; onLeave: () => void }) {
  return <Dialog open={open} onOpenChange={next => { if (!next) onCancel(); }}>
    <SupervisorDialogContent className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] min-w-0 max-w-md overflow-y-auto">
      <DialogHeader><DialogTitle>Tinggalkan catatan pengeluaran?</DialogTitle>
        <DialogDescription>Isian dan foto yang belum disimpan akan hilang jika kamu keluar.</DialogDescription></DialogHeader>
      <div className="flex flex-col gap-3"><Button type="button" onClick={onCancel}>Lanjut mengisi</Button>
        <Button type="button" variant="outline" onClick={onLeave}>Keluar tanpa menyimpan</Button></div>
    </SupervisorDialogContent>
  </Dialog>;
}
