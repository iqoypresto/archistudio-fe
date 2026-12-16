import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { ApiError } from "@/core/api/api-error";
import { api } from "@/core/api/http-client";
import { createAxiosErrorResponse } from "@test/helpers/http-mock.helper.mjs";
import { officeFinanceApi } from "@/workspaces/office/features/finance/api/office-finance.api";
import {
  formatFinancePeriodLabel,
  pickDefaultFinanceProjectId,
  resolveFinancePeriodRange,
  shiftFinanceAnchorDate,
} from "@/workspaces/office/features/finance/lib/finance-period.helper";

describe("CR-03 Office Finance — Period Helpers & API Client", () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it("resolveFinancePeriodRange menghitung rentang harian, mingguan (Senin-Minggu), dan bulanan termasuk kabisat", () => {
    assert.deepEqual(resolveFinancePeriodRange("daily", "2026-12-14"), {
      dateFrom: "2026-12-14",
      dateTo: "2026-12-14",
    });

    assert.deepEqual(resolveFinancePeriodRange("weekly", "2026-12-16"), {
      dateFrom: "2026-12-14",
      dateTo: "2026-12-20",
    });

    assert.deepEqual(resolveFinancePeriodRange("weekly", "2026-12-20"), {
      dateFrom: "2026-12-14",
      dateTo: "2026-12-20",
    });

    assert.deepEqual(resolveFinancePeriodRange("monthly", "2024-02-15"), {
      dateFrom: "2024-02-01",
      dateTo: "2024-02-29",
    });

    assert.deepEqual(resolveFinancePeriodRange("monthly", "2026-02-10"), {
      dateFrom: "2026-02-01",
      dateTo: "2026-02-28",
    });
  });

  it("shiftFinanceAnchorDate menggeser hari, minggu, dan bulan aman untuk tanggal 29-31", () => {
    assert.equal(shiftFinanceAnchorDate("daily", "2026-12-14", 1), "2026-12-15");
    assert.equal(shiftFinanceAnchorDate("daily", "2026-01-01", -1), "2025-12-31");
    assert.equal(shiftFinanceAnchorDate("weekly", "2026-12-14", -1), "2026-12-07");
    assert.equal(shiftFinanceAnchorDate("weekly", "2026-12-14", 1), "2026-12-21");
    assert.equal(shiftFinanceAnchorDate("monthly", "2026-01-31", 1), "2026-02-28");
    assert.equal(shiftFinanceAnchorDate("monthly", "2024-01-31", 1), "2024-02-29");
    assert.equal(shiftFinanceAnchorDate("monthly", "2026-03-31", -1), "2026-02-28");
    assert.equal(shiftFinanceAnchorDate("monthly", "2026-05-31", -1), "2026-04-30");
  });

  it("formatFinancePeriodLabel memformat label periode Indonesia untuk harian, mingguan, dan bulanan", () => {
    assert.equal(formatFinancePeriodLabel("daily", "2026-12-14", "2026-12-14"), "14 Des 2026");
    assert.equal(formatFinancePeriodLabel("weekly", "2026-12-14", "2026-12-20"), "14 Des – 20 Des 2026");
    assert.equal(formatFinancePeriodLabel("weekly", "2026-12-28", "2027-01-03"), "28 Des 2026 – 3 Jan 2027");
    assert.equal(formatFinancePeriodLabel("monthly", "2026-12-01", "2026-12-31"), "Desember 2026");
  });

  it("pickDefaultFinanceProjectId memprioritaskan proyek BERJALAN pertama dan fallback ke item pertama", () => {
    assert.equal(
      pickDefaultFinanceProjectId([
        { id: "p-prep", status: "PERSIAPAN" },
        { id: "p-run-1", status: "BERJALAN" },
        { id: "p-run-2", status: "BERJALAN" },
      ]),
      "p-run-1",
    );
    assert.equal(
      pickDefaultFinanceProjectId([
        { id: "p-done", status: "SELESAI" },
        { id: "p-prep", status: "PERSIAPAN" },
      ]),
      "p-done",
    );
    assert.equal(pickDefaultFinanceProjectId([]), "");
  });

  it("officeFinanceApi meneruskan filter sinkron ke endpoint /office/expenses, summary, export CSV, dan export XLSX", async () => {
    const calls: { url: string; params: Record<string, unknown>; responseType?: string }[] = [];

    api.defaults.adapter = async (config) => {
      const url = config.url ?? "";
      const params = (config.params ?? {}) as Record<string, unknown>;
      calls.push({ url, params, responseType: config.responseType });

      if (url === "/office/expenses") {
        return {
          status: 200,
          statusText: "OK",
          headers: {},
          config,
          data: {
            success: true,
            message: "OK",
            data: [],
            meta: {
              page: 2,
              pageSize: 30,
              totalItems: 0,
              totalPages: 0,
              hasNextPage: false,
              hasPreviousPage: true,
            },
          },
        };
      }

      if (url === "/office/expenses/summary") {
        return {
          status: 200,
          statusText: "OK",
          headers: {},
          config,
          data: {
            success: true,
            message: "OK",
            data: {
              projectId: "proj-1",
              period: "monthly",
              anchorDate: "2026-12-14",
              dateFrom: "2026-12-01",
              dateTo: "2026-12-31",
              totalAmount: "250000",
              totalTransactions: 2,
              categories: [{ category: "MEAL", amount: "250000", count: 2, percentage: 100 }],
            },
          },
        };
      }

      if (url === "/office/expenses/export") {
        return {
          status: 200,
          statusText: "OK",
          headers: { "content-disposition": 'attachment; filename="laporan-des-2026.csv"' },
          config,
          data: new Blob(["tanggal,nominal"], { type: "text/csv" }),
        };
      }

      if (url === "/office/expenses/export-xlsx") {
        return {
          status: 200,
          statusText: "OK",
          headers: {},
          config,
          data: new Blob(["xlsx-bytes"], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
        };
      }

      throw new Error(`Unexpected URL: ${url}`);
    };

    const listResult = await officeFinanceApi.list({
      projectId: "proj-1",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
      areaId: "area-1",
      category: "MEAL",
      sortBy: "highest",
      page: 2,
    });
    assert.equal(listResult.success, true);

    const summaryResult = await officeFinanceApi.summary({
      projectId: "proj-1",
      period: "monthly",
      anchorDate: "2026-12-14",
      areaId: "area-1",
      category: "MEAL",
    });
    assert.equal(summaryResult.totalTransactions, 2);

    const csvResult = await officeFinanceApi.exportCsv({
      projectId: "proj-1",
      period: "monthly",
      anchorDate: "2026-12-14",
      areaId: "area-1",
      category: "MEAL",
    });
    assert.equal(csvResult.fileName, "laporan-des-2026.csv");
    assert.ok(csvResult.blob instanceof Blob);

    const xlsxResult = await officeFinanceApi.exportXlsx({
      projectId: "proj-1",
      period: "monthly",
      anchorDate: "2026-12-14",
      areaId: "area-1",
      category: "MEAL",
    });
    assert.equal(xlsxResult.fileName, "pengeluaran-monthly-2026-12-01.xlsx");
    assert.ok(xlsxResult.blob instanceof Blob);

    assert.deepEqual(calls[0], {
      url: "/office/expenses",
      params: {
        projectId: "proj-1",
        dateFrom: "2026-12-01",
        dateTo: "2026-12-31",
        areaId: "area-1",
        category: "MEAL",
        sortBy: "highest",
        page: 2,
        pageSize: 30,
      },
      responseType: undefined,
    });
    assert.deepEqual(calls[1], {
      url: "/office/expenses/summary",
      params: {
        projectId: "proj-1",
        period: "monthly",
        anchorDate: "2026-12-14",
        areaId: "area-1",
        category: "MEAL",
      },
      responseType: undefined,
    });
    assert.equal(calls[2]?.responseType, "blob");
    assert.equal(calls[3]?.responseType, "blob");
  });

  it("officeFinanceApi.exportXlsx meneruskan pesan error JSON dari binary blob response", async () => {
    api.defaults.adapter = async (config) => {
      const jsonBlob = new Blob(
        [JSON.stringify({ success: false, error: { code: "EXPENSE_EXPORT_TOO_LARGE", message: "Maksimal 5.000 transaksi untuk ekspor." } })],
        { type: "application/json" },
      );
      throw createAxiosErrorResponse(400, jsonBlob, config);
    };

    await assert.rejects(
      () =>
        officeFinanceApi.exportXlsx({
          projectId: "proj-1",
          period: "monthly",
          anchorDate: "2026-12-14",
        }),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.code, "EXPENSE_EXPORT_TOO_LARGE");
        assert.equal(error.message, "Maksimal 5.000 transaksi untuk ekspor.");
        return true;
      },
    );
  });
});
