import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { DASHBOARD_QUERY_KEYS } from "@/hooks/dashboard.hooks";
import { agentPaymentApi } from "@/lib/api/agent-payment.api";
import type { PaymentProofMime } from "@/types/api/payment.types";
import type {
  CreateAgentPayload,
  CreateAgentPaymentPayload,
  ListAgentPaymentsQueryParams,
  ListAgentsQueryParams,
  UpdateAgentPayload,
  VoidAgentPaymentPayload,
} from "@/types/api/agent-payment.types";

export const AGENT_PAYMENTS_QUERY_KEY = ["agent-payments"] as const;

export function useAgentListQuery(params: ListAgentsQueryParams, enabled = true) {
  return useQuery({
    queryKey: [...AGENT_PAYMENTS_QUERY_KEY, "list", params],
    queryFn: ({ signal }) => agentPaymentApi.listAgents(params, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAgentDetailQuery(agentId: string | null, enabled = true) {
  return useQuery({
    queryKey: [...AGENT_PAYMENTS_QUERY_KEY, "detail", agentId],
    queryFn: () => agentPaymentApi.getAgentById(agentId ?? ""),
    enabled: enabled && Boolean(agentId),
  });
}

export function useAgentPaymentsQuery(
  agentId: string | null,
  params: ListAgentPaymentsQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: [...AGENT_PAYMENTS_QUERY_KEY, "payments", agentId, params],
    queryFn: ({ signal }) => agentPaymentApi.listPayments(agentId ?? "", params, signal),
    enabled: enabled && Boolean(agentId),
    placeholderData: keepPreviousData,
  });
}

export function useAgentNotesQuery(
  agentId: string | null,
  params: { page?: number; pageSize?: number },
  enabled = true,
) {
  return useQuery({
    queryKey: [...AGENT_PAYMENTS_QUERY_KEY, "notes", agentId, params],
    queryFn: ({ signal }) => agentPaymentApi.listNotes(agentId ?? "", params, signal),
    enabled: enabled && Boolean(agentId),
  });
}

export function useCreateAgentMutation(onSuccess?: (agentId: string) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAgentPayload) => agentPaymentApi.createAgent(payload),
    onSuccess: async (agent) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: AGENT_PAYMENTS_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all }),
      ]);
      toast.success("Data Agent dan kontrak berhasil ditambahkan.");
      onSuccess?.(agent.id);
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal menambahkan Agent."),
  });
}

export function useUpdateAgentMutation(onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { agentId: string; payload: UpdateAgentPayload }) =>
      agentPaymentApi.updateAgent(params.agentId, params.payload),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: AGENT_PAYMENTS_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all }),
      ]);
      toast.success("Data Agent berhasil diperbarui.");
      onSuccess?.();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal memperbarui data Agent."),
  });
}

export function useCreateAgentPaymentMutation(agentId: string | null, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { payload: CreateAgentPaymentPayload; idempotencyKey: string }) =>
      agentPaymentApi.createPayment(agentId ?? "", params.payload, params.idempotencyKey),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: AGENT_PAYMENTS_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all }),
      ]);
      toast.success("Pembayaran cicilan Agent berhasil dicatat.");
      onSuccess?.();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal mencatat pembayaran Agent."),
  });
}

export function useVoidAgentPaymentMutation(agentId: string | null, onSuccess?: () => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { paymentId: string; payload: VoidAgentPaymentPayload }) =>
      agentPaymentApi.voidPayment(agentId ?? "", params.paymentId, params.payload),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: AGENT_PAYMENTS_QUERY_KEY }),
        qc.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.all }),
      ]);
      toast.success("Transaksi pembayaran dibatalkan dan saldo kontrak diperbarui.");
      onSuccess?.();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal membatalkan pembayaran."),
  });
}

export function useUploadAgentProofMutation(agentId: string) {
  return useMutation({
    mutationFn: (params: { file: File; mimeType: PaymentProofMime }) =>
      agentPaymentApi.uploadProof(agentId, params.file, params.mimeType),
  });
}

export function useAgentNoteMutations(agentId: string | null) {
  const qc = useQueryClient();
  const invalidateNotes = () =>
    qc.invalidateQueries({ queryKey: [...AGENT_PAYMENTS_QUERY_KEY, "notes", agentId] });

  const createNote = useMutation({
    mutationFn: (content: string) => agentPaymentApi.createNote(agentId ?? "", content),
    onSuccess: async () => {
      await invalidateNotes();
      toast.success("Catatan pribadi berhasil ditambahkan.");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal menambahkan catatan."),
  });

  const updateNote = useMutation({
    mutationFn: (params: { noteId: string; content: string }) =>
      agentPaymentApi.updateNote(agentId ?? "", params.noteId, params.content),
    onSuccess: async () => {
      await invalidateNotes();
      toast.success("Catatan pribadi berhasil diperbarui.");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal memperbarui catatan."),
  });

  const deleteNote = useMutation({
    mutationFn: (noteId: string) => agentPaymentApi.deleteNote(agentId ?? "", noteId),
    onSuccess: async () => {
      await invalidateNotes();
      toast.success("Catatan pribadi berhasil dihapus.");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Gagal menghapus catatan."),
  });

  return { createNote, updateNote, deleteNote };
}
