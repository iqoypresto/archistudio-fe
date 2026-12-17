import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type {
  AgentListItem,
  AgentOwnerNoteItem,
  AgentPaymentItem,
  AgentPaymentMutationResult,
  CancelAgentPaymentPayload,
  ContractPayeeType,
  CreateAgentPayload,
  CreateAgentPaymentPayload,
  ListAgentPaymentsQueryParams,
  ListAgentsQueryParams,
  PaginatedAgentsResponse,
  UpdateAgentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { PaymentProofMime } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import { api } from "@/core/api/http-client";
import { uploadApi } from "@/core/api/upload.api";

function getBasePath(payeeType: ContractPayeeType = "AGENT"): string {
  return `/office${getContractSubjectConfig(payeeType).apiBasePath}`;
}

function normalizeCreatePayload(
  payload: CreateAgentPayload,
  payeeType: ContractPayeeType,
): CreateAgentPayload {
  if (payeeType !== "FREELANCE") return payload;
  const trimmed = payload.phone?.trim() ?? "";
  return { ...payload, phone: trimmed ? trimmed : null };
}

function normalizeUpdatePayload(
  payload: UpdateAgentPayload,
  payeeType: ContractPayeeType,
): UpdateAgentPayload {
  if (payeeType !== "FREELANCE" || payload.phone === undefined) return payload;
  const trimmed = payload.phone?.trim() ?? "";
  return { ...payload, phone: trimmed ? trimmed : null };
}

export const agentPaymentApi = {
  async listAgents(
    params?: ListAgentsQueryParams,
    signal?: AbortSignal,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<PaginatedAgentsResponse> {
    const res = await api.get<PaginatedAgentsResponse>(getBasePath(payeeType), { params, signal });
    return res.data;
  },

  async getAgentById(
    agentId: string,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentListItem> {
    const res = await api.get<ApiResponse<AgentListItem>>(`${getBasePath(payeeType)}/${agentId}`);
    return res.data.data;
  },

  async createAgent(
    payload: CreateAgentPayload,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentListItem> {
    const body = normalizeCreatePayload(payload, payeeType);
    const res = await api.post<ApiResponse<AgentListItem>>(getBasePath(payeeType), body);
    return res.data.data;
  },

  async updateAgent(
    agentId: string,
    payload: UpdateAgentPayload,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentListItem> {
    const body = normalizeUpdatePayload(payload, payeeType);
    const res = await api.patch<ApiResponse<AgentListItem>>(
      `${getBasePath(payeeType)}/${agentId}`,
      body,
    );
    return res.data.data;
  },

  async listPayments(
    agentId: string,
    params?: ListAgentPaymentsQueryParams,
    signal?: AbortSignal,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<PaginatedResponse<AgentPaymentItem>> {
    const res = await api.get<PaginatedResponse<AgentPaymentItem>>(
      `${getBasePath(payeeType)}/${agentId}/payments`,
      {
        params: {
          ...params,
          ...(params?.includeCancelled !== undefined && {
            includeCancelled: String(params.includeCancelled),
          }),
        },
        signal,
      },
    );
    return res.data;
  },

  async createPayment(
    agentId: string,
    payload: CreateAgentPaymentPayload,
    idempotencyKey: string,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentPaymentMutationResult> {
    const res = await api.post<ApiResponse<AgentPaymentMutationResult>>(
      `${getBasePath(payeeType)}/${agentId}/payments`,
      payload,
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return res.data.data;
  },

  async cancelPayment(
    agentId: string,
    paymentId: string,
    payload: CancelAgentPaymentPayload,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentPaymentMutationResult> {
    const res = await api.post<ApiResponse<AgentPaymentMutationResult>>(
      `${getBasePath(payeeType)}/${agentId}/payments/${paymentId}/cancel`,
      payload,
    );
    return res.data.data;
  },

  async listNotes(
    agentId: string,
    params?: { page?: number; pageSize?: number },
    signal?: AbortSignal,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<PaginatedResponse<AgentOwnerNoteItem>> {
    const res = await api.get<PaginatedResponse<AgentOwnerNoteItem>>(
      `${getBasePath(payeeType)}/${agentId}/notes`,
      { params, signal },
    );
    return res.data;
  },

  async createNote(
    agentId: string,
    content: string,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentOwnerNoteItem> {
    const res = await api.post<ApiResponse<AgentOwnerNoteItem>>(
      `${getBasePath(payeeType)}/${agentId}/notes`,
      { content },
    );
    return res.data.data;
  },

  async updateNote(
    agentId: string,
    noteId: string,
    content: string,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<AgentOwnerNoteItem> {
    const res = await api.patch<ApiResponse<AgentOwnerNoteItem>>(
      `${getBasePath(payeeType)}/${agentId}/notes/${noteId}`,
      { content },
    );
    return res.data.data;
  },

  async deleteNote(
    agentId: string,
    noteId: string,
    payeeType: ContractPayeeType = "AGENT",
  ): Promise<void> {
    await api.delete(`${getBasePath(payeeType)}/${agentId}/notes/${noteId}`);
  },

  async uploadProof(agentId: string, file: File, contentType: PaymentProofMime) {
    return uploadApi.uploadFile(
      { purpose: "payment-proof", payeeId: agentId },
      file,
      contentType,
      undefined,
      file.name,
    );
  },
};
