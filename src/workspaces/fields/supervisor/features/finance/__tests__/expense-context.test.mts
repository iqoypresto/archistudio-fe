import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { api } from "@/core/api/http-client";
import { expenseApi } from "../api/expense.api";
import { expenseFormSchema } from "../schemas/expense.schema";
import { mondayOf, shiftDays } from "../lib/expense.utils";

describe("US-34/35 — konteks, minggu dan validasi keuangan", () => {
  it("list dan summary mengirim area serta rentang minggu yang sama", async () => {
    const previous = api.defaults.adapter;
    const requests: Array<{ url?: string; params: Record<string, unknown> }> = [];
    api.defaults.adapter = async config => {
      requests.push({ url: config.url, params: config.params });
      return { config, status: 200, statusText: "OK", headers: {}, data: { success: true, data: [], meta: {} } };
    };
    try {
      await expenseApi.list("project-a", "fields/supervisor", undefined, 2, "area-a", "2026-12-07");
      await expenseApi.summary("project-a", "2026-12-07", "fields/supervisor", undefined, "area-a");
      assert.deepEqual(requests[0]?.params, { projectId: "project-a", areaId: "area-a", page: 2, pageSize: 10, dateFrom: "2026-12-07", dateTo: "2026-12-13" });
      assert.deepEqual(requests[1]?.params, { projectId: "project-a", areaId: "area-a", weekStart: "2026-12-07" });
    } finally { api.defaults.adapter = previous; }
  });
  it("minggu Senin–Minggu tetap benar saat berganti tahun", () => {
    assert.equal(mondayOf("2027-01-01"), "2026-12-28");
    assert.equal(shiftDays("2026-12-28", 6), "2027-01-03");
  });
  it("menerima isian sah tanpa field pilihan project/area", () => {
    const result = expenseFormSchema.parse({ category: "MEAL", expenseDate: "2026-12-09", amount: "50000", description: " Konsumsi pekerja " });
    assert.equal(result.description, "Konsumsi pekerja");
  });
  it("menolak nominal nol, pecahan, negatif, batas integer, keterangan kosong dan tanggal tidak sah", () => {
    const valid = { category: "MEAL", expenseDate: "2026-12-09", amount: "50000", description: "Konsumsi" };
    for (const amount of ["0", "-1", "1.5", "9007199254740992", "abc"]) assert.equal(expenseFormSchema.safeParse({ ...valid, amount }).success, false);
    assert.equal(expenseFormSchema.safeParse({ ...valid, description: "   " }).success, false);
    assert.equal(expenseFormSchema.safeParse({ ...valid, expenseDate: "2026-02-30" }).success, false);
  });
});
