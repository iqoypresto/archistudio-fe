import { compressSupervisorImage, MAX_UPLOAD_IMAGE_BYTES } from "../../../lib/prepare-supervisor-image";

const ALLOWED_EXPENSE_MIMES = ["image/jpeg", "image/png", "image/heic", "image/heif"] as const;
const HEIC_MIMES = ["image/heic", "image/heif"];
const EXT_TO_MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", heic: "image/heic", heif: "image/heif" };

export interface PreparedExpenseProof { file: File; originalBytes: number }

export function resolveExpenseProofMime(file: Pick<File, "type"> & { name?: string }) {
  if (file.type && file.type !== "application/octet-stream") return file.type;
  const ext = file.name?.split(".").pop()?.toLowerCase();
  return EXT_TO_MIME[ext ?? ""] ?? file.type;
}

export function isHeicExpenseProof(mime: string) {
  return HEIC_MIMES.includes(mime);
}

export function assertExpenseProof(file: Pick<File, "type" | "size"> & { name?: string }) {
  const mime = resolveExpenseProofMime(file);
  if (!(ALLOWED_EXPENSE_MIMES as readonly string[]).includes(mime)) throw new Error("Gunakan foto JPG, PNG, atau HEIC/HEIF untuk bukti pengeluaran.");
  if (!file.size) throw new Error("Berkas foto kosong. Pilih foto lain.");
  if (isHeicExpenseProof(mime) && file.size > MAX_UPLOAD_IMAGE_BYTES) throw new Error("Foto HEIC/HEIF maksimal 5 MiB. Pilih foto yang lebih kecil.");
}

export function assertPreparedExpenseProof(file: Pick<File, "type" | "size"> & { name?: string }) {
  assertExpenseProof(file);
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) throw new Error("Ukuran bukti setelah kompresi maksimal 5 MiB.");
}

export async function prepareExpenseProof(file: File, signal: AbortSignal,
  compress: typeof compressSupervisorImage = compressSupervisorImage): Promise<PreparedExpenseProof> {
  assertExpenseProof(file);
  const mime = resolveExpenseProofMime(file);
  const normalized = file.type === mime ? file : new File([file], file.name, { type: mime, lastModified: file.lastModified });
  if (isHeicExpenseProof(mime)) return { file: normalized, originalBytes: file.size };
  const compressed = await compress(normalized, mime, signal);
  signal.throwIfAborted();
  assertPreparedExpenseProof(compressed);
  return { file: compressed, originalBytes: file.size };
}

export function proofSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.ceil(bytes / 1024)} KiB` : `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}
