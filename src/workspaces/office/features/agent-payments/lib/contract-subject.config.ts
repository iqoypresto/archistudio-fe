import type { ContractPayeeType } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";

export interface ContractSubjectConfig {
  payeeType: ContractPayeeType;
  title: string;
  entityLabel: string;
  entityLower: string;
  apiBasePath: "/hr/agents" | "/hr/freelancers";
  phoneRequired: boolean;
  infoDescription: string;
  namePlaceholder: string;
  phonePlaceholder: string;
}

export const CONTRACT_SUBJECT_CONFIG: Record<ContractPayeeType, ContractSubjectConfig> = {
  AGENT: {
    payeeType: "AGENT",
    title: "Pembayaran Agent",
    entityLabel: "Agent",
    entityLower: "agent",
    apiBasePath: "/hr/agents",
    phoneRequired: true,
    infoDescription:
      "Kelola kontrak Agent, cicilan pembayaran bertahap beserta bukti transfer wajib, pembatalan beralasan (void), dan catatan pribadi khusus Owner.",
    namePlaceholder: "Contoh: PT Material Jaya / Budi Agen",
    phonePlaceholder: "Contoh: 081234567890",
  },
  FREELANCE: {
    payeeType: "FREELANCE",
    title: "Pembayaran Freelance",
    entityLabel: "Freelance",
    entityLower: "freelance",
    apiBasePath: "/hr/freelancers",
    phoneRequired: false,
    infoDescription:
      "Kelola kontrak Freelance, cicilan pembayaran bertahap beserta bukti transfer wajib, pembatalan beralasan (void), dan catatan pribadi khusus Owner.",
    namePlaceholder: "Contoh: Andi Arsitek / Sinta Drafter",
    phonePlaceholder: "Opsional, mis. 081234567890",
  },
};

export function getContractSubjectConfig(
  payeeType: ContractPayeeType = "AGENT",
): ContractSubjectConfig {
  return CONTRACT_SUBJECT_CONFIG[payeeType];
}

export function formatContractPhone(phone: string | null | undefined): string {
  const trimmed = phone?.trim();
  return trimmed ? trimmed : "-";
}

export function hasContractPhone(phone: string | null | undefined): boolean {
  return Boolean(phone?.trim());
}
