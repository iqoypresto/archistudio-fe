import { QUERY_KEYS } from "@/core/api/query-keys";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import imageCompression from "browser-image-compression";
import { toast } from "sonner";
import { drawingApi } from "@/workspaces/office/features/projects/api/drawing.api";
import type { ApiSurface } from "@/core/api/api-surface";
import {
  validateCompressedDrawingSize,
  validateDrawingFileType,
} from "@/workspaces/office/features/projects/schemas/drawing.validation";
import type {
  DrawingFilterParams,
  DrawingMimeType,
} from "@/workspaces/office/features/projects/types/drawing.types";


export function useProjectDrawingsQuery(
  projectId: string,
  params?: DrawingFilterParams,
  options?: { enabled?: boolean },
  surface: ApiSurface = "office",
) {
  return useQuery({
    queryKey: QUERY_KEYS.drawings.list(surface, projectId, params ?? {}),
    queryFn: ({ signal }) => drawingApi.getDrawings(projectId, params, surface, signal),
    enabled: Boolean(projectId) && (options?.enabled ?? true),
  });
}

export function useArchiveDrawingMutation(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (drawingId: string) => drawingApi.archiveDrawing(drawingId),
    onSuccess: () => {
      toast.success("Drawing berhasil diarsipkan.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drawings.project("office", projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.detail("office", projectId) });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Gagal mengarsipkan Drawing.");
    },
  });
}

export function useDrawingUpload(projectId: string) {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const uploadDrawing = async (file: File): Promise<boolean> => {
    const typeCheck = validateDrawingFileType(file);
    if (!typeCheck.valid) {
      toast.error(typeCheck.message);
      return false;
    }

    setIsUploading(true);
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 3.8,
        maxWidthOrHeight: 2560,
        useWebWorker: true,
        fileType: typeCheck.mimeType,
      });

      const sizeCheck = validateCompressedDrawingSize(compressed.size);
      if (!sizeCheck.valid) {
        toast.error(sizeCheck.message);
        return false;
      }

      const mimeType = (compressed.type || typeCheck.mimeType) as DrawingMimeType;
      const completed = await drawingApi.uploadDrawing(projectId, compressed, file.name, mimeType);
      await drawingApi.createDrawing(projectId, {
        storedFileId: completed.storedFileId,
      });

      toast.success("Drawing berhasil diunggah.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.drawings.project("office", projectId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projects.detail("office", projectId) });
      return true;
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal mengunggah Drawing.";
      toast.error(msg);
      return false;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadDrawing, isUploading };
}
