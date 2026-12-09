import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { submitExpenseWithProof, type UploadedExpenseProof } from "../lib/expense-submission";
import { supervisorDateLabel, calendarDays, shiftCalendarMonth } from "../../../lib/supervisor-date";

describe("Tanggal Indonesia dan batch 10 bukti pengeluaran", () => {
  it("format tanggal tetap DD/MM/YYYY termasuk nol awal dan kalender kabisat", () => {
    assert.equal(supervisorDateLabel("2026-01-09"), "09/01/2026");
    assert.equal(supervisorDateLabel("2026-12-09T00:00:00Z"), "09/12/2026");
    assert.equal(calendarDays("2028-02").includes("2028-02-29"), true);
    assert.equal(shiftCalendarMonth("2026-12", 1), "2027-01");
    assert.equal(shiftCalendarMonth("2026-01", -1), "2025-12");
  });
  it("retry batch melanjutkan file yang gagal tanpa menggandakan unggahan dan catatan", async () => {
    const files = Array.from({ length: 10 }, (_, index) => new File(["photo"], `${index}.jpg`, { type: "image/jpeg" }));
    let receipt: UploadedExpenseProof | null = null;
    let calls = 0;
    let saved = 0;
    const options = { proof: files[0], proofs: files, areaId: "area", uploaded: receipt, signal: new AbortController().signal,
      values: { category: "MEAL" as const, expenseDate: "2026-01-01", amount: "60000", description: "Konsumsi" },
      onUploaded: (value: UploadedExpenseProof) => { receipt = value; }, onPhase: () => {},
      upload: async (_id: string, _file: File, index: number) => { calls++; if (calls === 5) throw new Error("Network"); return { storedFileId: `proof-${index}` }; },
      save: async (payload: { proofStoredFileIds?: string[] }) => { saved++; assert.equal(payload.proofStoredFileIds?.length, 10); },
    };
    await assert.rejects(() => submitExpenseWithProof(options), /Network/);
    assert.equal(saved, 0);
    await submitExpenseWithProof({ ...options, uploaded: receipt });
    assert.equal(calls, 11); assert.equal(saved, 1);
  });
  it("11 foto ditolak sebelum unggah atau simpan", async () => {
    const files = Array.from({ length: 11 }, () => new File(["photo"], "nota.jpg", { type: "image/jpeg" }));
    let calls = 0;
    await assert.rejects(() => submitExpenseWithProof({ proof: files[0], proofs: files, areaId: "area", uploaded: null,
      signal: new AbortController().signal, values: { category: "MEAL", expenseDate: "2026-01-01", amount: "60000", description: "Konsumsi" },
      onUploaded: () => {}, onPhase: () => {}, upload: async () => { calls++; return { storedFileId: "unexpected" }; }, save: async () => { calls++; },
    }), /1 sampai 10/);
    assert.equal(calls, 0);
  });
});
