// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AgentPaymentItem } from "../../types/agent-payment.types";
import { AgentCancelPaymentDialog } from "../AgentCancelPaymentDialog";

const payment: AgentPaymentItem = {
  id: "payment-1", agentId: "agent-1", contractId: "contract-1", amount: "500000", paidAt: "2026-12-01T00:00:00.000Z",
  note: null, status: "ACTIVE", cancelReason: null, cancelledAt: null, cancelledById: null, proofStoredFileId: "file-1",
  proofFileName: null, proofMimeType: null, proofSizeBytes: null, proofContentPath: "/files/file-1", createdById: "owner-1",
  createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("AgentCancelPaymentDialog", () => {
  it("stays closed without a selected payment", () => {
    render(<AgentCancelPaymentDialog payment={null} onClose={vi.fn()} onConfirm={vi.fn()} isSubmitting={false} />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("uses the agent subject label when no payee type is provided", () => {
    render(<AgentCancelPaymentDialog payment={payment} onClose={vi.fn()} onConfirm={vi.fn()} isSubmitting={false} />);
    expect(screen.getByRole("dialog", { name: "Batal Pembayaran Agent" })).toBeInTheDocument();
  });

  it("shows payment context, validates the cancellation reason and submits a trimmed reason", async () => {
    const onConfirm = vi.fn();
    render(<AgentCancelPaymentDialog payeeType="FREELANCE" payment={payment} onClose={vi.fn()} onConfirm={onConfirm} isSubmitting={false} />);

    expect(screen.getByRole("dialog", { name: "Batal Pembayaran Freelance" })).toBeInTheDocument();
    expect(screen.getByText(/Rp 500\.000/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi Batal Pembayaran" }));
    expect(await screen.findByText("Alasan pembatalan minimal 3 karakter.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Alasan Pembatalan *"), { target: { value: "x".repeat(501) } });
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi Batal Pembayaran" }));
    expect(await screen.findByText("Alasan pembatalan maksimal 500 karakter.")).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Alasan Pembatalan *"), { target: { value: "  Salah transfer  " } });
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi Batal Pembayaran" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("payment-1", "Salah transfer"));
  });

  it("blocks closing and editing while cancellation is submitting", () => {
    const onClose = vi.fn();
    render(<AgentCancelPaymentDialog payment={payment} onClose={onClose} onConfirm={vi.fn()} isSubmitting />);

    expect(screen.getByRole("button", { name: "Kembali" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Memproses..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Kembali" }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
