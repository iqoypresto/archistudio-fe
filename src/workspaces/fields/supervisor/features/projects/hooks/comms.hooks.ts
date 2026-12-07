import { QUERY_KEYS } from "@/core/api/query-keys";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { commsApi } from "@/workspaces/fields/supervisor/features/projects/api/comms.api";
import type { ApiSurface } from "@/core/api/api-surface";
import { validateCommsAttachmentFile } from "@/workspaces/fields/supervisor/features/projects/schemas/comms.validation";
import type {
  CommsAttachmentPayload,
  CommsFilterParams,
  CreateCommsPayload,
  UpdateCommsPayload,
} from "@/workspaces/fields/supervisor/features/projects/types/comms.types";


export function useProjectCommsQuery(
  projectId: string,
  params?: CommsFilterParams,
  options?: { enabled?: boolean },
  surface: ApiSurface = "office",
) {
  return useQuery({
    queryKey: QUERY_KEYS.comms.entries(surface, projectId, params ?? {}),
    queryFn: ({ signal }) => commsApi.getEntries(projectId, params, surface, signal),
    enabled: Boolean(projectId) && (options?.enabled ?? true),
  });
}

export function useCreateCommsMutation(projectId: string, onSuccessCallback?: () => void, surface: ApiSurface = "office") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCommsPayload) => commsApi.createEntry(projectId, payload, surface),
    onSuccess: () => {
      toast.success("Catatan Comms berhasil disimpan.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.comms.project(surface, projectId) });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menyimpan catatan Comms.");
    },
  });
}

export function useUpdateCommsMutation(projectId: string, onSuccessCallback?: () => void, surface: ApiSurface = "office") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ commsId, payload }: { commsId: string; payload: UpdateCommsPayload }) =>
      commsApi.updateEntry(commsId, payload, surface),
    onSuccess: () => {
      toast.success("Catatan Comms berhasil diperbarui.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.comms.project(surface, projectId) });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal memperbarui catatan Comms.");
    },
  });
}

export function useCommsAttachmentUpload(projectId: string, surface: ApiSurface = "office") {
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const uploadFile = async (file: File): Promise<CommsAttachmentPayload | null> => {
    const check = validateCommsAttachmentFile(file);
    if (!check.valid) {
      setErrorMessage(check.message);
      return null;
    }
    setErrorMessage(null);
    setIsUploading(true);
    try {
      const completed = await commsApi.uploadAttachment(projectId, file, surface);
      return {
        storedFileId: completed.storedFileId,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengunggah lampiran.";
      setErrorMessage(msg);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadFile, isUploading, errorMessage, clearError: () => setErrorMessage(null) };
}
