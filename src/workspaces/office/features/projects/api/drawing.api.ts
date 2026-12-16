import type { ApiResponse } from "@/core/types/api.types";
import type {
  CreateDrawingPayload,
  DrawingFilterParams,
  DrawingItem,
  DrawingMimeType,
} from "@/workspaces/office/features/projects/types/drawing.types";
import { uploadApi } from "@/core/api/upload.api";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const drawingApi = {
  async getDrawings(
    projectId: string,
    params?: DrawingFilterParams,
    surface: ApiSurface = "office",
    signal?: AbortSignal,
  ): Promise<DrawingItem[]> {
    const response = await api.get<ApiResponse<DrawingItem[]>>(
      apiSurfacePath(surface, `/projects/${projectId}/drawings`),
      {
        params: { ...params, includeArchived: params?.includeArchived ? "true" : undefined },
        signal,
      },
    );
    return response.data.data;
  },

  async createDrawing(projectId: string, payload: CreateDrawingPayload): Promise<DrawingItem> {
    const response = await api.post<ApiResponse<DrawingItem>>(`/office/projects/${projectId}/drawings`, payload);
    return response.data.data;
  },

  async archiveDrawing(drawingId: string): Promise<DrawingItem> {
    const response = await api.post<ApiResponse<DrawingItem>>(`/office/drawings/${drawingId}/archive`);
    return response.data.data;
  },

  async uploadDrawing(projectId: string, file: Blob, fileName: string, contentType: DrawingMimeType) {
    return uploadApi.uploadFile({ purpose: "drawing", projectId }, file, contentType, undefined, fileName);
  },
};
