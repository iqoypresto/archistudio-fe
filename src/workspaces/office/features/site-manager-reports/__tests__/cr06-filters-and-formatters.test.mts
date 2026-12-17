import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { api } from "@/core/api/http-client";
import {
  INVALID_DATE_RANGE_MESSAGE,
  isDateRangeDraftUnchanged,
  validateDateRangeDraft,
} from "@/shared/lib/date-range-filter";
import {
  formatDateInTimezone,
  formatRupiahInput,
  formatTimeInTimezone,
} from "@/shared/lib/formatters";
import { officeSiteManagerReportApi } from "@/workspaces/office/features/site-manager-reports/api/site-manager-report.api";

describe("CR-06 Frontend — Rupiah Input, Date Range Draft/Validation, SM Date Filter & Timezone", () => {
  const originalAdapter = api.defaults.adapter;

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it("[CR-06.2] formatRupiahInput memformat angka ribuan Indonesia dan mengabaikan non-digit", () => {
    assert.equal(formatRupiahInput(""), "");
    assert.equal(formatRupiahInput("abc"), "");
    assert.equal(formatRupiahInput("0"), "0");
    assert.equal(formatRupiahInput("0005000000"), "5.000.000");
    assert.equal(formatRupiahInput("25000000"), "25.000.000");
    assert.equal(formatRupiahInput("Rp 125.500.000"), "125.500.000");
  });

  it("[CR-06.4 & CR-06.6] validateDateRangeDraft & isDateRangeDraftUnchanged memvalidasi rentang draft tanggal", () => {
    assert.equal(validateDateRangeDraft("", ""), null);
    assert.equal(validateDateRangeDraft("2026-12-01", ""), null);
    assert.equal(validateDateRangeDraft("", "2026-12-17"), null);
    assert.equal(validateDateRangeDraft("2026-12-10", "2026-12-10"), null);
    assert.equal(validateDateRangeDraft("2026-12-01", "2026-12-17"), null);
    assert.equal(
      validateDateRangeDraft("2026-12-18", "2026-12-10"),
      INVALID_DATE_RANGE_MESSAGE,
    );

    assert.equal(
      isDateRangeDraftUnchanged({ dateFrom: "", dateTo: "" }, {}),
      true,
    );
    assert.equal(
      isDateRangeDraftUnchanged(
        { dateFrom: "2026-12-01", dateTo: "2026-12-17" },
        { dateFrom: "2026-12-01", dateTo: "2026-12-17" },
      ),
      true,
    );
    assert.equal(
      isDateRangeDraftUnchanged(
        { dateFrom: "2026-12-02", dateTo: "2026-12-17" },
        { dateFrom: "2026-12-01", dateTo: "2026-12-17" },
      ),
      false,
    );
  });

  it("[CR-06.6] officeSiteManagerReportApi.list meneruskan query dateFrom dan dateTo", async () => {
    let capturedUrl = "";
    let capturedParams: unknown;
    api.defaults.adapter = async (config) => {
      capturedUrl = config.url ?? "";
      capturedParams = config.params;
      return {
        config,
        status: 200,
        statusText: "OK",
        headers: {},
        data: {
          success: true,
          message: "OK",
          data: [],
          meta: {
            page: 1,
            pageSize: 20,
            totalItems: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        },
      };
    };

    await officeSiteManagerReportApi.list({
      projectId: "proj-1",
      type: "WEEKLY",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-17",
      page: 1,
      pageSize: 20,
    });

    assert.equal(capturedUrl, "/office/site-manager/reports");
    assert.deepEqual(capturedParams, {
      page: 1,
      pageSize: 20,
      projectId: "proj-1",
      type: "WEEKLY",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-17",
    });
  });

  it("[CR-06.8] formatDateInTimezone & formatTimeInTimezone menampilkan tanggal & jam kirim sesuai zona waktu proyek (h23 tengah malam)", () => {
    const lateUtcIso = "2026-12-16T18:30:00.000Z";
    assert.equal(formatDateInTimezone(lateUtcIso, "Asia/Jakarta"), "17 Des 2026");
    assert.equal(formatTimeInTimezone(lateUtcIso, "Asia/Jakarta"), "01:30 WIB");
    assert.equal(formatDateInTimezone(lateUtcIso, "Asia/Makassar"), "17 Des 2026");
    assert.equal(formatTimeInTimezone(lateUtcIso, "Asia/Makassar"), "02:30 WITA");
    assert.equal(formatTimeInTimezone("2026-12-16T17:15:00.000Z", "Asia/Jakarta"), "00:15 WIB");
    assert.equal(formatDateInTimezone(null, "Asia/Jakarta"), null);
    assert.equal(formatDateInTimezone("invalid-date", "Asia/Jakarta"), null);
  });
});
