import type { ApiResponse } from "@/core/types/api.types";
import type {
  CompletedStoredFile,
  UploadFileMime,
  UploadSessionPayload,
  UploadSessionReceipt,
  UploadSessionStatus,
  UploadSessionTarget,
} from "@/core/api/upload.types";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";
import { ApiError } from "@/core/api/api-error";
import { api } from "./http-client";

const MAX_UNCHANGED_OFFSET_RETRIES = 3;

function isTransientUploadError(error: unknown): boolean {
  return error instanceof ApiError && (error.code === "NETWORK_ERROR" || error.statusCode >= 500);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export class UploadApi {
  async createSession(payload: UploadSessionPayload, surface?: ApiSurface, signal?: AbortSignal): Promise<UploadSessionReceipt> {
    const response = await api.post<ApiResponse<UploadSessionReceipt>>(this.sessionsPath(payload, surface), payload, { signal });
    return response.data.data;
  }

  async getStatus(uploadSessionId: string, surface: ApiSurface = "office", signal?: AbortSignal): Promise<UploadSessionStatus> {
    const response = await api.get<ApiResponse<UploadSessionStatus>>(
      `${apiSurfacePath(surface, "/uploads/sessions")}/${uploadSessionId}`,
      { signal },
    );
    return response.data.data;
  }

  async cancelSession(uploadSessionId: string, surface: ApiSurface = "office"): Promise<void> {
    await api.delete(`${apiSurfacePath(surface, "/uploads/sessions")}/${uploadSessionId}`);
  }

  async uploadFile(
    payload: UploadSessionTarget,
    file: Blob & { name?: string },
    contentType: UploadFileMime,
    onProgress?: (percent: number) => void,
    fileName?: string,
    surface?: ApiSurface,
    onSessionCreated?: (receipt: UploadSessionReceipt) => void,
    signal?: AbortSignal,
  ): Promise<CompletedStoredFile> {
    const resolvedSurface = surface ?? this.defaultSurface(payload);
    const receipt = await this.createSession({
      ...payload,
      file: {
        fileName: fileName || file.name || "upload",
        contentType,
        fileSizeBytes: file.size,
      },
    } as UploadSessionPayload, resolvedSurface, signal);
    onSessionCreated?.(receipt);

    try {
      let nextOffsetBytes = 0;
      let unchangedOffsetRetries = 0;
      while (nextOffsetBytes < file.size) {
        const start = nextOffsetBytes;
        const endExclusive = Math.min(start + receipt.chunkSizeBytes, file.size);
        const chunk = file.slice(start, endExclusive);
        try {
          const response = await api.put<ApiResponse<{ nextOffsetBytes: number }>>(
            `${this.sessionsPath(payload, resolvedSurface)}/${receipt.uploadSessionId}/chunks`,
            chunk,
            {
              headers: {
                "Content-Type": "application/octet-stream",
                "Content-Range": `bytes ${start}-${endExclusive - 1}/${file.size}`,
              },
              timeout: 60_000,
              signal,
              onUploadProgress: (event) => {
                if (!onProgress) return;
                const sent = Math.min(endExclusive - start, event.loaded);
                onProgress(Math.min(99, Math.round(((start + sent) / file.size) * 100)));
              },
            },
          );
          const acknowledgedOffset = response.data.data.nextOffsetBytes;
          if (acknowledgedOffset <= start || acknowledgedOffset > file.size) {
            throw new Error("Offset upload tidak valid.");
          }
          nextOffsetBytes = acknowledgedOffset;
          unchangedOffsetRetries = 0;
        } catch (uploadError) {
          if (signal?.aborted) throw uploadError;
          const reconciled = await this.getStatus(receipt.uploadSessionId, resolvedSurface, signal).catch(() => null);
          if (!reconciled || reconciled.nextOffsetBytes < start || reconciled.nextOffsetBytes > file.size) {
            throw uploadError;
          }
          if (reconciled.nextOffsetBytes === start) {
            if (!isTransientUploadError(uploadError) || unchangedOffsetRetries >= MAX_UNCHANGED_OFFSET_RETRIES) {
              throw uploadError;
            }
            await wait(300 * 2 ** unchangedOffsetRetries);
            unchangedOffsetRetries += 1;
            continue;
          }
          nextOffsetBytes = reconciled.nextOffsetBytes;
          unchangedOffsetRetries = 0;
        }
      }

      const response = await api.post<ApiResponse<CompletedStoredFile>>(
        `${this.sessionsPath(payload, resolvedSurface)}/${receipt.uploadSessionId}/complete`,
        undefined,
        { signal },
      );
      onProgress?.(100);
      return response.data.data;
    } catch (error) {
      await this.cancelSession(receipt.uploadSessionId, resolvedSurface).catch(() => undefined);
      throw error;
    }
  }

  private defaultSurface(payload: UploadSessionTarget): ApiSurface {
    return "reportSessionId" in payload ? "field" : "office";
  }

  private sessionsPath(payload: UploadSessionTarget | UploadSessionPayload, surface?: ApiSurface): string {
    const resolvedSurface = surface ?? ("reportSessionId" in payload ? "field" : "office");
    return apiSurfacePath(resolvedSurface, "/uploads/sessions");
  }
}

export const uploadApi = new UploadApi();
