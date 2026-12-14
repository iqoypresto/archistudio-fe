import { z } from "zod";
export const managerReportSchema = z.object({
  areaId: z.string().uuid("Pilih area laporan."),
  eventDate: z.iso.date("Pilih tanggal kejadian."),
  bodyBlocks: z.array(z.object({ type: z.enum(["paragraph", "bullet"]), text: z.string().trim().min(1, "Isi bagian laporan.").max(5000) })).min(1).max(50),
}).refine(v => v.bodyBlocks.reduce((sum, b) => sum + b.text.length, 0) <= 50000, { path: ["bodyBlocks"], message: "Total isi maksimal 50.000 karakter." });
export type ManagerReportValues = z.infer<typeof managerReportSchema>;
export interface ManagerPhoto {
  id: string; name: string; caption: string; file?: File; storedFileId?: string;
  progress: number; error?: string; uploadSessionId?: string; preparing?: boolean; preparationFailed?: boolean; originalFile?: File;
}
export function validateManagerPhotos(photos: ManagerPhoto[]) {
  if (!photos.length || photos.length > 20) return "Sertakan 1–20 foto.";
  if (photos.some(p => p.preparing)) return "Tunggu persiapan foto selesai.";
  if (photos.some(p => p.preparationFailed)) return "Coba lagi persiapan foto yang gagal atau pilih ulang foto.";
  if (photos.some(p => p.caption.trim().length > 500)) return "Keterangan foto maksimal 500 karakter.";
  if (photos.some(p => p.file && !p.storedFileId && !validateManagerFile(p.file))) return "Foto harus JPG, PNG, WebP dan maksimal 5 MB.";
  if (photos.some(p => !p.file && !p.storedFileId)) return "Pilih ulang foto lokal setelah halaman dimuat ulang.";
  return null;
}
export function validateManagerFile(file: File) {
  return ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size > 0 && file.size <= 5 * 1024 * 1024;
}
