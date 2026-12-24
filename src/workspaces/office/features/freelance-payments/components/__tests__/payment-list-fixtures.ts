import type { PaymentPayeeItem, PaymentRecordItem } from "../../types/payment.types";
export const payee: PaymentPayeeItem = {
  id: "p", type: "FREELANCE", name: "Budi", phone: null, createdAt: "2026-01-01", updatedAt: "2026-01-01",
  summary: { recordCount: 2, paidCount: 1, unpaidCount: 1, totalPaid: 100, totalUnpaid: 200, latestRecordDate: null },
};
export const record: PaymentRecordItem = {
  id: "r", payeeId: "p", status: "UNPAID", amount: 200, recordDate: "2026-01-01", dueDate: null,
  proofStoredFileId: null, proofFileName: null, proofMimeType: null, proofSizeBytes: null, proofContentPath: null,
  createdById: "u", createdAt: "2026-01-01", updatedAt: "2026-01-01",
};
