import type { SupportedImageMime } from "@/core/api/upload.types";

export type UploadQueueStatus = "idle" | "local" | "compressing" | "signing" | "uploading" | "uploaded" | "failed";

export interface PhotoQueueItem {
  id: string;
  fileName: string;
  contentType: SupportedImageMime;
  previewUrl: string;
  file: Blob | null;
  status: UploadQueueStatus;
  progress: number;
  caption: string;
  storedFileId: string | null;
  uploadSessionId: string | null;
  takenAt: string | null;
  errorMessage: string | null;
}
