import type { PaginatedResponse } from "@/core/types/api.types";
import type { PaymentProofMime } from "@/workspaces/office/features/freelance-payments/types/payment.types";

export type AgentContractStatus = "UNPAID" | "PARTIALLY_PAID" | "PAID";
export type AgentPaymentEntryStatus = "ACTIVE" | "VOIDED";

export interface AgentContractSummaryFields {
  contractId: string;
  contractAmount: string;
  totalPaid: string;
  remaining: string;
  contractStatus: AgentContractStatus;
  activePaymentCount: number;
  totalPaymentCount: number;
  isContractLocked: boolean;
}

export interface AgentListItem extends AgentContractSummaryFields {
  id: string;
  name: string;
  phone: string;
  latestPaidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgentGlobalSummary {
  totalAgents: number;
  totalContractAmount: string;
  totalPaidAmount: string;
  totalRemainingAmount: string;
  unpaidCount: number;
  partiallyPaidCount: number;
  paidCount: number;
}

export type PaginatedAgentsResponse = PaginatedResponse<AgentListItem> & {
  summary: AgentGlobalSummary;
};

export interface AgentPaymentItem {
  id: string;
  agentId: string;
  contractId: string;
  amount: string;
  paidAt: string;
  note: string | null;
  status: AgentPaymentEntryStatus;
  voidReason: string | null;
  voidedAt: string | null;
  voidedById: string | null;
  proofStoredFileId: string;
  proofFileName: string | null;
  proofMimeType: string | null;
  proofSizeBytes: number | null;
  proofContentPath: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface AgentPaymentMutationResult {
  payment: AgentPaymentItem;
  contract: AgentContractSummaryFields;
}

export interface AgentOwnerNoteItem {
  id: string;
  agentId: string;
  ownerId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListAgentsQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: AgentContractStatus;
  sortBy?: "name" | "createdAt" | "remaining";
  sortOrder?: "asc" | "desc";
}

export interface ListAgentPaymentsQueryParams {
  page?: number;
  pageSize?: number;
  includeVoided?: boolean;
}

export interface CreateAgentPayload {
  name: string;
  phone: string;
  contractAmount: string;
}

export interface UpdateAgentPayload {
  name?: string;
  phone?: string;
  contractAmount?: string;
}

export interface CreateAgentPaymentPayload {
  amount: string;
  paidAt: string;
  note?: string | null;
  proof: { storedFileId: string };
}

export interface VoidAgentPaymentPayload {
  reason: string;
}

export interface AgentProofUploadInput {
  file: File;
  contentType: PaymentProofMime;
}
