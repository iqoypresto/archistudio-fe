import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { AreaListItem } from "@/workspaces/fields/supervisor/features/projects/types/area.types";

export const areaApi = {
  /** Mengambil daftar area dalam project beserta penugasan aktif (US-05). */
  async getAreasByProject(projectId: string, surface: ApiSurface = "office"): Promise<AreaListItem[]> {
    const response = await api.get<ApiResponse<AreaListItem[]>>(
      apiSurfacePath(surface, `/projects/${projectId}/areas`),
    );
    return response.data.data;
  },
};
