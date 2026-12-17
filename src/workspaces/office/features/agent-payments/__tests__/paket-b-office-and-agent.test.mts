import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { agentPaymentApi } from "@/workspaces/office/features/agent-payments/api/agent-payment.api";
import { api } from "@/core/api/http-client";
import { pdfExportApi } from "@/workspaces/office/features/daily-reports/api/pdf-export.api";
import { formatRupiahBigInt, formatRupiahInput } from "@/shared/lib/formatters";
import {
  DEFAULT_OFFICE_REPORT_FILTERS,
  hasActiveOfficeReportFilters,
  parseOfficeReportSearchParams,
  serializeOfficeReportQuery,
} from "@/workspaces/office/features/daily-reports/lib/office-report-query";
import {
  agentCancelPaymentSchema,
  agentContractFormSchema,
  agentInstallmentFormSchema,
  agentOwnerNoteSchema,
  normalizeRupiahDigits,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";

describe("Paket B & CR-06 Frontend — Office Reports, Single PDF & Agent Payments", () => {
  it("[E2E-11] parse & serialize URL Office Reports memakai default pageSize=20 dan mengabaikan ?view=archive", () => {
    const legacy = parseOfficeReportSearchParams(new URLSearchParams("view=archive&archiveState=active&pageSize=999"));
    assert.deepEqual(legacy, DEFAULT_OFFICE_REPORT_FILTERS);
    assert.equal(hasActiveOfficeReportFilters(legacy), false);

    const filtered = parseOfficeReportSearchParams(
      new URLSearchParams("page=2&pageSize=50&search=Struktur&projectId=p-1&areaId=a-1&reportType=WORK&sortOrder=asc"),
    );
    assert.equal(filtered.page, 2);
    assert.equal(filtered.pageSize, 50);
    assert.equal(filtered.search, "Struktur");
    assert.equal(filtered.areaId, "a-1");
    assert.equal(hasActiveOfficeReportFilters(filtered), true);

    const qs = serializeOfficeReportQuery(filtered);
    assert.ok(qs.includes("page=2"));
    assert.ok(qs.includes("pageSize=50"));
    assert.ok(!qs.includes("view="));
    assert.ok(!qs.includes("archiveState="));
  });

  it("[E2E-12] fetchSingleReportPdf memanggil /office/reports/:id/pdf dan sanitasi fallback filename", async () => {
    const previous = api.defaults.adapter;
    let requestedUrl = "";
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { csrfToken: "test-csrf" } } };
      requestedUrl = config.url ?? "";
      return {
        config,
        status: 200,
        statusText: "OK",
        headers: {},
        data: new Blob(["%PDF-1.4"], { type: "application/pdf" }),
      };
    };
    try {
      const pdf = await pdfExportApi.fetchSingleReportPdf("rep-1", "LH/CLIENT26/A/20261201");
      assert.equal(requestedUrl, "/office/reports/rep-1/pdf");
      assert.equal(pdf.fileName, "LH-CLIENT26-A-20261201.pdf");
      assert.equal(pdf.blob.type, "application/pdf");
    } finally {
      api.defaults.adapter = previous;
    }
  });

  it("[E2E-13..15 / CR-06.2] validasi Agent & format ribuan titik langsung di dalam input akurat", () => {
    const validAgent = agentContractFormSchema.parse({
      name: "Agen Material",
      phone: "081200001001",
      contractAmount: "25.000.000",
    });
    assert.equal(validAgent.phone, "081200001001");
    assert.equal(validAgent.contractAmount, "25000000");

    assert.equal(formatRupiahInput(""), "");
    assert.equal(formatRupiahInput("25000000"), "25.000.000");
    assert.equal(formatRupiahInput("5.000.000"), "5.000.000");
    assert.equal(formatRupiahInput("00012500"), "12.500");
    assert.equal(normalizeRupiahDigits("25.000.000"), "25000000");

    assert.equal(agentContractFormSchema.safeParse({ name: "A", phone: "", contractAmount: "0" }).success, false);
    assert.equal(
      agentInstallmentFormSchema.safeParse({ amount: "500000", paidAt: "2026-12-01", proofStoredFileId: "" }).success,
      false,
    );
    assert.equal(agentCancelPaymentSchema.safeParse({ reason: "ab" }).success, false);
    assert.equal(agentCancelPaymentSchema.safeParse({ reason: "Salah input nominal" }).success, true);
    assert.equal(agentOwnerNoteSchema.safeParse({ content: "   " }).success, false);
    assert.equal(formatRupiahBigInt("15000000000000000"), "Rp 15.000.000.000.000.000");
  });

  it("[CR-06.1] agentPaymentApi mengirim Idempotency-Key, includeCancelled, dan endpoint /cancel", async () => {
    const previous = api.defaults.adapter;
    const calls: Array<{ method?: string; url?: string; params?: unknown; idemp?: unknown }> = [];
    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") return { status: 200, statusText: "OK", headers: {}, config,
        data: { success: true, data: { csrfToken: "test-csrf" } } };
      calls.push({
        method: config.method,
        url: config.url,
        params: config.params,
        idemp: config.headers["Idempotency-Key"],
      });
      return {
        config,
        status: 200,
        statusText: "OK",
        headers: {},
        data: { success: true, message: "ok", data: {} },
      };
    };
    try {
      await agentPaymentApi.listPayments("agent-1", { page: 1, pageSize: 20, includeCancelled: true });
      await agentPaymentApi.createPayment(
        "agent-1",
        { amount: "1000000", paidAt: "2026-12-01", proof: { storedFileId: "44444444-4444-4444-8444-444444444444" } },
        "66666666-6666-4666-8666-666666666666",
      );
      await agentPaymentApi.cancelPayment("agent-1", "pay-1", { reason: "Koreksi nominal" });
    } finally {
      api.defaults.adapter = previous;
    }
    assert.equal(calls[0]?.url, "/office/hr/agents/agent-1/payments");
    assert.deepEqual(calls[0]?.params, { page: 1, pageSize: 20, includeCancelled: "true" });
    assert.equal(calls[1]?.url, "/office/hr/agents/agent-1/payments");
    assert.equal(calls[1]?.idemp, "66666666-6666-4666-8666-666666666666");
    assert.equal(calls[2]?.url, "/office/hr/agents/agent-1/payments/pay-1/cancel");
  });
});
