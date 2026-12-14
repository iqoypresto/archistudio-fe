import { compressReportImage } from "./prepare-report-image";
import { readPhotoTakenAt } from "./report-photo-exif";
export async function prepareReportPhotoFile(file: File, contentType: string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const exif = await readPhotoTakenAt(file);
  signal?.throwIfAborted();
  const prepared = ["image/heic", "image/heif"].includes(contentType) ? file : await compressReportImage(file, contentType, signal);
  signal?.throwIfAborted();
  return { file: prepared, takenAt: exif.takenAt };
}
