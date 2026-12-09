import { getAuthSignal } from "@/core/auth/auth-lifecycle";
import { ApiError } from "@/core/api/api-error";
import type {
  CompletedStoredFile,
  UploadFileMime,
  UploadSessionPayload,
  UploadSessionReceipt,
  UploadSessionStatus,
  UploadSessionTarget,
} from "@/core/api/upload.types";
import type { ApiResponse } from "@/core/types/api.types";
import { api } from "./http-client";

const MAX_UNCHANGED_OFFSET_RETRIES = 3;
const SESSIONS_PATH = "/uploads/sessions";

function isTransientUploadError(error: unknown): boolean {
  return error instanceof ApiError && (error.code === "NETWORK_ERROR" || error.statusCode >= 500);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

class UploadApi {
  async createSession(payload: UploadSessionPayload, signal?: AbortSignal): Promise<UploadSessionReceipt> {
    const response = await api.post<ApiResponse<UploadSessionReceipt>>(SESSIONS_PATH, payload, { signal });
    return response.data.data;
  }

  async getStatus(uploadSessionId: string, signal?: AbortSignal): Promise<UploadSessionStatus> {
    const response = await api.get<ApiResponse<UploadSessionStatus>>(
      `/uploads/sessions/${uploadSessionId}`,
      { signal },
    );
    return response.data.data;
  }

  async cancelSession(uploadSessionId: string): Promise<void> {
    await api.delete(`/uploads/sessions/${uploadSessionId}`);
  }

  async uploadFile(
    payload: UploadSessionTarget,
    file: Blob & { name?: string },
    contentType: UploadFileMime,
    onProgress?: (percent: number) => void,
    fileName?: string,
    onSessionCreated?: (receipt: UploadSessionReceipt) => void,
    signal?: AbortSignal,
  ): Promise<CompletedStoredFile> {
    signal = signal ? AbortSignal.any([signal, getAuthSignal()]) : getAuthSignal();
    const receipt = await this.createSession({
      ...payload,
      file: {
        requestId: crypto.randomUUID(),
        fileName: fileName || file.name || "upload",
        contentType,
        fileSizeBytes: file.size,
      },
    } as UploadSessionPayload, signal);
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
            `${SESSIONS_PATH}/${receipt.uploadSessionId}/chunks`,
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
          const reconciled = await this.getStatus(receipt.uploadSessionId, signal).catch(() => null);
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

      const completed = await this.completeSession(receipt.uploadSessionId, signal);
      onProgress?.(100);
      return completed;
    } catch (error) {
      await this.cancelSession(receipt.uploadSessionId).catch(() => undefined);
      throw error;
    }
  }

  private async completeSession(id: string, signal?: AbortSignal): Promise<CompletedStoredFile> {
    for (let attempt = 0; ; attempt += 1) {
      try {
        const response = await api.post<ApiResponse<CompletedStoredFile>>(`${SESSIONS_PATH}/${id}/complete`, undefined, { signal, timeout: 60_000 });
        return response.data.data;
      } catch (error) {
        const temporary = isTransientUploadError(error) || error instanceof ApiError && ["CONFLICT", "RATE_LIMITED"].includes(error.code);
        if (signal?.aborted || !temporary || attempt >= 2) throw error;
        await wait(500 * 2 ** attempt);
      }
    }
  }

}

export const uploadApi = new UploadApi();
