import type { ApiResponse } from "@/core/types/api.types";
import type {
  CreatePayeePayload,
  CreatePaymentRecordPayload,
  PaymentPayeeItem,
  PaymentPeopleFilterParams,
  PaymentProofMime,
  PaymentRecordItem,
  PaymentRecordsFilterParams,
  UpdatePaymentRecordPayload,
} from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { api } from "@/core/api/http-client";
import { uploadApi } from "@/core/api/upload.api";

export const paymentApi = {
  async getPeople(params?: PaymentPeopleFilterParams, signal?: AbortSignal): Promise<PaymentPayeeItem[]> {
    const response = await api.get<ApiResponse<PaymentPayeeItem[]>>("/office/payments/people", { params, signal });
    return response.data.data;
  },

  async createPerson(payload: CreatePayeePayload): Promise<PaymentPayeeItem> {
    const response = await api.post<ApiResponse<PaymentPayeeItem>>("/office/payments/people", payload);
    return response.data.data;
  },

  async getRecords(
    personId: string,
    params?: PaymentRecordsFilterParams,
    signal?: AbortSignal,
  ): Promise<PaymentRecordItem[]> {
    const response = await api.get<ApiResponse<PaymentRecordItem[]>>(
      `/office/payments/people/${personId}/records`,
      { params, signal },
    );
    return response.data.data;
  },

  async createRecord(
    personId: string,
    payload: CreatePaymentRecordPayload,
    idempotencyKey = globalThis.crypto.randomUUID(),
  ): Promise<PaymentRecordItem> {
    const body = { ...payload, ...(payload.proof && { proof: { storedFileId: payload.proof.storedFileId } }) };
    const response = await api.post<ApiResponse<PaymentRecordItem>>(
      `/office/payments/people/${personId}/records`,
      body,
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return response.data.data;
  },

  async updateRecord(recordId: string, payload: UpdatePaymentRecordPayload): Promise<PaymentRecordItem> {
    const body = {
      ...payload,
      ...(payload.proof !== undefined && { proof: payload.proof ? { storedFileId: payload.proof.storedFileId } : null }),
    };
    const response = await api.patch<ApiResponse<PaymentRecordItem>>(`/office/payments/records/${recordId}`, body);
    return response.data.data;
  },

  async uploadProof(payeeId: string, file: File, contentType: PaymentProofMime) {
    return uploadApi.uploadFile({ purpose: "payment-proof", payeeId }, file, contentType, undefined, file.name);
  },
};
