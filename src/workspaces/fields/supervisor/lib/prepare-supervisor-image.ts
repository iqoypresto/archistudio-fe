import imageCompression from "browser-image-compression";

export const SUPERVISOR_IMAGE_OPTIONS = {
  maxSizeMB: 0.8, maxWidthOrHeight: 1600, useWebWorker: true,
  libURL: "/vendor/browser-image-compression.js",
} as const;
export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024;

export async function compressSupervisorImage(file: File, contentType: string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const deadline = AbortSignal.timeout(30_000);
  const preparationSignal = signal ? AbortSignal.any([signal, deadline]) : deadline;
  let compressed: File;
  try {
    compressed = await imageCompression(file, { ...SUPERVISOR_IMAGE_OPTIONS,
      libURL: new URL(SUPERVISOR_IMAGE_OPTIONS.libURL, window.location.origin).href,
      fileType: contentType, signal: preparationSignal });
  } catch (error) {
    if (signal?.aborted) throw signal.reason;
    throw new Error(deadline.aborted ? "Persiapan foto terlalu lama. Pilih foto lebih kecil dan coba lagi."
      : "Foto tidak dapat diproses. Pilih foto JPG atau PNG yang valid.", { cause: error });
  }
  signal?.throwIfAborted();
  if (!compressed.size || compressed.size > MAX_UPLOAD_IMAGE_BYTES) {
    throw new Error("Ukuran hasil foto belum memenuhi batas unggah 5 MiB. Pilih foto lain.");
  }
  return compressed;
}
