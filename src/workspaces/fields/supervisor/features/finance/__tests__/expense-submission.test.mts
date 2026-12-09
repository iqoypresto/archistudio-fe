import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { submitExpenseWithProof, type UploadedExpenseProof } from "../lib/expense-submission";
import { expenseAmountCaret, formatExpenseAmount, normalizeExpenseAmount } from "../lib/expense-amount";
import { expenseFormSchema } from "../schemas/expense.schema";

describe("Nominal rupiah dan pengiriman expense", () => {
  const values = expenseFormSchema.parse({ category: "MEAL", expenseDate: "2026-12-09", amount: "1500000", description: "Konsumsi" });
  const proof = new File(["proof"], "nota.jpg", { type: "image/jpeg" });
  it("format ribuan hanya untuk tampilan, nominal yang disimpan tetap digit rupiah", () => {
    assert.equal(formatExpenseAmount("1500000"), "1.500.000");
    assert.equal(normalizeExpenseAmount("1.500.000"), "1500000");
    assert.equal(normalizeExpenseAmount("0001500"), "1500");
    assert.equal(formatExpenseAmount(""), "");
    assert.equal(normalizeExpenseAmount("-1000"), null);
    assert.equal(normalizeExpenseAmount("1,5"), null);
    assert.equal(formatExpenseAmount("9007199254740992"), "9.007.199.254.740.992");
    assert.equal(expenseAmountCaret("1.500.000", 4), 5);
  });
  it("menunggu unggahan selesai sebelum menyimpan dan memakai nominal tanpa pemisah", async () => {
    const phases: string[] = [];
    let receipt: UploadedExpenseProof | null = null;
    const result = await submitExpenseWithProof({ proof, areaId: "area", values, uploaded: null, signal: new AbortController().signal,
      onUploaded: value => { receipt = value; }, onPhase: value => phases.push(value),
      upload: async () => { assert.deepEqual(phases, ["uploading"]); return { storedFileId: "ready-proof" }; },
      save: async payload => { assert.deepEqual(phases, ["uploading", "saving"]); assert.equal(payload.amount, 1500000); assert.equal(payload.proofStoredFileId, "ready-proof"); },
    });
    assert.equal(result, receipt);
  });
  it("gagal simpan tidak menjadi sukses; retry memakai bukti dan ID transaksi yang sama", async () => {
    let receipt: UploadedExpenseProof | null = null;
    let uploads = 0;
    const options = { proof, areaId: "area", values, uploaded: null, signal: new AbortController().signal,
      onUploaded: (value: UploadedExpenseProof) => { receipt = value; }, onPhase: () => {},
      upload: async () => { uploads += 1; return { storedFileId: "ready-proof" }; },
      save: async () => { throw new Error("Server gagal menyimpan"); },
    };
    await assert.rejects(() => submitExpenseWithProof(options), /Server gagal menyimpan/);
    const result = await submitExpenseWithProof({ ...options, uploaded: receipt, save: async payload => { assert.equal(payload.expenseId, receipt?.expenseId); } });
    assert.equal(uploads, 1); assert.equal(result, receipt);
  });
  it("pembatalan selama unggah mencegah request penyimpanan", async () => {
    const controller = new AbortController();
    let saved = false;
    await assert.rejects(() => submitExpenseWithProof({ proof, areaId: "area", values, uploaded: null, signal: controller.signal,
      onUploaded: () => {}, onPhase: () => {}, upload: async () => { controller.abort(); return { storedFileId: "proof" }; },
      save: async () => { saved = true; },
    }), { name: "AbortError" });
    assert.equal(saved, false);
  });
});
