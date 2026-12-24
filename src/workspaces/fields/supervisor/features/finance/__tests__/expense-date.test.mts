import assert from "node:assert/strict";
import { afterEach, describe, it, vi } from "vitest";
import { expenseFormSchema } from "../schemas/expense.schema";

const values = { category: "MEAL", amount: "60000", description: "Konsumsi" };
afterEach(() => vi.useRealTimers());

describe("Tanggal pengeluaran mengikuti hari kalender WIB", () => {
  it("menolak tanggal mendatang dan tanggal kalender tidak valid", () => {
    vi.useFakeTimers({ now: new Date("2026-12-09T16:59:59Z") });
    for (const expenseDate of ["2026-12-10", "2027-01-01", "2026-02-30"]) {
      assert.equal(expenseFormSchema.safeParse({ ...values, expenseDate }).success, false);
    }
    for (const expenseDate of ["2026-12-09", "2026-12-08"]) {
      assert.equal(expenseFormSchema.safeParse({ ...values, expenseDate }).success, true);
    }
  });
  it("menghitung ulang batas saat hari WIB berganti tanpa memuat ulang schema", () => {
    vi.useFakeTimers({ now: new Date("2026-12-09T16:59:59Z") });
    assert.equal(expenseFormSchema.safeParse({ ...values, expenseDate: "2026-12-10" }).success, false);
    vi.setSystemTime(new Date("2026-12-09T17:00:00Z"));
    assert.equal(expenseFormSchema.safeParse({ ...values, expenseDate: "2026-12-10" }).success, true);
    assert.equal(expenseFormSchema.safeParse({ ...values, expenseDate: "2026-12-11" }).success, false);
  });
});
