import { uploadApi } from "@/core/api/upload.api";
import type { SupportedImageMime, UploadSessionTarget } from "@/core/api/upload.types";
/** Shared storage protocol: retire previous attempt, persist receipt, send chunks, await READY. */
export async function uploadReportPhotoFile(target: UploadSessionTarget, file: Blob, contentType: SupportedImageMime, fileName: string, previousSessionId: string | null | undefined,
  callbacks: { progress: (value: number) => void; session: (id: string) => void }, signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (previousSessionId) await uploadApi.cancelSession(previousSessionId);
  return uploadApi.uploadFile(target, file, contentType, callbacks.progress, fileName, receipt => callbacks.session(receipt.uploadSessionId), signal);
}
/** Two workers, stable order and no final report commit unless every upload succeeded. */
export async function uploadPhotoBatch<T>(items: T[], upload: (item: T, order: number, signal: AbortSignal) => Promise<T | null>, signal: AbortSignal): Promise<T[] | null> {
  const results: (T | null)[] = new Array(items.length).fill(null); let next = 0;
  await Promise.all(Array.from({ length: Math.min(2, items.length) }, async () => {
    while (!signal.aborted) { const index = next++; const item = items[index]; if (!item) return; results[index] = await upload(item, index + 1, signal); }
  }));
  return results.every((item): item is T => item !== null) ? results : null;
}
