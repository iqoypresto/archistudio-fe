"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ProjectFilePreviewDialog } from "@/shared/components/files/ProjectFilePreviewDialog";
import { PaymentProofField } from "@/workspaces/office/features/freelance-payments/components/PaymentProofField";
import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Textarea } from "@/shared/components/ui/textarea";
import { useUploadAgentProofMutation } from "@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import { formatRupiahBigInt, getTodayInJakarta } from "@/shared/lib/formatters";
import {
  agentInstallmentFormSchema,
  normalizeRupiahDigits,
  type AgentInstallmentFormValues,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import { validatePaymentProofFile } from "@/workspaces/office/features/freelance-payments/schemas/payment.validation";
import type {
  AgentListItem,
  ContractPayeeType,
  CreateAgentPaymentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { PaymentProofMime, PaymentProofPayload } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import type { ProjectFilePreviewItem } from "@/shared/components/files/project-file.types";

interface AgentInstallmentFormModalProps {
  payeeType?: ContractPayeeType;
  isOpen: boolean;
  onClose: () => void;
  agent: AgentListItem;
  onSubmit: (payload: CreateAgentPaymentPayload, idempotencyKey: string) => void;
  isSubmitting: boolean;
}

export function AgentInstallmentFormModal({
  payeeType = "AGENT",
  isOpen,
  onClose,
  agent,
  onSubmit,
  isSubmitting,
}: AgentInstallmentFormModalProps) {
  const { entityLabel } = getContractSubjectConfig(payeeType);
  const [proof, setProof] = useState<PaymentProofPayload | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<ProjectFilePreviewItem | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => globalThis.crypto.randomUUID());
  const uploadMutation = useUploadAgentProofMutation(agent.id);

  const { register, control, setValue, setError, handleSubmit, formState: { errors } } = useForm<AgentInstallmentFormValues>({
    resolver: zodResolver(agentInstallmentFormSchema),
    defaultValues: { amount: "", paidAt: getTodayInJakarta(), note: "", proofStoredFileId: "" },
  });

  const amount = useWatch({ control, name: "amount" });
  const normalizedAmount = normalizeRupiahDigits(amount ?? "");
  const resetKey = () => { setIdempotencyKey(globalThis.crypto.randomUUID()); };

  const handleSelectFile = async (file: File) => {
    const validation = validatePaymentProofFile(file);
    if (!validation.valid) { setProofError(validation.message); return; }
    setProofError(null);
    try {
      const uploaded = await uploadMutation.mutateAsync({ file, mimeType: validation.mimeType });
      setProof({
        storedFileId: uploaded.storedFileId,
        fileName: uploaded.fileName,
        mimeType: uploaded.contentType as PaymentProofMime,
        sizeBytes: uploaded.fileSizeBytes,
      });
      setValue("proofStoredFileId", uploaded.storedFileId, { shouldValidate: true });
      resetKey();
    } catch (err) {
      setProofError(err instanceof Error ? err.message : "Gagal mengunggah bukti transfer.");
    }
  };

  const onValidSubmit = (values: AgentInstallmentFormValues) => {
    if (BigInt(values.amount) > BigInt(agent.remaining)) {
      setError("amount", { message: `Nominal tidak boleh melebihi sisa kontrak (${formatRupiahBigInt(agent.remaining)}).` });
      return;
    }
    onSubmit(
      { amount: values.amount, paidAt: values.paidAt, note: values.note || null, proof: { storedFileId: values.proofStoredFileId } },
      idempotencyKey,
    );
  };

  const isBusy = isSubmitting || uploadMutation.isPending;

  return (
    <>
      <Dialog open={isOpen && !previewFile} onOpenChange={(open) => !open && !isBusy && onClose()}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit(onValidSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Catat Pembayaran Cicilan</DialogTitle>
              <DialogDescription className="text-xs">
                {entityLabel}: <strong className="text-text-primary">{agent.name}</strong> · Sisa kontrak:{" "}
                <strong className="text-text-primary">{formatRupiahBigInt(agent.remaining)}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="agent-pay-amount" className="text-xs font-medium">Nominal Dibayarkan (Rp) *</Label>
                  <button
                    type="button"
                    onClick={() => { setValue("amount", agent.remaining, { shouldValidate: true }); resetKey(); }}
                    className="rounded px-1.5 py-1 text-xs font-medium text-text-primary underline underline-offset-4 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Lunasi sisa
                  </button>
                </div>
                <Input
                  id="agent-pay-amount"
                  type="text"
                  inputMode="numeric"
                  value={amount ?? ""}
                  onChange={(e) => { setValue("amount", normalizeRupiahDigits(e.target.value), { shouldValidate: true }); resetKey(); }}
                  placeholder="Contoh: 5000000"
                  className="h-11 tabular-nums sm:h-9 sm:text-xs"
                />
                {normalizedAmount && <p className="text-xs text-text-muted">Pratinjau: {formatRupiahBigInt(normalizedAmount)}</p>}
                {errors.amount && <p className="text-xs text-status-danger-fg">{errors.amount.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="agent-pay-date" className="text-xs font-medium">Tanggal Pembayaran *</Label>
                <Input
                  id="agent-pay-date"
                  type="date"
                  className="h-11 tabular-nums sm:h-9 sm:text-xs"
                  {...register("paidAt", { onChange: resetKey })}
                />
                {errors.paidAt && <p className="text-xs text-status-danger-fg">{errors.paidAt.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="agent-pay-note" className="text-xs font-medium">Keterangan (Opsional)</Label>
                <Textarea
                  id="agent-pay-note"
                  rows={2}
                  maxLength={500}
                  placeholder="Contoh: Transfer BCA Termin 1"
                  className="text-sm sm:text-xs"
                  {...register("note", { onChange: resetKey })}
                />
                {errors.note && <p className="text-xs text-status-danger-fg">{errors.note.message}</p>}
              </div>

              <PaymentProofField
                label="Bukti Transfer (Wajib — JPG/PNG, maks. 2 MB) *"
                proof={proof}
                isUploading={uploadMutation.isPending}
                errorMessage={proofError ?? errors.proofStoredFileId?.message ?? null}
                onSelectFile={(file) => void handleSelectFile(file)}
                onRemoveProof={() => { setProof(null); setValue("proofStoredFileId", "", { shouldValidate: true }); resetKey(); }}
                onPreviewFile={setPreviewFile}
              />
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isBusy} className="h-11 sm:h-9">Batal</Button>
              <Button type="submit" size="sm" disabled={isBusy || !proof} className="h-11 sm:h-9">
                {isSubmitting ? "Menyimpan..." : "Simpan Pembayaran"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ProjectFilePreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </>
  );
}
