"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { formatRupiahBigInt } from "@/shared/lib/formatters";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import {
  getContractFormSchema,
  normalizeRupiahDigits,
  type AgentContractFormValues,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";
import type {
  AgentListItem,
  ContractPayeeType,
  CreateAgentPayload,
  UpdateAgentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

interface AgentContractFormModalProps {
  payeeType?: ContractPayeeType;
  isOpen: boolean;
  onClose: () => void;
  agentToEdit?: AgentListItem | null;
  onSubmitCreate: (payload: CreateAgentPayload) => void;
  onSubmitUpdate: (agentId: string, payload: UpdateAgentPayload) => void;
  isSubmitting: boolean;
}

export function AgentContractFormModal({
  payeeType = "AGENT",
  isOpen,
  onClose,
  agentToEdit,
  onSubmitCreate,
  onSubmitUpdate,
  isSubmitting,
}: AgentContractFormModalProps) {
  const subject = getContractSubjectConfig(payeeType);
  const isEdit = Boolean(agentToEdit);
  const isContractLocked = Boolean(agentToEdit?.isContractLocked);

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<AgentContractFormValues>({
    resolver: zodResolver(getContractFormSchema(payeeType)),
    defaultValues: {
      name: agentToEdit?.name ?? "",
      phone: agentToEdit?.phone ?? "",
      contractAmount: agentToEdit?.contractAmount ?? "",
    },
  });

  const contractAmount = useWatch({ control, name: "contractAmount" });
  const normalizedPreview = normalizeRupiahDigits(contractAmount ?? "");

  const onValidSubmit = (values: AgentContractFormValues) => {
    const phone = subject.phoneRequired ? values.phone : values.phone.trim() || null;
    if (agentToEdit) {
      const payload: UpdateAgentPayload = {
        name: values.name,
        phone,
        ...(!isContractLocked && { contractAmount: values.contractAmount }),
      };
      onSubmitUpdate(agentToEdit.id, payload);
      return;
    }
    onSubmitCreate({ name: values.name, phone, contractAmount: values.contractAmount });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onValidSubmit)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isEdit ? `Edit Profil & Kontrak ${subject.entityLabel}` : `Tambah ${subject.entityLabel} Baru`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {subject.phoneRequired
                ? "Nama, nomor HP, dan nilai kontrak wajib diisi. Pembayaran dapat dicicil bertahap hingga lunas."
                : "Nama dan nilai kontrak wajib diisi (nomor HP opsional). Pembayaran dapat dicicil bertahap hingga lunas."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="contract-payee-name" className="text-xs font-medium">
                Nama {subject.entityLabel} *
              </Label>
              <Input
                id="contract-payee-name"
                maxLength={120}
                placeholder={subject.namePlaceholder}
                className="h-11 sm:h-9 sm:text-xs"
                {...register("name")}
              />
              {errors.name && <p className="text-xs text-status-danger-fg">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contract-payee-phone" className="text-xs font-medium">
                {subject.phoneRequired ? "Nomor HP *" : "Nomor HP (Opsional)"}
              </Label>
              <Input
                id="contract-payee-phone"
                type="tel"
                maxLength={25}
                placeholder={subject.phonePlaceholder}
                className="h-11 tabular-nums sm:h-9 sm:text-xs"
                {...register("phone")}
              />
              {errors.phone && <p className="text-xs text-status-danger-fg">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contract-payee-amount" className="text-xs font-medium">
                Nilai Kontrak (Rp) *
              </Label>
              <Input
                id="contract-payee-amount"
                type="text"
                inputMode="numeric"
                disabled={isContractLocked}
                value={contractAmount ?? ""}
                onChange={(e) =>
                  setValue("contractAmount", normalizeRupiahDigits(e.target.value), { shouldValidate: true })
                }
                placeholder="Contoh: 25000000"
                className="h-11 tabular-nums sm:h-9 sm:text-xs"
              />
              {normalizedPreview && (
                <p className="text-xs text-text-muted">Pratinjau: {formatRupiahBigInt(normalizedPreview)}</p>
              )}
              {errors.contractAmount && (
                <p className="text-xs text-status-danger-fg">{errors.contractAmount.message}</p>
              )}
              {isContractLocked && (
                <p className="flex items-center gap-1.5 text-xs text-status-warning-fg">
                  <Lock className="size-3.5 shrink-0" />
                  Nilai kontrak dikunci permanen setelah pembayaran pertama tercatat.
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting} className="h-11 sm:h-9">
              Batal
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="h-11 sm:h-9">
              {isSubmitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : `Simpan ${subject.entityLabel}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
