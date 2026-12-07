import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type {
  AgentListItem,
  AgentOwnerNoteItem,
  AgentPaymentItem,
  AgentPaymentMutationResult,
  CreateAgentPayload,
  CreateAgentPaymentPayload,
  ListAgentPaymentsQueryParams,
  ListAgentsQueryParams,
  PaginatedAgentsResponse,
  UpdateAgentPayload,
  VoidAgentPaymentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { PaymentProofMime } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { api } from "@/core/api/http-client";
import { uploadApi } from "@/core/api/upload.api";

const BASE = "/office/hr/agents";

export const agentPaymentApi = {
  async listAgents(params?: ListAgentsQueryParams, signal?: AbortSignal): Promise<PaginatedAgentsResponse> {
    const res = await api.get<PaginatedAgentsResponse>(BASE, { params, signal });
    return res.data;
  },

  async getAgentById(agentId: string): Promise<AgentListItem> {
    const res = await api.get<ApiResponse<AgentListItem>>(`${BASE}/${agentId}`);
    return res.data.data;
  },

  async createAgent(payload: CreateAgentPayload): Promise<AgentListItem> {
    const res = await api.post<ApiResponse<AgentListItem>>(BASE, payload);
    return res.data.data;
  },

  async updateAgent(agentId: string, payload: UpdateAgentPayload): Promise<AgentListItem> {
    const res = await api.patch<ApiResponse<AgentListItem>>(`${BASE}/${agentId}`, payload);
    return res.data.data;
  },

  async listPayments(
    agentId: string,
    params?: ListAgentPaymentsQueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<AgentPaymentItem>> {
    const res = await api.get<PaginatedResponse<AgentPaymentItem>>(`${BASE}/${agentId}/payments`, {
      params: {
        ...params,
        ...(params?.includeVoided !== undefined && { includeVoided: String(params.includeVoided) }),
      },
      signal,
    });
    return res.data;
  },

  async createPayment(
    agentId: string,
    payload: CreateAgentPaymentPayload,
    idempotencyKey: string,
  ): Promise<AgentPaymentMutationResult> {
    const res = await api.post<ApiResponse<AgentPaymentMutationResult>>(
      `${BASE}/${agentId}/payments`,
      payload,
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return res.data.data;
  },

  async voidPayment(
    agentId: string,
    paymentId: string,
    payload: VoidAgentPaymentPayload,
  ): Promise<AgentPaymentMutationResult> {
    const res = await api.post<ApiResponse<AgentPaymentMutationResult>>(
      `${BASE}/${agentId}/payments/${paymentId}/void`,
      payload,
    );
    return res.data.data;
  },

  async listNotes(
    agentId: string,
    params?: { page?: number; pageSize?: number },
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<AgentOwnerNoteItem>> {
    const res = await api.get<PaginatedResponse<AgentOwnerNoteItem>>(`${BASE}/${agentId}/notes`, {
      params,
      signal,
    });
    return res.data;
  },

  async createNote(agentId: string, content: string): Promise<AgentOwnerNoteItem> {
    const res = await api.post<ApiResponse<AgentOwnerNoteItem>>(`${BASE}/${agentId}/notes`, { content });
    return res.data.data;
  },

  async updateNote(agentId: string, noteId: string, content: string): Promise<AgentOwnerNoteItem> {
    const res = await api.patch<ApiResponse<AgentOwnerNoteItem>>(
      `${BASE}/${agentId}/notes/${noteId}`,
      { content },
    );
    return res.data.data;
  },

  async deleteNote(agentId: string, noteId: string): Promise<void> {
    await api.delete(`${BASE}/${agentId}/notes/${noteId}`);
  },

  async uploadProof(agentId: string, file: File, contentType: PaymentProofMime) {
    return uploadApi.uploadFile({ purpose: "payment-proof", payeeId: agentId }, file, contentType, undefined, file.name);
  },
};
