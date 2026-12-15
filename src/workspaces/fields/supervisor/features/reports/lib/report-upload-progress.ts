import type { PhotoQueueItem } from "../types/photo-queue.types";
export function reportUploadProgress(photos: PhotoQueueItem[]) {
  const allSizesKnown = photos.length > 0 && photos.every(photo => Boolean(photo.file));
  let totalBytes = 0, sentBytes = 0, weight = 0, sentWeight = 0, ready = 0;
  for (const photo of photos) {
    const complete = Boolean(photo.storedFileId);
    const fraction = complete ? 1 : photo.status === "uploading" ? Math.min(99, Math.max(0, photo.progress || 0)) / 100 : 0;
    const bytes = photo.file?.size ?? 0;
    const photoWeight = allSizesKnown ? bytes || 1 : 1;
    totalBytes += bytes; sentBytes += bytes * fraction; weight += photoWeight; sentWeight += photoWeight * fraction;
    if (complete) ready++;
  }
  return { percentage: weight ? Math.min(99, Math.floor(sentWeight / weight * 100)) : 0,
    ready, total: photos.length, totalBytes, sentBytes: Math.floor(sentBytes), allSizesKnown };
}
export function reportUploadSize(bytes: number) {
  const divisor = bytes >= 1024 * 1024 ? 1024 * 1024 : 1024;
  return `${(bytes / divisor).toLocaleString("id-ID", { maximumFractionDigits: 1 })} ${divisor === 1024 ? "KB" : "MB"}`;
}
