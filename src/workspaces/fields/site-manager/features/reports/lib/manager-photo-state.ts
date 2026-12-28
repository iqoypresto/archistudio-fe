import { validateManagerFile, type ManagerPhoto } from "../schemas/manager-report.schema";
/** Local readiness and a server-confirmed upload are deliberately different states. */
export function managerPhotoState(photo: ManagerPhoto, uploading = false) {
  if (photo.preparing) return { label: "Memproses…", tone: "info" as const };
  if (photo.error) return { label: "Gagal", tone: "danger" as const };
  if (photo.storedFileId) return { label: "Terunggah", tone: "success" as const };
  if (!photo.file) return { label: "Pilih ulang", tone: "warning" as const };
  if (!validateManagerFile(photo.file)) return { label: "Format/ukuran salah", tone: "danger" as const };
  if (uploading) return { label: photo.progress >= 100 ? "Menyimpan…" : photo.progress > 0 ? `Mengunggah ${photo.progress}%` : "Menunggu…", tone: "info" as const };
  return { label: "Siap", tone: "success" as const };
}
