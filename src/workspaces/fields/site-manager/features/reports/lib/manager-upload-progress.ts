import type { ManagerPhoto } from "../schemas/manager-report.schema";
export function managerUploadProgress(photos: ManagerPhoto[]) {
  let totalBytes = 0; let uploadedBytes = 0; let ready = 0; let totalWeight = 0; let sentWeight = 0;
  for (const photo of photos) {
    const fraction = photo.storedFileId ? 1 : Math.max(0, Math.min(99, photo.progress || 0)) / 100;
    const bytes = photo.file?.size ?? 0;
    const weight = bytes || 1;
    totalBytes += bytes; uploadedBytes += bytes * fraction;
    totalWeight += weight; sentWeight += weight * fraction;
    if (photo.storedFileId) ready++;
  }
  return { percentage: totalWeight ? Math.min(99, Math.floor(sentWeight / totalWeight * 100)) : 0,
    ready, total: photos.length, totalBytes, uploadedBytes: Math.floor(uploadedBytes) };
}
export function managerTransferSize(bytes: number) {
  const unit = bytes >= 1024 * 1024 ? "MB" : "KB";
  const size = bytes / (unit === "MB" ? 1024 * 1024 : 1024);
  return `${size.toLocaleString("id-ID", { maximumFractionDigits: 1 })} ${unit}`;
}
