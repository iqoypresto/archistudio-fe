"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { formatIdDate, formatRupiahBigInt } from "@/shared/lib/formatters";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import {
  agentCancelPaymentSchema,
  type AgentCancelPaymentFormValues,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import type {
  AgentPaymentItem,
  ContractPayeeType,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentCancelPaymentDialogProps {
  payeeType?: ContractPayeeType;
  payment: AgentPaymentItem | null;
  onClose: () => void;
  onConfirm: (paymentId: string, reason: string) => void;
  isSubmitting: boolean;
}

export function AgentCancelPaymentDialog({
  payeeType = "AGENT",
  payment,
  onClose,
  onConfirm,
  isSubmitting,
}: AgentCancelPaymentDialogProps) {
  const { entityLabel } = getContractSubjectConfig(payeeType);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AgentCancelPaymentFormValues>({
    resolver: zodResolver(agentCancelPaymentSchema),
    defaultValues: { reason: "" },
  });

  const onValidSubmit = (values: AgentCancelPaymentFormValues) => {
    if (!payment) return;
    onConfirm(payment.id, values.reason);
  };

  return (
    <Dialog open={Boolean(payment)} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onValidSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Batal Pembayaran {entityLabel}</DialogTitle>
            <DialogDescription className="text-xs">
              Transaksi senilai{" "}
              <strong className="text-text-primary">
                {payment ? formatRupiahBigInt(payment.amount) : "-"}
              </strong>{" "}
              pada tanggal {payment ? formatIdDate(payment.paidAt) : "-"} akan ditandai sebagai dibatalkan (tidak dihapus permanen) dan saldo sisa kontrak dihitung ulang otomatis.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason" className="text-xs font-medium">Alasan Pembatalan *</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              maxLength={500}
              placeholder="Contoh: Salah input nominal transfer, akan dicatat ulang dengan bukti terbaru"
              className="text-sm sm:text-xs"
              {...register("reason")}
            />
            {errors.reason && <p className="text-xs text-status-danger-fg">{errors.reason.message}</p>}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting} className="h-11 sm:h-9">
              Kembali
            </Button>
            <Button type="submit" variant="destructive" size="sm" disabled={isSubmitting} className="h-11 sm:h-9">
              {isSubmitting ? "Memproses..." : "Konfirmasi Batal Pembayaran"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
