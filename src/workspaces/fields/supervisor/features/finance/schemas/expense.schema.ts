import { z } from "zod";
import { todayJakarta } from "../lib/expense.utils";

export const expenseFormSchema = z.object({
  category: z.enum(["MEAL", "TRANSPORT_FUEL", "LODGING", "MATERIAL_SUPPLIES", "OTHER"]),
  expenseDate: z.iso.date("Pilih tanggal pengeluaran yang valid.")
    .refine(value => value <= todayJakarta(), "Tanggal pengeluaran tidak boleh melewati hari ini (WIB)."),
  amount: z.string().regex(/^\d+$/, "Masukkan nominal rupiah bulat positif.")
    .refine(value => Number.isSafeInteger(Number(value)) && Number(value) > 0, "Nominal harus berupa rupiah bulat positif."),
  description: z.string().trim().min(1, "Keterangan wajib diisi.").max(2000, "Maksimal 2.000 karakter."),
});
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;
