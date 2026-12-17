import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { api } from "@/core/api/http-client";
import { agentPaymentApi } from "@/workspaces/office/features/agent-payments/api/agent-payment.api";
import {
  formatContractPhone,
  getContractSubjectConfig,
} from "@/workspaces/office/features/agent-payments/lib/contract-subject.config";
import {
  agentContractFormSchema,
  agentInstallmentFormSchema,
  freelanceContractFormSchema,
  getContractFormSchema,
} from "@/workspaces/office/features/agent-payments/schemas/agent-payment.validation";

describe("CR-05 Frontend — HR Freelance Contract Payment (Seragam dengan Agent)", () => {
  it("freelanceContractFormSchema menerima phone kosong/valid, menolak HP invalid, dan mewajibkan nama & nilai kontrak", () => {
    const withoutPhone = freelanceContractFormSchema.parse({
      name: "Sinta Drafter",
      phone: "",
      contractAmount: "15.000.000",
    });
    assert.equal(withoutPhone.name, "Sinta Drafter");
    assert.equal(withoutPhone.phone, "");
    assert.equal(withoutPhone.contractAmount, "15000000");

    const withValidPhone = freelanceContractFormSchema.parse({
      name: "Andi Arsitek",
      phone: " 0812-3456-7890 ",
      contractAmount: "7500000",
    });
    assert.equal(withValidPhone.phone, "0812-3456-7890");
    assert.equal(withValidPhone.contractAmount, "7500000");

    const invalidShortPhone = freelanceContractFormSchema.safeParse({
      name: "Andi Arsitek",
      phone: "0812",
      contractAmount: "5000000",
    });
    assert.equal(invalidShortPhone.success, false);

    const invalidCharsPhone = freelanceContractFormSchema.safeParse({
      name: "Andi Arsitek",
      phone: "0812-abc-999",
      contractAmount: "5000000",
    });
    assert.equal(invalidCharsPhone.success, false);

    assert.equal(
      freelanceContractFormSchema.safeParse({ name: "   ", phone: "", contractAmount: "5000000" }).success,
      false,
    );
    assert.equal(
      freelanceContractFormSchema.safeParse({ name: "Andi", phone: "", contractAmount: "0" }).success,
      false,
    );
    assert.equal(
      agentContractFormSchema.safeParse({ name: "Budi", phone: "", contractAmount: "5000000" }).success,
      false,
    );
    assert.equal(getContractFormSchema("FREELANCE"), freelanceContractFormSchema);
    assert.equal(getContractFormSchema("AGENT"), agentContractFormSchema);
    assert.equal(
      agentInstallmentFormSchema.safeParse({
        amount: "2000000",
        paidAt: "2026-12-16",
        proofStoredFileId: "",
      }).success,
      false,
    );
  });

  it("formatContractPhone menampilkan '-' untuk null/undefined/kosong dan trim untuk nomor HP terisi", () => {
    assert.equal(formatContractPhone(null), "-");
    assert.equal(formatContractPhone(undefined), "-");
    assert.equal(formatContractPhone(""), "-");
    assert.equal(formatContractPhone("   "), "-");
    assert.equal(formatContractPhone(" 0812345678 "), "0812345678");
    assert.equal(getContractSubjectConfig("FREELANCE").apiBasePath, "/hr/freelancers");
    assert.equal(getContractSubjectConfig("FREELANCE").phoneRequired, false);
    assert.equal(/void/i.test(getContractSubjectConfig("AGENT").infoDescription), false);
    assert.equal(/void/i.test(getContractSubjectConfig("FREELANCE").infoDescription), false);
  });

  it("agentPaymentApi dengan payeeType FREELANCE memanggil endpoint /api/v1/office/hr/freelancers* lengkap", async () => {
    const previous = api.defaults.adapter;
    const calls: Array<{
      method?: string;
      fullUrl: string;
      body?: Record<string, unknown>;
      idemp?: unknown;
    }> = [];

    api.defaults.adapter = async (config) => {
      if (config.url === "/auth/csrf") {
        return {
          status: 200,
          statusText: "OK",
          headers: {},
          config,
          data: { success: true, data: { csrfToken: "test-csrf" } },
        };
      }
      const parsedBody =
        typeof config.data === "string" ? (JSON.parse(config.data) as Record<string, unknown>) : undefined;
      calls.push({
        method: config.method,
        fullUrl: `${config.baseURL ?? ""}${config.url ?? ""}`,
        body: parsedBody,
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
      await agentPaymentApi.listAgents({ page: 1, pageSize: 20 }, undefined, "FREELANCE");
      await agentPaymentApi.createAgent(
        { name: "Sinta Drafter", phone: "   ", contractAmount: "10000000" },
        "FREELANCE",
      );
      await agentPaymentApi.createPayment(
        "free-1",
        {
          amount: "2500000",
          paidAt: "2026-12-16",
          proof: { storedFileId: "44444444-4444-4444-8444-444444444444" },
        },
        "77777777-7777-4777-8777-777777777777",
        "FREELANCE",
      );
      await agentPaymentApi.cancelPayment(
        "free-1",
        "pay-9",
        { reason: "Salah rekening tujuan" },
        "FREELANCE",
      );
      await agentPaymentApi.listNotes("free-1", { page: 1, pageSize: 10 }, undefined, "FREELANCE");
      await agentPaymentApi.createNote("free-1", "Catatan pribadi owner", "FREELANCE");
      await agentPaymentApi.updateNote("free-1", "note-1", "Catatan diperbarui", "FREELANCE");
      await agentPaymentApi.deleteNote("free-1", "note-1", "FREELANCE");
    } finally {
      api.defaults.adapter = previous;
    }

    assert.equal(calls[0]?.fullUrl, "/api/v1/office/hr/freelancers");
    assert.equal(calls[1]?.fullUrl, "/api/v1/office/hr/freelancers");
    assert.equal(calls[1]?.body?.phone, null);
    assert.equal(calls[2]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/payments");
    assert.equal(calls[2]?.idemp, "77777777-7777-4777-8777-777777777777");
    assert.equal(calls[3]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/payments/pay-9/cancel");
    assert.equal(calls[4]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/notes");
    assert.equal(calls[5]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/notes");
    assert.equal(calls[6]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/notes/note-1");
    assert.equal(calls[7]?.fullUrl, "/api/v1/office/hr/freelancers/free-1/notes/note-1");
  });
});
