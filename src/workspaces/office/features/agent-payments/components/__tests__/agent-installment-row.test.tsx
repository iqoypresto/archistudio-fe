// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentInstallmentRow } from "../AgentInstallmentRow";
import type { AgentPaymentItem } from "../../types/agent-payment.types";
const open = vi.hoisted(() => vi.fn());
vi.mock("@/shared/components/files/project-file.utils", () => ({ openProjectFile: open }));
const payment: AgentPaymentItem = { id: "pay", agentId: "a", contractId: "c", amount: "100", paidAt: "2026-01-01", note: null, status: "ACTIVE", cancelReason: null, cancelledAt: null, cancelledById: null, proofStoredFileId: "f", proofFileName: null, proofMimeType: null, proofSizeBytes: null, proofContentPath: "/f", createdById: "u", createdAt: "2026-01-01", updatedAt: "2026-01-01" };
describe("Agent installment proof and cancellation", () => {
  it("previews legacy proof metadata and forwards cancellation for active payments", () => {
    const preview = vi.fn(), cancel = vi.fn(); render(<AgentInstallmentRow payment={payment} onPreviewFile={preview} onCancelPayment={cancel} />);
    expect(screen.getByText("Tercatat")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti" }));
    expect(open).toHaveBeenCalledWith({ id: "f", fileName: "bukti-transfer.jpg", mimeType: "image/jpeg", sizeBytes: 0, uploadedAt: null, contentPath: "/f" }, preview);
    fireEvent.click(screen.getByRole("button", { name: "Batal Pembayaran" })); expect(cancel).toHaveBeenCalledWith(payment);
  });
  it("does not offer cancellation again and preserves stored proof details", () => {
    const item = { ...payment, status: "CANCELLED" as const, note: "Refund", proofFileName: "proof.png", proofMimeType: "image/png", proofSizeBytes: 100 };
    const view = render(<AgentInstallmentRow payment={item} onPreviewFile={() => {}} onCancelPayment={() => {}} />);
    expect(screen.getByText("Dibatalkan")).toBeVisible(); expect(screen.getByText("Refund")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Batal Pembayaran" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Lihat Bukti" })); expect(open).toHaveBeenCalledWith(expect.objectContaining({ fileName: "proof.png", mimeType: "image/png", sizeBytes: 100 }), expect.any(Function));
    view.rerender(<AgentInstallmentRow payment={{ ...item, cancelReason: "Duplicate" }} onPreviewFile={() => {}} onCancelPayment={() => {}} />);
    expect(screen.getByText("Alasan pembatalan: Duplicate")).toBeVisible();
  });
});
