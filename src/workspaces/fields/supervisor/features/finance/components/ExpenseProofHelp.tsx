"use client";

import { Info } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { SupervisorDialogContent } from "@/workspaces/fields/supervisor/components/SupervisorDialog";

export function ExpenseProofHelp() {
  return <div className="flex min-w-0 flex-wrap items-center gap-x-2">
    <p id="expense-proof-help" className="spv-text-label text-text-secondary">Foto struk atau nota (JPG, PNG, atau HEIC/HEIF).</p>
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="ghost" className="spv-touch gap-1 px-1 spv-text-label text-primary" />}>
        <Info className="size-4" />Ketentuan foto
      </DialogTrigger>
      <SupervisorDialogContent className="max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] min-w-0 max-w-md overflow-y-auto [overflow-wrap:anywhere]">
        <DialogHeader><DialogTitle>Ketentuan bukti foto</DialogTitle>
          <DialogDescription>Gunakan foto struk, nota, atau bukti pengeluaran yang terbaca jelas.</DialogDescription></DialogHeader>
        <ul className="list-disc space-y-2 pl-5 spv-text-label ">
          <li>Maksimal 10 foto, format JPG, PNG, atau HEIC/HEIF. Foto JPG/PNG dikompresi otomatis sebelum diunggah.</li>
          <li>Ukuran hasil maksimal 5 MiB (foto HEIC/HEIF sumber maksimal 5 MiB).</li>
          <li>Tunggu status Siap diunggah sebelum meninjau dan menyimpan catatan.</li>
        </ul>
      </SupervisorDialogContent>
    </Dialog>
  </div>;
}
