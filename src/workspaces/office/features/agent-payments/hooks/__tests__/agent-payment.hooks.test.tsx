// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/api-error";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { toast } from "sonner";
import {
  useAgentListQuery,
  useAgentNotesQuery,
  useAgentPaymentsQuery,
  useCancelAgentPaymentMutation,
  useCreateAgentMutation,
  useCreateAgentPaymentMutation,
  useUpdateAgentMutation,
  useUploadAgentProofMutation,
  useAgentNoteMutations,
} from "../agent-payment.hooks";

const mocks = vi.hoisted(() => ({
  api: {
    listAgents: vi.fn(), listPayments: vi.fn(), listNotes: vi.fn(),
    createAgent: vi.fn(), updateAgent: vi.fn(), createPayment: vi.fn(), cancelPayment: vi.fn(), uploadProof: vi.fn(),
    createNote: vi.fn(), updateNote: vi.fn(), deleteNote: vi.fn(),
  },
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/workspaces/office/features/agent-payments/api/agent-payment.api", () => ({ agentPaymentApi: mocks.api }));
vi.mock("sonner", () => ({ toast: mocks.toast }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { client, wrapper };
}

beforeEach(() => vi.clearAllMocks());

describe("agent payment React Query hooks", () => {
  it("loads agent lists by payee type and keeps disabled requests idle", async () => {
    const params = { page: 2, pageSize: 10 } as never;
    const response = { data: [{ id: "freelance-1" }] };
    mocks.api.listAgents.mockResolvedValue(response);
    const { wrapper } = setup();
    const active = renderHook(() => useAgentListQuery(params, true, "FREELANCE"), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual(response));
    expect(mocks.api.listAgents).toHaveBeenCalledWith(params, expect.any(AbortSignal), "FREELANCE");
    const disabled = renderHook(() => useAgentListQuery(params, false), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("loads payment and note lists only when an agent id and enabled flag are present", async () => {
    const params = { page: 1, pageSize: 5 } as never;
    const payments = { data: [{ id: "payment-1" }] };
    const notes = { data: [{ id: "note-1" }] };
    mocks.api.listPayments.mockResolvedValue(payments);
    mocks.api.listNotes.mockResolvedValue(notes);
    const { wrapper } = setup();
    const paymentQuery = renderHook(() => useAgentPaymentsQuery("agent-1", params, true, "FREELANCE"), { wrapper });
    await waitFor(() => expect(paymentQuery.result.current.data).toEqual(payments));
    expect(mocks.api.listPayments).toHaveBeenCalledWith("agent-1", params, expect.any(AbortSignal), "FREELANCE");
    const notesQuery = renderHook(() => useAgentNotesQuery("agent-1", params, true, "AGENT"), { wrapper });
    await waitFor(() => expect(notesQuery.result.current.data).toEqual(notes));
    expect(mocks.api.listNotes).toHaveBeenCalledWith("agent-1", params, expect.any(AbortSignal), "AGENT");
    const noId = renderHook(() => useAgentPaymentsQuery(null, params), { wrapper });
    const explicitlyDisabled = renderHook(() => useAgentNotesQuery("agent-1", params, false), { wrapper });
    expect(noId.result.current.fetchStatus).toBe("idle");
    expect(explicitlyDisabled.result.current.fetchStatus).toBe("idle");
  });

  it("creates and updates a freelance payee, invalidates contract/dashboard caches, and reports errors", async () => {
    mocks.api.createAgent.mockResolvedValue({ id: "freelance-1" });
    mocks.api.updateAgent.mockResolvedValue({ id: "freelance-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const created = vi.fn();
    const updated = vi.fn();
    const create = renderHook(() => useCreateAgentMutation(created, "FREELANCE"), { wrapper });
    const payload = { name: "Sinta" } as never;
    await act(async () => { await create.result.current.mutateAsync(payload); });
    expect(mocks.api.createAgent).toHaveBeenCalledWith(payload, "FREELANCE");
    expect(created).toHaveBeenCalledWith("freelance-1");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.freelanceContracts.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.dashboard.all });
    expect(toast.success).toHaveBeenCalledWith("Data Freelance dan kontrak berhasil ditambahkan.");

    const update = renderHook(() => useUpdateAgentMutation(updated), { wrapper });
    await act(async () => { await update.result.current.mutateAsync({ agentId: "agent-1", payload }); });
    expect(mocks.api.updateAgent).toHaveBeenCalledWith("agent-1", payload, "AGENT");
    expect(updated).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Data Agent berhasil diperbarui.");

    mocks.api.createAgent.mockRejectedValueOnce("offline");
    await act(async () => { await expect(create.result.current.mutateAsync(payload)).rejects.toBe("offline"); });
    expect(toast.error).toHaveBeenCalledWith("Gagal menambahkan Freelance.");
    mocks.api.updateAgent.mockRejectedValueOnce(new Error("Ditolak."));
    await act(async () => { await expect(update.result.current.mutateAsync({ agentId: "agent-1", payload })).rejects.toThrow("Ditolak."); });
    expect(toast.error).toHaveBeenCalledWith("Ditolak.");
  });

  it("records and cancels instalments, including the already-cancelled refresh case", async () => {
    mocks.api.createPayment.mockResolvedValue({ id: "payment-1" });
    mocks.api.cancelPayment.mockResolvedValue({ id: "payment-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const recorded = vi.fn();
    const cancelled = vi.fn();
    const payment = renderHook(() => useCreateAgentPaymentMutation("agent-1", recorded), { wrapper });
    const payload = { amount: 1000 } as never;
    await act(async () => { await payment.result.current.mutateAsync({ payload, idempotencyKey: "key-1" }); });
    expect(mocks.api.createPayment).toHaveBeenCalledWith("agent-1", payload, "key-1", "AGENT");
    expect(recorded).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Pembayaran cicilan Agent berhasil dicatat.");

    const cancel = renderHook(() => useCancelAgentPaymentMutation("agent-1", cancelled, "FREELANCE"), { wrapper });
    await act(async () => { await cancel.result.current.mutateAsync({ paymentId: "payment-1", payload: { reason: "duplicate" } as never }); });
    expect(mocks.api.cancelPayment).toHaveBeenCalledWith("agent-1", "payment-1", { reason: "duplicate" }, "FREELANCE");
    expect(cancelled).toHaveBeenCalledOnce();
    expect(toast.success).toHaveBeenCalledWith("Pembayaran berhasil dibatalkan.");

    mocks.api.createPayment.mockRejectedValueOnce(new Error("Saldo ditolak."));
    await act(async () => { await expect(payment.result.current.mutateAsync({ payload, idempotencyKey: "key-2" })).rejects.toThrow("Saldo ditolak."); });
    expect(toast.error).toHaveBeenCalledWith("Saldo ditolak.");
    const alreadyCancelled = new ApiError("AGENT_PAYMENT_ALREADY_CANCELLED", "Sudah dibatalkan.", 409);
    mocks.api.cancelPayment.mockRejectedValueOnce(alreadyCancelled);
    invalidate.mockClear();
    await act(async () => { await expect(cancel.result.current.mutateAsync({ paymentId: "payment-1", payload: {} as never })).rejects.toThrow("Sudah dibatalkan."); });
    expect(toast.error).toHaveBeenCalledWith("Sudah dibatalkan.");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.freelanceContracts.all });
    mocks.api.cancelPayment.mockRejectedValueOnce("offline");
    await act(async () => { await expect(cancel.result.current.mutateAsync({ paymentId: "payment-1", payload: {} as never })).rejects.toBe("offline"); });
    expect(toast.error).toHaveBeenCalledWith("Gagal membatalkan pembayaran.");
  });

  it("uploads proof without query invalidation", async () => {
    const uploaded = { fileId: "proof-1" };
    mocks.api.uploadProof.mockResolvedValue(uploaded);
    const { wrapper } = setup();
    const hook = renderHook(() => useUploadAgentProofMutation("agent-1"), { wrapper });
    const file = new File(["proof"], "receipt.jpg", { type: "image/jpeg" });
    await act(async () => { await hook.result.current.mutateAsync({ file, mimeType: "image/jpeg" }); });
    expect(mocks.api.uploadProof).toHaveBeenCalledWith("agent-1", file, "image/jpeg");
    await waitFor(() => expect(hook.result.current.data).toEqual(uploaded));
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("creates, updates, and deletes owner notes with cache refreshes and both error message forms", async () => {
    mocks.api.createNote.mockResolvedValue({ id: "note-1" });
    mocks.api.updateNote.mockResolvedValue({ id: "note-1" });
    mocks.api.deleteNote.mockResolvedValue({ id: "note-1" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const hook = renderHook(() => useAgentNoteMutations(null, "FREELANCE"), { wrapper });
    await act(async () => { await hook.result.current.createNote.mutateAsync("Catatan baru"); });
    expect(mocks.api.createNote).toHaveBeenCalledWith("", "Catatan baru", "FREELANCE");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.freelanceContracts.notesByPayee(null) });
    expect(toast.success).toHaveBeenCalledWith("Catatan pribadi berhasil ditambahkan.");
    await act(async () => { await hook.result.current.updateNote.mutateAsync({ noteId: "note-1", content: "Diperbarui" }); });
    expect(mocks.api.updateNote).toHaveBeenCalledWith("", "note-1", "Diperbarui", "FREELANCE");
    expect(toast.success).toHaveBeenCalledWith("Catatan pribadi berhasil diperbarui.");
    await act(async () => { await hook.result.current.deleteNote.mutateAsync("note-1"); });
    expect(mocks.api.deleteNote).toHaveBeenCalledWith("", "note-1", "FREELANCE");
    expect(toast.success).toHaveBeenCalledWith("Catatan pribadi berhasil dihapus.");

    mocks.api.createNote.mockRejectedValueOnce(new Error("Konten wajib diisi."));
    await act(async () => { await expect(hook.result.current.createNote.mutateAsync("")).rejects.toThrow("Konten wajib diisi."); });
    expect(toast.error).toHaveBeenCalledWith("Konten wajib diisi.");
    mocks.api.updateNote.mockRejectedValueOnce("offline");
    await act(async () => { await expect(hook.result.current.updateNote.mutateAsync({ noteId: "note-1", content: "x" })).rejects.toBe("offline"); });
    expect(toast.error).toHaveBeenCalledWith("Gagal memperbarui catatan.");
    mocks.api.deleteNote.mockRejectedValueOnce(new Error("Gagal hapus."));
    await act(async () => { await expect(hook.result.current.deleteNote.mutateAsync("note-1")).rejects.toThrow("Gagal hapus."); });
    expect(toast.error).toHaveBeenCalledWith("Gagal hapus.");
  });
});
