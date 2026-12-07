import type { ApiResponse } from "@/core/types/api.types";
import type {
  CommsEntryItem,
  CommsFilterParams,
  CreateCommsPayload,
  UpdateCommsPayload,
} from "@/workspaces/fields/supervisor/features/projects/types/comms.types";
import type { UploadFileMime } from "@/core/api/upload.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { uploadApi } from "@/core/api/upload.api";

function apiPayload<T extends CreateCommsPayload | UpdateCommsPayload>(payload: T) {
  return {
    ...payload,
    ...(payload.attachment && { attachment: { storedFileId: payload.attachment.storedFileId } }),
  };
}

export const commsApi = {
  async getEntries(projectId: string, params?: CommsFilterParams, surface: ApiSurface = "office", signal?: AbortSignal): Promise<CommsEntryItem[]> {
    const response = await api.get<ApiResponse<CommsEntryItem[]>>(apiSurfacePath(surface, `/projects/${projectId}/comms`), { params, signal });
    return response.data.data;
  },

  async createEntry(projectId: string, payload: CreateCommsPayload, surface: ApiSurface = "office"): Promise<CommsEntryItem> {
    const response = await api.post<ApiResponse<CommsEntryItem>>(
      apiSurfacePath(surface, `/projects/${projectId}/comms`), apiPayload(payload),
    );
    return response.data.data;
  },

  async updateEntry(commsId: string, payload: UpdateCommsPayload, surface: ApiSurface = "office"): Promise<CommsEntryItem> {
    const response = await api.patch<ApiResponse<CommsEntryItem>>(
      apiSurfacePath(surface, `/comms/${commsId}`), apiPayload(payload),
    );
    return response.data.data;
  },

  async uploadAttachment(projectId: string, file: File, surface: ApiSurface = "office") {
    return uploadApi.uploadFile(
      { purpose: "comms-attachment", projectId }, file, file.type as UploadFileMime,
      undefined, file.name, surface,
    );
  },
};
