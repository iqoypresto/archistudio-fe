export function expenseProofFileName(expenseDate: string, order: number, mimeType: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expenseDate) || !Number.isInteger(order) || order < 1 || order > 10) throw new Error("Tanggal atau urutan bukti tidak valid.");
  const extension = mimeType === "image/png" ? "png" : mimeType === "image/jpeg" ? "jpg" : null;
  if (!extension) throw new Error("Gunakan foto JPG atau PNG.");
  return `Bukti-Pengeluaran-${expenseDate}-${String(order).padStart(2, "0")}.${extension}`;
}
