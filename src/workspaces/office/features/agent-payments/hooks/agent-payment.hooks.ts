import { ApiError } from "@/core/api/api-error";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { agentPaymentApi } from "@/workspaces/office/features/agent-payments/api/agent-payment.api";
import { getContractSubjectConfig } from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import type {
  CancelAgentPaymentPayload,
  ContractPayeeType,
  CreateAgentPayload,
  CreateAgentPaymentPayload,
  ListAgentPaymentsQueryParams,
  ListAgentsQueryParams,
  UpdateAgentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import type { PaymentProofMime } from "@/workspaces/office/features/freelance-payments/types/payment.types";
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

function getContractQueryKeys(payeeType: ContractPayeeType) {
  return payeeType === "FREELANCE"
    ? {
        all: QUERY_KEYS.freelanceContracts.all,
        list: QUERY_KEYS.freelanceContracts.list,
        payments: QUERY_KEYS.freelanceContracts.payments,
        notes: QUERY_KEYS.freelanceContracts.notes,
        notesByPayee: QUERY_KEYS.freelanceContracts.notesByPayee,
      }
    : {
        all: QUERY_KEYS.agentPayments.all,
        list: QUERY_KEYS.agentPayments.list,
        payments: QUERY_KEYS.agentPayments.payments,
        notes: QUERY_KEYS.agentPayments.notes,
        notesByPayee: QUERY_KEYS.agentPayments.notesByAgent,
      };
}

function invalidateContractAndDashboard(qc: QueryClient, payeeType: ContractPayeeType) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: getContractQueryKeys(payeeType).all }),
    qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all }),
  ]);
}

export function useAgentListQuery(
  params: ListAgentsQueryParams,
  enabled = true,
  payeeType: ContractPayeeType = "AGENT",
) {
  return useQuery({
    queryKey: getContractQueryKeys(payeeType).list(params),
    queryFn: ({ signal }) => agentPaymentApi.listAgents(params, signal, payeeType),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAgentPaymentsQuery(
  agentId: string | null,
  params: ListAgentPaymentsQueryParams,
  enabled = true,
  payeeType: ContractPayeeType = "AGENT",
) {
  return useQuery({
    queryKey: getContractQueryKeys(payeeType).payments(agentId, params),
    queryFn: ({ signal }) => agentPaymentApi.listPayments(agentId ?? "", params, signal, payeeType),
    enabled: enabled && Boolean(agentId),
    placeholderData: keepPreviousData,
  });
}

export function useAgentNotesQuery(
  agentId: string | null,
  params: { page?: number; pageSize?: number },
  enabled = true,
  payeeType: ContractPayeeType = "AGENT",
) {
  return useQuery({
    queryKey: getContractQueryKeys(payeeType).notes(agentId, params),
    queryFn: ({ signal }) => agentPaymentApi.listNotes(agentId ?? "", params, signal, payeeType),
    enabled: enabled && Boolean(agentId),
  });
}

export function useCreateAgentMutation(
  onSuccess?: (agentId: string) => void,
  payeeType: ContractPayeeType = "AGENT",
) {
  const qc = useQueryClient();
  const { entityLabel } = getContractSubjectConfig(payeeType);
  return useMutation({
    mutationFn: (payload: CreateAgentPayload) => agentPaymentApi.createAgent(payload, payeeType),
    onSuccess: async (agent) => {
      await invalidateContractAndDashboard(qc, payeeType);
      toast.success(`Data ${entityLabel} dan kontrak berhasil ditambahkan.`);
      onSuccess?.(agent.id);
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : `Gagal menambahkan ${entityLabel}.`),
  });
}

export function useUpdateAgentMutation(onSuccess?: () => void, payeeType: ContractPayeeType = "AGENT") {
  const qc = useQueryClient();
  const { entityLabel } = getContractSubjectConfig(payeeType);
  return useMutation({
    mutationFn: (params: { agentId: string; payload: UpdateAgentPayload }) =>
      agentPaymentApi.updateAgent(params.agentId, params.payload, payeeType),
    onSuccess: async () => {
      await invalidateContractAndDashboard(qc, payeeType);
      toast.success(`Data ${entityLabel} berhasil diperbarui.`);
      onSuccess?.();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : `Gagal memperbarui data ${entityLabel}.`),
  });
}

export function useCreateAgentPaymentMutation(
  agentId: string | null,
  onSuccess?: () => void,
  payeeType: ContractPayeeType = "AGENT",
) {
  const qc = useQueryClient();
  const { entityLabel } = getContractSubjectConfig(payeeType);
  return useMutation({
    mutationFn: (params: { payload: CreateAgentPaymentPayload; idempotencyKey: string }) =>
      agentPaymentApi.createPayment(agentId ?? "", params.payload, params.idempotencyKey, payeeType),
    onSuccess: async () => {
      await invalidateContractAndDashboard(qc, payeeType);
      toast.success(`Pembayaran cicilan ${entityLabel} berhasil dicatat.`);
      onSuccess?.();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : `Gagal mencatat pembayaran ${entityLabel}.`),
  });
}

export function useCancelAgentPaymentMutation(
  agentId: string | null,
  onSuccess?: () => void,
  payeeType: ContractPayeeType = "AGENT",
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { paymentId: string; payload: CancelAgentPaymentPayload }) =>
      agentPaymentApi.cancelPayment(agentId ?? "", params.paymentId, params.payload, payeeType),
    onSuccess: async () => {
      await invalidateContractAndDashboard(qc, payeeType);
      toast.success("Pembayaran berhasil dibatalkan.");
      onSuccess?.();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Gagal membatalkan pembayaran.");
      if (err instanceof ApiError && err.code === "AGENT_PAYMENT_ALREADY_CANCELLED") {
        void invalidateContractAndDashboard(qc, payeeType);
      }
    },
  });
}

export function useUploadAgentProofMutation(agentId: string) {
  return useMutation({
    mutationFn: (params: { file: File; mimeType: PaymentProofMime }) =>
      agentPaymentApi.uploadProof(agentId, params.file, params.mimeType),
  });
}

export function useAgentNoteMutations(agentId: string | null, payeeType: ContractPayeeType = "AGENT") {
  const qc = useQueryClient();
  const invalidateNotes = () =>
    qc.invalidateQueries({ queryKey: getContractQueryKeys(payeeType).notesByPayee(agentId) });

  const createNote = useMutation({
    mutationFn: (content: string) => agentPaymentApi.createNote(agentId ?? "", content, payeeType),
    onSuccess: async () => { await invalidateNotes(); toast.success("Catatan pribadi berhasil ditambahkan."); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal menambahkan catatan."),
  });
  const updateNote = useMutation({
    mutationFn: (params: { noteId: string; content: string }) =>
      agentPaymentApi.updateNote(agentId ?? "", params.noteId, params.content, payeeType),
    onSuccess: async () => { await invalidateNotes(); toast.success("Catatan pribadi berhasil diperbarui."); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal memperbarui catatan."),
  });
  const deleteNote = useMutation({
    mutationFn: (noteId: string) => agentPaymentApi.deleteNote(agentId ?? "", noteId, payeeType),
    onSuccess: async () => { await invalidateNotes(); toast.success("Catatan pribadi berhasil dihapus."); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal menghapus catatan."),
  });
  return { createNote, updateNote, deleteNote };
}
