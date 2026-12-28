import assert from "node:assert/strict";
import { test } from "vitest";
import { expenseProofFileName } from "../lib/expense-proof-file-name";
test("expense proofs use the transaction date and ordered names with matching MIME extension", () => {
  assert.equal(expenseProofFileName("2026-12-15", 1, "image/jpeg"), "Bukti-Pengeluaran-2026-12-15-01.jpg");
  assert.equal(expenseProofFileName("2026-12-15", 10, "image/png"), "Bukti-Pengeluaran-2026-12-15-10.png");
  assert.equal(expenseProofFileName("2026-12-15", 2, "image/heic"), "Bukti-Pengeluaran-2026-12-15-02.heic");
  assert.equal(expenseProofFileName("2026-12-15", 3, "image/heif"), "Bukti-Pengeluaran-2026-12-15-03.heif");
  assert.throws(() => expenseProofFileName("../../secret", 1, "image/jpeg"));
  assert.throws(() => expenseProofFileName("2026-12-15", 11, "image/jpeg"));
  assert.throws(() => expenseProofFileName("2026-12-15", 1, "image/svg+xml"));
});
