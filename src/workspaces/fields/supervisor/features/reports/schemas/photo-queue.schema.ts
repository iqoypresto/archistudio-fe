import type { SupportedImageMime } from "@/core/api/upload.types";
import type { UploadQueueStatus } from "@/workspaces/fields/supervisor/features/reports/types/photo-queue.types";

const MIN_REPORT_PHOTOS = 1;
export const MAX_REPORT_PHOTOS = 15;

const ALLOWED_IMAGE_MIMES: readonly SupportedImageMime[] = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
];

export interface FileInputSummary {
  name: string;
  type: string;
  size: number;
}

export type PhotoSelectionValidationResult =
  | { ok: true }
  | {
      ok: false;
      code: "INVALID_PHOTO_COUNT" | "UNSUPPORTED_FILE_TYPE" | "FILE_TOO_LARGE";
      message: string;
    };

export function isSupportedImageMime(mime: string): mime is SupportedImageMime {
  return (ALLOWED_IMAGE_MIMES as readonly string[]).includes(mime);
}

export function validateSelectedPhotoFiles(
  currentCount: number,
  incomingFiles: ReadonlyArray<FileInputSummary>
): PhotoSelectionValidationResult {
  const totalAfterAdd = currentCount + incomingFiles.length;
  if (totalAfterAdd < MIN_REPORT_PHOTOS || totalAfterAdd > MAX_REPORT_PHOTOS) {
    return {
      ok: false,
      code: "INVALID_PHOTO_COUNT",
      message: "Jumlah foto laporan harus antara 1 sampai 15 foto.",
    };
  }
  const unsupported = incomingFiles.find((file) => !isSupportedImageMime(resolvePhotoMime(file)));
  if (unsupported) {
    return {
      ok: false,
      code: "UNSUPPORTED_FILE_TYPE",
      message: `Format "${unsupported.name}" tidak didukung. Gunakan JPG, PNG, atau HEIC.`,
    };
  }
  const oversizedSource = incomingFiles.find((file) => ["image/heic", "image/heif"].includes(resolvePhotoMime(file)) && file.size > 5 * 1024 * 1024);
  if (oversizedSource) return { ok: false, code: "FILE_TOO_LARGE", message: "Foto HEIC/HEIF maksimal 5 MiB. Pilih foto yang lebih kecil." };
  return { ok: true };
}

export function canSubmitPhotoQueue(
  items: ReadonlyArray<{ status: UploadQueueStatus }>
): { ready: boolean; reason?: string } {
  if (items.length < MIN_REPORT_PHOTOS || items.length > MAX_REPORT_PHOTOS) {
    return { ready: false, reason: "Jumlah foto laporan harus antara 1 sampai 15 foto." };
  }
  if (items.some((item) => item.status === "failed")) {
    return {
      ready: false,
      reason: "Masih ada foto yang perlu diperbaiki. Coba lagi foto gagal atau pilih ulang foto yang belum tersedia.",
    };
  }
  if (items.some((item) => item.status !== "uploaded")) {
    return { ready: false, reason: "Tunggu semua foto berhasil diunggah terlebih dahulu." };
  }
  return { ready: true };
}

export function resolvePhotoMime(file: FileInputSummary): string {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return ({ jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", heic: "image/heic", heif: "image/heif" } as Record<string, string>)[extension ?? ""] ?? file.type;
}
