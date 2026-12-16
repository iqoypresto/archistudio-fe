import { QUERY_KEYS } from "@/core/api/query-keys";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { paymentApi } from "@/workspaces/office/features/freelance-payments/api/payment.api";
import { validatePaymentProofFile } from "@/workspaces/office/features/freelance-payments/schemas/payment.validation";
import type {
  CreatePayeePayload,
  CreatePaymentRecordPayload,
  PaymentPeopleFilterParams,
  PaymentProofPayload,
  PaymentRecordsFilterParams,
  UpdatePaymentRecordPayload,
} from "@/workspaces/office/features/freelance-payments/types/payment.types";


export function usePaymentPeopleQuery(
  params: PaymentPeopleFilterParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.payments.people(params),
    queryFn: ({ signal }) => paymentApi.getPeople(params, signal),
    enabled: options?.enabled ?? true,
  });
}

export function usePayeeRecordsQuery(
  personId: string | null,
  params?: PaymentRecordsFilterParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.payments.records(personId, params ?? {}),
    queryFn: ({ signal }) => (personId ? paymentApi.getRecords(personId, params, signal) : []),
    enabled: Boolean(personId) && (options?.enabled ?? true),
  });
}

export function useCreatePayeeMutation(onSuccessCallback?: (createdId: string) => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePayeePayload) => paymentApi.createPerson(payload),
    onSuccess: (created) => {
      toast.success(`${created.name} berhasil ditambahkan.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all });
      onSuccessCallback?.(created.id);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menambahkan data penerima pembayaran.");
    },
  });
}

export function useCreatePaymentRecordMutation(
  personId: string | null,
  onSuccessCallback?: () => void,
) {
  const queryClient = useQueryClient();
  const retryKey = useRef<{ fingerprint: string; key: string } | null>(null);
  return useMutation({
    mutationFn: (payload: CreatePaymentRecordPayload) => {
      if (!personId) throw new Error("Pilih orang terlebih dahulu.");
      const fingerprint = JSON.stringify({ personId, payload });
      if (retryKey.current?.fingerprint !== fingerprint) {
        retryKey.current = { fingerprint, key: crypto.randomUUID() };
      }
      return paymentApi.createRecord(personId, payload, retryKey.current.key);
    },
    onSuccess: () => {
      retryKey.current = null;
      toast.success("Catatan pembayaran berhasil disimpan.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menyimpan catatan pembayaran.");
    },
  });
}

export function useUpdatePaymentRecordMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      recordId,
      payload,
    }: {
      recordId: string;
      payload: UpdatePaymentRecordPayload;
    }) => paymentApi.updateRecord(recordId, payload),
    onSuccess: () => {
      toast.success("Catatan pembayaran berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.payments.all });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dashboard.all });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal memperbarui catatan pembayaran.");
    },
  });
}

export function usePaymentProofUpload(payeeId: string) {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const uploadFile = async (file: File): Promise<PaymentProofPayload | null> => {
    const check = validatePaymentProofFile(file);
    if (!check.valid) {
      setErrorMessage(check.message);
      return null;
    }
    setErrorMessage(null);
    setIsUploading(true);
    try {
      const completed = await paymentApi.uploadProof(payeeId, file, check.mimeType);
      return {
        storedFileId: completed.storedFileId,
        fileName: file.name,
        mimeType: check.mimeType,
        sizeBytes: file.size,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengunggah bukti pembayaran.";
      setErrorMessage(msg);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadFile, isUploading, errorMessage, clearError: () => setErrorMessage(null) };
}
