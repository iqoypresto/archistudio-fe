import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import type { ApiResponse } from "@/core/types/api.types";
import type { ProjectStorageStatus } from "../types/project-storage.types";
import type {
  CreateProjectPayload,
  PaginatedProjectsResponse,
  ProjectDetail,
  ProjectFilterParams,
  ProjectListItem,
  UpdateProjectPayload,
} from "@/workspaces/office/features/projects/types/project.types";

export const projectApi = {
  async getStorageStatus(id: string, signal?: AbortSignal): Promise<ProjectStorageStatus> {
    const response = await api.get<ApiResponse<ProjectStorageStatus>>(`/office/projects/${encodeURIComponent(id)}/storage-status`, { signal });
    return response.data.data;
  },
  async ensureStorage(id: string, signal?: AbortSignal): Promise<ProjectStorageStatus> {
    const response = await api.post<ApiResponse<ProjectStorageStatus>>(`/office/projects/${encodeURIComponent(id)}/storage-ensure`, undefined, { signal });
    return response.data.data;
  },
  /** Mengambil daftar project berpaginasi lintas seluruh status (US-04, CR-06.9). */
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

  /** Membuat master project baru (US-04, AC-04.1). */
  async createProject(payload: CreateProjectPayload): Promise<ProjectListItem> {
    const response = await api.post<ApiResponse<ProjectListItem>>("/office/projects", payload);
    return response.data.data;
  },

  /** Memperbarui master project atau transisi status proyek (US-04, CR-06.9). */
  async updateProject(id: string, payload: UpdateProjectPayload): Promise<ProjectListItem> {
    const response = await api.patch<ApiResponse<ProjectListItem>>(`/office/projects/${id}`, payload);
    return response.data.data;
  },
};
