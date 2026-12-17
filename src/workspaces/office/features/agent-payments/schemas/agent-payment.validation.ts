import { z } from "zod";
import { formatRupiahInput } from "@/shared/lib/formatters";
import type {
  AgentContractStatus,
  ContractPayeeType,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

export { formatRupiahInput };

const PHONE_REGEX = /^[0-9+\-\s()]{6,25}$/;
const POSITIVE_INT_REGEX = /^[1-9]\d{0,17}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const contractAmountSchema = z
  .string()
  .transform((v) => normalizeRupiahDigits(v))
  .refine((v) => POSITIVE_INT_REGEX.test(v), "Nilai kontrak harus berupa angka bulat lebih dari 0.");

export function normalizeRupiahDigits(raw: string): string {
  return raw.replace(/[^0-9]/g, "").replace(/^0+(?=\d)/, "");
}

export function getAgentStatusLabel(status: AgentContractStatus): string {
  if (status === "PAID") return "Lunas";
  if (status === "PARTIALLY_PAID") return "Sebagian Dibayar";
  return "Belum Dibayar";
}

export function getAgentStatusTone(status: AgentContractStatus): "success" | "warning" | "danger" {
  if (status === "PAID") return "success";
  if (status === "PARTIALLY_PAID") return "warning";
  return "danger";
}

export const agentContractFormSchema = z.object({
  name: z.string().trim().min(1, "Nama Agent wajib diisi.").max(120, "Nama maksimal 120 karakter."),
  phone: z
    .string()
    .trim()
    .min(6, "Nomor HP wajib diisi minimal 6 karakter.")
    .max(25, "Nomor HP maksimal 25 karakter.")
    .regex(PHONE_REGEX, "Format nomor HP tidak valid."),
  contractAmount: contractAmountSchema,
});

export const freelanceContractFormSchema = z.object({
  name: z.string().trim().min(1, "Nama Freelance wajib diisi.").max(120, "Nama maksimal 120 karakter."),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v.length === 0 || (v.length >= 6 && v.length <= 25 && PHONE_REGEX.test(v)),
      "Format nomor HP tidak valid.",
    ),
  contractAmount: contractAmountSchema,
});

export function getContractFormSchema(payeeType: ContractPayeeType = "AGENT") {
  return payeeType === "FREELANCE" ? freelanceContractFormSchema : agentContractFormSchema;
}

export const agentInstallmentFormSchema = z.object({
  amount: z
    .string()
    .transform((v) => normalizeRupiahDigits(v))
    .refine((v) => POSITIVE_INT_REGEX.test(v), "Nominal pembayaran harus lebih dari 0."),
  paidAt: z.string().regex(DATE_REGEX, "Tanggal pembayaran wajib berformat YYYY-MM-DD."),
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").optional(),
  proofStoredFileId: z.string().uuid("Bukti transfer wajib diunggah terlebih dahulu."),
});

export const agentCancelPaymentSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Alasan pembatalan minimal 3 karakter.")
    .max(500, "Alasan pembatalan maksimal 500 karakter."),
});

export const agentOwnerNoteSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Isi catatan pribadi tidak boleh kosong.")
    .max(2000, "Catatan maksimal 2000 karakter."),
});

export type AgentContractFormValues = z.infer<typeof agentContractFormSchema>;
export type AgentInstallmentFormValues = z.infer<typeof agentInstallmentFormSchema>;
export type AgentCancelPaymentFormValues = z.infer<typeof agentCancelPaymentSchema>;
