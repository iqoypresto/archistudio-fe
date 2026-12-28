export function expenseProofFileName(expenseDate: string, order: number, mimeType: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate) || !Number.isInteger(order) || order < 1 || order > 10) throw new Error("Tanggal atau urutan bukti tidak valid.");
  const extMap: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/heic": "heic", "image/heif": "heif" };
  const extension = extMap[mimeType];
  if (!extension) throw new Error("Gunakan foto JPG, PNG, atau HEIC/HEIF.");
  return `Bukti-Pengeluaran-${expenseDate}-${String(order).padStart(2, "0")}.${extension}`;
}
