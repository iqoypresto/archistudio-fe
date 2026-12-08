import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { DrawingFilterParams, DrawingItem } from "@/workspaces/fields/supervisor/features/projects/types/drawing.types";

export const drawingApi = {
  async getDrawings(projectId: string, params?: DrawingFilterParams, surface: ApiSurface = "office"): Promise<DrawingItem[]> {
    const response = await api.get<ApiResponse<DrawingItem[]>>(
      apiSurfacePath(surface, `/projects/${projectId}/drawings`),
      { params: { ...params, includeArchived: params?.includeArchived ? "true" : undefined } },
    );
    return response.data.data;
  },
};
