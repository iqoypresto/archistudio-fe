import { ApiError } from "@/core/api/api-error";

export function managerContextFailure(error: unknown) {
  if (!(error instanceof ApiError) || error.statusCode === 0 || error.statusCode >= 500) {
    return { message: "Pemeriksaan area dan periode gagal karena koneksi atau server bermasalah. Isian dan foto tetap tersimpan di formulir ini.", retryable: true };
  }
  const messages: Record<string, string> = {
    AREA_SCOPE_FORBIDDEN: "Anda tidak memiliki penugasan yang berizin pada area dan periode ini.",
    FORBIDDEN: "Akun ini tidak memiliki izin membuat laporan Site Manager.",
    INVALID_WEEK_START: "Periode laporan tidak valid. Pilih minggu yang tersedia dari daftar kewajiban.",
    REPORT_DATE_IN_FUTURE: "Tanggal kejadian belum boleh berada di masa depan.",
    REPORT_ALREADY_EXISTS: "Laporan untuk area dan periode ini sudah terkirim.",
    RESOURCE_NOT_FOUND: "Area atau periode laporan tidak ditemukan.",
  };
  return { message: messages[error.code] ?? error.message, retryable: [408, 429].includes(error.statusCode) };
}

/** Retry transient failures once; permission and validation failures need a different selection. */
export function retryManagerContext(failureCount: number, error: unknown) {
  return failureCount < 1 && managerContextFailure(error).retryable;
}
