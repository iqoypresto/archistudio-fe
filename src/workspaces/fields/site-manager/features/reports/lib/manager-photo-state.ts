import { validateManagerFile, type ManagerPhoto } from "../schemas/manager-report.schema";
/** Local readiness and a server-confirmed upload are deliberately different states. */
export function managerPhotoState(photo: ManagerPhoto, uploading = false) {
  if (photo.preparing) return { label: "Menyiapkan…", tone: "info" as const };
  if (photo.error) return { label: "Gagal", tone: "danger" as const };
  if (photo.storedFileId) return { label: "Terunggah", tone: "success" as const };
  if (!photo.file) return { label: "Perlu dipilih ulang", tone: "warning" as const };
  if (!validateManagerFile(photo.file)) return { label: "Format/ukuran tidak sesuai", tone: "danger" as const };
  if (uploading) return { label: photo.progress >= 100 ? "Memastikan unggahan…" : photo.progress > 0 ? `Mengunggah ${photo.progress}%` : "Menunggu unggahan", tone: "info" as const };
  return { label: "Siap dikirim", tone: "muted" as const };
}
