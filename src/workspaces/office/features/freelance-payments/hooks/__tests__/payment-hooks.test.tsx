// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { toast } from "sonner";
import {
  useCreatePayeeMutation,
  useCreatePaymentRecordMutation,
  usePayeeRecordsQuery,
  usePaymentPeopleQuery,
  usePaymentProofUpload,
  useUpdatePaymentRecordMutation,
} from "../payment.hooks";

const mocks = vi.hoisted(() => ({
  paymentApi: { getPeople: vi.fn(), createPerson: vi.fn(), getRecords: vi.fn(), createRecord: vi.fn(), updateRecord: vi.fn(), uploadProof: vi.fn() },
  validateProof: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));
vi.mock("@/workspaces/office/features/freelance-payments/api/payment.api", () => ({ paymentApi: mocks.paymentApi }));
vi.mock("@/workspaces/office/features/freelance-payments/schemas/payment.validation", () => ({ validatePaymentProofFile: mocks.validateProof }));
vi.mock("sonner", () => ({ toast: mocks.toast }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function wrapper({ children }: { children: ReactNode }) { return <QueryClientProvider client={client}>{children}</QueryClientProvider>; }
  return { client, wrapper };
}

const file = (name = "proof.pdf", type = "application/pdf", size = 12) => new File([new Uint8Array(size)], name, { type });
beforeEach(() => vi.clearAllMocks());

describe("freelance payment hooks", () => {
  it("loads payment people with filters and abort signal and honors disabled options", async () => {
    mocks.paymentApi.getPeople.mockResolvedValue([{ id: "payee-1", name: "Ayu" }]);
    const { wrapper } = setup();
    const params = { search: "Ayu", status: "ACTIVE" } as never;
    const active = renderHook(() => usePaymentPeopleQuery(params), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "payee-1", name: "Ayu" }]));
    expect(mocks.paymentApi.getPeople).toHaveBeenCalledWith(params, expect.any(AbortSignal));
    const disabled = renderHook(() => usePaymentPeopleQuery(params, { enabled: false }), { wrapper });
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("loads records for a payee and keeps null or explicitly disabled records idle", async () => {
    mocks.paymentApi.getRecords.mockResolvedValue([{ id: "record-1", amount: 1000 }]);
    const { wrapper } = setup();
    const params = { page: 2, month: "2026-12" } as never;
    const active = renderHook(() => usePayeeRecordsQuery("payee-1", params), { wrapper });
    await waitFor(() => expect(active.result.current.data).toEqual([{ id: "record-1", amount: 1000 }]));
    expect(mocks.paymentApi.getRecords).toHaveBeenCalledWith("payee-1", params, expect.any(AbortSignal));
    const noPayee = renderHook(() => usePayeeRecordsQuery(null), { wrapper });
    const disabled = renderHook(() => usePayeeRecordsQuery("payee-2", undefined, { enabled: false }), { wrapper });
    expect(noPayee.result.current.fetchStatus).toBe("idle");
    expect(disabled.result.current.fetchStatus).toBe("idle");
  });

  it("creates payees, invalidates payment/dashboard caches, calls back with ID, and reports errors", async () => {
    mocks.paymentApi.createPerson.mockResolvedValue({ id: "payee-1", name: "Ayu" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useCreatePayeeMutation(callback), { wrapper });
    const payload = { name: "Ayu" };
    await act(async () => { await result.current.mutateAsync(payload as never); });
    expect(mocks.paymentApi.createPerson).toHaveBeenCalledWith(payload);
    expect(callback).toHaveBeenCalledWith("payee-1");
    expect(toast.success).toHaveBeenCalledWith("Ayu berhasil ditambahkan.");
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.payments.all });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: QUERY_KEYS.dashboard.all });

    mocks.paymentApi.createPerson.mockRejectedValueOnce(new Error("Penerima sudah ada."));
    await act(async () => { await expect(result.current.mutateAsync(payload as never)).rejects.toThrow("Penerima sudah ada."); });
    expect(toast.error).toHaveBeenCalledWith("Penerima sudah ada.");
  });

  it("requires a payee before creating a record", async () => {
    const { wrapper } = setup();
    const { result } = renderHook(() => useCreatePaymentRecordMutation(null), { wrapper });
    await act(async () => { await expect(result.current.mutateAsync({ amount: 1000 } as never)).rejects.toThrow("Pilih orang terlebih dahulu."); });
    expect(mocks.paymentApi.createRecord).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Pilih orang terlebih dahulu.");
  });

  it("reuses an idempotency key for a failed retry and renews it after success", async () => {
    const randomUUID = vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValueOnce("retry-key-1").mockReturnValueOnce("retry-key-2");
    mocks.paymentApi.createRecord.mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce({ id: "record-1" })
      .mockResolvedValueOnce({ id: "record-2" });
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useCreatePaymentRecordMutation("payee-1", callback), { wrapper });
    const payload = { amount: 125000, note: "December" };
    await act(async () => { await expect(result.current.mutateAsync(payload as never)).rejects.toThrow("network"); });
    await act(async () => { await result.current.mutateAsync(payload as never); });
    await act(async () => { await result.current.mutateAsync(payload as never); });
    expect(randomUUID).toHaveBeenCalledTimes(2);
    expect(mocks.paymentApi.createRecord).toHaveBeenNthCalledWith(1, "payee-1", payload, "retry-key-1");
    expect(mocks.paymentApi.createRecord).toHaveBeenNthCalledWith(2, "payee-1", payload, "retry-key-1");
    expect(mocks.paymentApi.createRecord).toHaveBeenNthCalledWith(3, "payee-1", payload, "retry-key-2");
    expect(toast.success).toHaveBeenCalledTimes(2);
    expect(callback).toHaveBeenCalledTimes(2);
    expect(invalidate).toHaveBeenCalledTimes(4);
  });

  it("changes the retry key when the payload fingerprint changes", async () => {
    const randomUUID = vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValueOnce("key-first").mockReturnValueOnce("key-second");
    mocks.paymentApi.createRecord.mockRejectedValueOnce(new Error("temporary"))
      .mockRejectedValueOnce(new Error("temporary"));
    const { wrapper } = setup();
    const { result } = renderHook(() => useCreatePaymentRecordMutation("payee-1"), { wrapper });
    await act(async () => { await expect(result.current.mutateAsync({ amount: 1000 } as never)).rejects.toThrow(); });
    await act(async () => { await expect(result.current.mutateAsync({ amount: 2000 } as never)).rejects.toThrow(); });
    expect(randomUUID).toHaveBeenCalledTimes(2);
    expect(mocks.paymentApi.createRecord.mock.calls.map(call => call[2])).toEqual(["key-first", "key-second"]);
  });

  it("updates payment records and reports success or API failure", async () => {
    mocks.paymentApi.updateRecord.mockResolvedValueOnce({ id: "record-1" }).mockRejectedValueOnce(new Error("Bukti ditolak."));
    const { client, wrapper } = setup();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const callback = vi.fn();
    const { result } = renderHook(() => useUpdatePaymentRecordMutation(callback), { wrapper });
    const payload = { amount: 150000 };
    await act(async () => { await result.current.mutateAsync({ recordId: "record-1", payload: payload as never }); });
    expect(mocks.paymentApi.updateRecord).toHaveBeenCalledWith("record-1", payload);
    expect(toast.success).toHaveBeenCalledWith("Catatan pembayaran berhasil diperbarui.");
    expect(callback).toHaveBeenCalledOnce();
    expect(invalidate).toHaveBeenCalledTimes(2);
    await act(async () => { await expect(result.current.mutateAsync({ recordId: "record-1", payload: payload as never })).rejects.toThrow("Bukti ditolak."); });
    expect(toast.error).toHaveBeenCalledWith("Bukti ditolak.");
  });

  it("validates payment proof files, returns the uploaded receipt, and clears upload errors", async () => {
    mocks.validateProof.mockReturnValueOnce({ valid: false, message: "PDF/JPG saja." });
    const { wrapper } = setup();
    const { result } = renderHook(() => usePaymentProofUpload("payee-1"), { wrapper });
    await act(async () => { await expect(result.current.uploadFile(file("bad.zip", "application/zip"))).resolves.toBeNull(); });
    expect(result.current.errorMessage).toBe("PDF/JPG saja.");
    expect(mocks.paymentApi.uploadProof).not.toHaveBeenCalled();

    mocks.validateProof.mockReturnValueOnce({ valid: true, mimeType: "application/pdf" });
    mocks.paymentApi.uploadProof.mockResolvedValueOnce({ storedFileId: "stored-proof" });
    let receipt;
    const validFile = file();
    await act(async () => { receipt = await result.current.uploadFile(validFile); });
    expect(mocks.paymentApi.uploadProof).toHaveBeenCalledWith("payee-1", validFile, "application/pdf");
    expect(receipt).toEqual({ storedFileId: "stored-proof", fileName: "proof.pdf", mimeType: "application/pdf", sizeBytes: 12 });
    expect(result.current.isUploading).toBe(false);
    expect(result.current.errorMessage).toBeNull();
  });

  it("returns a fallback message when proof upload rejects with a non-Error", async () => {
    mocks.validateProof.mockReturnValue({ valid: true, mimeType: "image/jpeg" });
    mocks.paymentApi.uploadProof.mockRejectedValue("offline");
    const { wrapper } = setup();
    const { result } = renderHook(() => usePaymentProofUpload("payee-1"), { wrapper });
    await act(async () => { await expect(result.current.uploadFile(file("proof.jpg", "image/jpeg"))).resolves.toBeNull(); });
    expect(result.current.errorMessage).toBe("Gagal mengunggah bukti pembayaran.");
    expect(result.current.isUploading).toBe(false);
    act(() => result.current.clearError());
    expect(result.current.errorMessage).toBeNull();
  });
});
