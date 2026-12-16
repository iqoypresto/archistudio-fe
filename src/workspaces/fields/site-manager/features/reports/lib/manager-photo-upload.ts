import { uploadReportPhotoFile } from "@/shared/lib/report-photo-upload";
import type { SupportedImageMime } from "@/core/api/upload.types";
import type { ManagerPhoto } from "../schemas/manager-report.schema";

/** Keep the receipt before bytes start, so a failed attempt remains cancellable/retryable. */
export async function uploadManagerPhoto(photo: ManagerPhoto, target: { areaId: string; reportId: string; photoOrder?: number }, patch: (change: Partial<ManagerPhoto>) => void, signal: AbortSignal): Promise<ManagerPhoto> {
  signal.throwIfAborted();
  if (photo.storedFileId) return photo;
  if (!photo.file) throw new Error(`Pilih ulang ${photo.name}.`);
  const receipt = await uploadReportPhotoFile({ purpose: "site-manager-report-photo", ...target, photoOrder: target.photoOrder ?? 1 }, photo.file,
    photo.file.type as SupportedImageMime, photo.name, photo.uploadSessionId,
    { progress: progress => patch({ progress }), session: id => patch({ uploadSessionId: id, progress: 0, error: undefined }) }, signal);
  return { ...photo, storedFileId: receipt.storedFileId, uploadSessionId: receipt.uploadSessionId, progress: 100, error: undefined };
}
