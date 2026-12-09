import { compressSupervisorImage, MAX_UPLOAD_IMAGE_BYTES } from "../../../lib/prepare-supervisor-image";

export interface PreparedExpenseProof { file: File; originalBytes: number }

export function assertExpenseProof(file: Pick<File, "type" | "size">) {
  if (!["image/jpeg", "image/png"].includes(file.type)) throw new Error("Gunakan foto JPG atau PNG untuk bukti pengeluaran.");
  if (!file.size) throw new Error("Berkas foto kosong. Pilih foto lain.");
}

export function assertPreparedExpenseProof(file: Pick<File, "type" | "size">) {
  assertExpenseProof(file);
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) throw new Error("Ukuran bukti setelah kompresi maksimal 5 MiB.");
}

export async function prepareExpenseProof(file: File, signal: AbortSignal,
  compress: typeof compressSupervisorImage = compressSupervisorImage): Promise<PreparedExpenseProof> {
  assertExpenseProof(file);
  const compressed = await compress(file, file.type, signal);
  signal.throwIfAborted();
  assertPreparedExpenseProof(compressed);
  return { file: compressed, originalBytes: file.size };
}

export function proofSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KiB` : `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}
