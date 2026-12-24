import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  api: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
  uploadFile: vi.fn(),
}));
vi.mock("@/core/api/http-client", () => ({ api: mocks.api }));
vi.mock("@/core/api/upload.api", () => ({ uploadApi: { uploadFile: mocks.uploadFile } }));

import { agentPaymentApi } from "../agent-payment.api";

const apiResult = { id: "item-1" };
beforeEach(() => {
  mocks.api.get.mockReset().mockResolvedValue({ data: { success: true, data: apiResult, meta: { page: 1 } } });
  mocks.api.post.mockReset().mockResolvedValue({ data: { success: true, data: apiResult } });
  mocks.api.patch.mockReset().mockResolvedValue({ data: { success: true, data: apiResult } });
  mocks.api.delete.mockReset().mockResolvedValue({ data: { success: true } });
  mocks.uploadFile.mockReset().mockResolvedValue({ storedFileId: "stored-1" });
});

describe("agentPaymentApi", () => {
  it("routes agent list/detail requests with pagination, signal, and payee scope", async () => {
    const signal = new AbortController().signal;
    const list = await agentPaymentApi.listAgents({ page: 2, search: "Budi" }, signal);
    const detail = await agentPaymentApi.getAgentById("agent-1", "FREELANCE");

    expect(list).toEqual({ success: true, data: apiResult, meta: { page: 1 } });
    expect(detail).toEqual(apiResult);
    expect(mocks.api.get).toHaveBeenNthCalledWith(1, "/office/hr/agents", { params: { page: 2, search: "Budi" }, signal });
    expect(mocks.api.get).toHaveBeenNthCalledWith(2, "/office/hr/freelancers/agent-1");
  });

  it("preserves agent phone values and normalizes optional freelance phones", async () => {
    await agentPaymentApi.createAgent({ name: "Agent", phone: "0812", contractAmount: "1000" });
    await agentPaymentApi.createAgent({ name: "Freelance", phone: " 0813 ", contractAmount: "2000" }, "FREELANCE");
    await agentPaymentApi.createAgent({ name: "Freelance", phone: "   ", contractAmount: "2000" }, "FREELANCE");
    await agentPaymentApi.createAgent({ name: "Freelance", contractAmount: "2000" }, "FREELANCE");
    await agentPaymentApi.updateAgent("a-1", { name: "Agent baru" });
    await agentPaymentApi.updateAgent("f-1", { phone: " 0814 " }, "FREELANCE");
    await agentPaymentApi.updateAgent("f-1", { phone: "" }, "FREELANCE");
    await agentPaymentApi.updateAgent("f-2", { name: "Freelance baru" }, "FREELANCE");

    expect(mocks.api.post).toHaveBeenNthCalledWith(1, "/office/hr/agents", { name: "Agent", phone: "0812", contractAmount: "1000" });
    expect(mocks.api.post).toHaveBeenNthCalledWith(2, "/office/hr/freelancers", { name: "Freelance", phone: "0813", contractAmount: "2000" });
    expect(mocks.api.post).toHaveBeenNthCalledWith(3, "/office/hr/freelancers", { name: "Freelance", phone: null, contractAmount: "2000" });
    expect(mocks.api.post).toHaveBeenNthCalledWith(4, "/office/hr/freelancers", { name: "Freelance", phone: null, contractAmount: "2000" });
    expect(mocks.api.patch).toHaveBeenNthCalledWith(1, "/office/hr/agents/a-1", { name: "Agent baru" });
    expect(mocks.api.patch).toHaveBeenNthCalledWith(2, "/office/hr/freelancers/f-1", { phone: "0814" });
    expect(mocks.api.patch).toHaveBeenNthCalledWith(3, "/office/hr/freelancers/f-1", { phone: null });
    expect(mocks.api.patch).toHaveBeenNthCalledWith(4, "/office/hr/freelancers/f-2", { name: "Freelance baru" });
  });

  it("serializes the cancelled filter and sends payment idempotency and cancellation payloads", async () => {
    const signal = new AbortController().signal;
    const payload = { amount: "1000000", paidAt: "2026-12-01", proof: { storedFileId: "proof-1" } };
    await agentPaymentApi.listPayments("a-1", { page: 1, includeCancelled: false }, signal);
    await agentPaymentApi.createPayment("a-1", payload, "request-1", "FREELANCE");
    await agentPaymentApi.cancelPayment("a-1", "p-1", { reason: "Duplikat" });

    expect(mocks.api.get).toHaveBeenCalledWith("/office/hr/agents/a-1/payments", { params: { page: 1, includeCancelled: "false" }, signal });
    expect(mocks.api.post).toHaveBeenNthCalledWith(1, "/office/hr/freelancers/a-1/payments", payload, { headers: { "Idempotency-Key": "request-1" } });
    expect(mocks.api.post).toHaveBeenNthCalledWith(2, "/office/hr/agents/a-1/payments/p-1/cancel", { reason: "Duplikat" });
  });

  it("forwards note CRUD parameters and maps uploaded proof to the scoped upload protocol", async () => {
    const signal = new AbortController().signal;
    const file = new File(["proof"], "proof.png", { type: "image/png" });
    await agentPaymentApi.listNotes("a-1", { page: 3 }, signal, "FREELANCE");
    await agentPaymentApi.createNote("a-1", "Catatan", "FREELANCE");
    await agentPaymentApi.updateNote("a-1", "n-1", "Baru");
    await agentPaymentApi.deleteNote("a-1", "n-1");
    await agentPaymentApi.uploadProof("a-1", file, "image/png");

    expect(mocks.api.get).toHaveBeenCalledWith("/office/hr/freelancers/a-1/notes", { params: { page: 3 }, signal });
    expect(mocks.api.post).toHaveBeenCalledWith("/office/hr/freelancers/a-1/notes", { content: "Catatan" });
    expect(mocks.api.patch).toHaveBeenCalledWith("/office/hr/agents/a-1/notes/n-1", { content: "Baru" });
    expect(mocks.api.delete).toHaveBeenCalledWith("/office/hr/agents/a-1/notes/n-1");
    expect(mocks.uploadFile).toHaveBeenCalledWith({ purpose: "payment-proof", payeeId: "a-1" }, file, "image/png", undefined, "proof.png");
  });
});
