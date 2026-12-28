"use client";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";

export function ExpenseExitDialog({ open, onCancel, onLeave }: { open: boolean; onCancel: () => void; onLeave: () => void }) {
  return <Dialog open={open} onOpenChange={next => { if (!next) onCancel(); }}>
    <SupervisorDialogContent showCloseButton={false} className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] min-w-0 max-w-sm gap-5 overflow-y-auto p-5 text-center sm:p-6">
      <DialogHeader className="items-center gap-2 pr-0 text-center">
        <DialogTitle className="spv-text-title text-center">Tinggalkan catatan pengeluaran?</DialogTitle>
        <DialogDescription className="spv-text-body text-center">Isian dan foto yang belum disimpan akan hilang jika kamu keluar.</DialogDescription>
      </DialogHeader>
      <div className="spv-expense-dialog-actions grid grid-cols-2 gap-3">
        <Button type="button" onClick={onCancel} className="spv-touch min-w-0">Lanjut</Button>
        <Button type="button" variant="outline" onClick={onLeave} className="spv-touch spv-expense-dialog-btn-outline min-w-0">Keluar</Button>
      </div>
    </SupervisorDialogContent>
  </Dialog>;
}
