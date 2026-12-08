import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { api } from "@/core/api/http-client";
import type { ApiResponse } from "@/core/types/api.types";
import type { CommsEntryItem, CommsFilterParams } from "@/workspaces/fields/supervisor/features/projects/types/comms.types";

export const commsApi = {
  async getEntries(projectId: string, params?: CommsFilterParams, surface: ApiSurface = "office", signal?: AbortSignal): Promise<CommsEntryItem[]> {
    const response = await api.get<ApiResponse<CommsEntryItem[]>>(apiSurfacePath(surface, `/projects/${projectId}/comms`), { params, signal });
    return response.data.data;
  },
};
