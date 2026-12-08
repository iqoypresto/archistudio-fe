import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type {
  PaginatedProjectsResponse,
  ProjectDetail,
  ProjectFilterParams,
} from "@/workspaces/fields/supervisor/features/projects/types/project.types";

export const projectApi = {
  /** Mengambil daftar project aktif berpaginasi (US-04). */
  async getProjects(
    params?: ProjectFilterParams,
    surface: ApiSurface = "office",
    signal?: AbortSignal,
  ): Promise<PaginatedProjectsResponse> {
    const response = await api.get<PaginatedProjectsResponse>(apiSurfacePath(surface, "/projects"), {
      params,
      signal,
    });
    return response.data;
  },

  /** Mengambil detail project berdasarkan ID (US-04). */
  async getProjectById(id: string, surface: ApiSurface = "office"): Promise<ProjectDetail> {
    const response = await api.get<ApiResponse<ProjectDetail>>(apiSurfacePath(surface, `/projects/${id}`));
    return response.data.data;
  },
};
