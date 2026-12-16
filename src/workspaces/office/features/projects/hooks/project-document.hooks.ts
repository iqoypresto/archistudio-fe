import { QUERY_KEYS } from "@/core/api/query-keys";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { projectDocumentApi } from "@/workspaces/office/features/projects/api/project-document.api";
import {
  getDocumentTypeLabel,
  validateProjectDocumentFile,
} from "@/workspaces/office/features/projects/schemas/project-document.validation";
import type {
  ProjectDocumentFilterParams,
  ProjectDocumentType,
} from "@/workspaces/office/features/projects/types/project-document.types";


export function useProjectDocumentsQuery(
  projectId: string,
  params?: ProjectDocumentFilterParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.projectDocuments.list(projectId, params ?? {}),
    queryFn: () => projectDocumentApi.getDocumentView(projectId, params),
    enabled: Boolean(projectId) && (options?.enabled ?? true),
  });
}

export function useDeleteProjectDocumentMutation(
  projectId: string,
  onSuccessCallback?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (documentId: string) => projectDocumentApi.deleteDocument(documentId),
    onSuccess: () => {
      toast.success("Dokumen berhasil dihapus permanen.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projectDocuments.project(projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.detail("office", projectId) });
      onSuccessCallback?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal menghapus dokumen.");
    },
  });
}

export function useProjectDocumentUpload(projectId: string) {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const uploadFiles = async (files: File[], type: ProjectDocumentType): Promise<void> => {
    if (files.length === 0) return;
    setIsUploading(true);
    let successCount = 0;

    try {
      for (const file of files) {
        const check = validateProjectDocumentFile(file);
        if (!check.valid) {
          toast.error(`${file.name}: ${check.message}`);
          continue;
        }
        const completed = await projectDocumentApi.uploadDocument(projectId, type, file);
        await projectDocumentApi.createDocument(projectId, {
          type,
          storedFileId: completed.storedFileId,
        });
        successCount += 1;
      }

      if (successCount > 0) {
        toast.success(`${successCount} file ${getDocumentTypeLabel(type)} berhasil diunggah.`);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengunggah dokumen.";
      toast.error(msg);
    } finally {
      if (successCount > 0) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projectDocuments.project(projectId) });
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.detail("office", projectId) });
      }
      setIsUploading(false);
    }
  };

  return { uploadFiles, isUploading };
}
