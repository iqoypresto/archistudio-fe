// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentListItem } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentInstallmentFormModal } from "../AgentInstallmentFormModal";

const mocks = vi.hoisted(() => ({
  upload: vi.fn(),
}));

vi.mock("@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks", () => ({
  useUploadAgentProofMutation: (agentId: string) => ({
    isPending: false,
    mutateAsync: (input: unknown) => mocks.upload(agentId, input),
  }),
}));
vi.mock("@/workspaces/office/features/freelance-payments/components/PaymentProofField", () => ({
  PaymentProofField: ({ proof, errorMessage, onSelectFile, onRemoveProof }: {
    proof: { fileName: string } | null;
    errorMessage: string | null;
    onSelectFile: (file: File) => void;
    onRemoveProof: () => void;
  }) => (
    <div>
      <p>{proof?.fileName ?? "Bukti belum dipilih"}</p>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <button type="button" onClick={() => onSelectFile(new File(["invalid"], "proof.pdf", { type: "application/pdf" }))}>Pilih PDF tidak valid</button>
      <button type="button" onClick={() => onSelectFile(new File(["valid"], "bukti.png", { type: "image/png" }))}>Unggah bukti valid</button>
      <button type="button" onClick={onRemoveProof}>Hapus bukti</button>
    </div>
  ),
}));
vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({ ProjectFilePreviewDialog: () => null }));

const agent: AgentListItem = {
  id: "agent-1",
  contractId: "contract-1",
  name: "Budi Santoso",
  phone: "081234567890",
  contractAmount: "10000000",
  totalPaid: "3000000",
  remaining: "7000000",
  contractStatus: "PARTIALLY_PAID",
  activePaymentCount: 1,
  totalPaymentCount: 1,
  isContractLocked: false,
  latestPaidAt: "2026-12-01",
  createdAt: "2026-11-01",
  updatedAt: "2026-12-01",
};

function renderModal(overrides: Partial<Parameters<typeof AgentInstallmentFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmit = vi.fn();
  const props = { isOpen: true, onClose, agent, onSubmit, isSubmitting: false, ...overrides };
  return { ...render(<AgentInstallmentFormModal {...props} />), onClose, onSubmit };
}

beforeEach(() => {
  mocks.upload.mockReset();
  mocks.upload.mockResolvedValue({
    storedFileId: "d9428888-122b-4f8f-a8a4-121213fba123",
    fileName: "bukti.png",
    contentType: "image/png",
    fileSizeBytes: 5,
  });
});

describe("AgentInstallmentFormModal", () => {
  it("renders only while open and closes from the cancel action", () => {
    const onClose = vi.fn();
    const view = renderModal({ isOpen: false, onClose });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(<AgentInstallmentFormModal isOpen onClose={onClose} agent={agent} onSubmit={vi.fn()} isSubmitting={false} />);
    expect(screen.getByRole("dialog")).toHaveTextContent("Budi Santoso");
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("rejects unsupported proof files, uploads a valid proof, and allows removing it", async () => {
    renderModal();
    const submit = screen.getByRole("button", { name: "Simpan Pembayaran" });
    expect(submit).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Pilih PDF tidak valid" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Bukti pembayaran hanya mendukung file JPG atau PNG");
    expect(mocks.upload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Unggah bukti valid" }));
    await waitFor(() => expect(screen.getByText("bukti.png")).toBeInTheDocument());
    expect(mocks.upload).toHaveBeenCalledWith("agent-1", expect.objectContaining({ mimeType: "image/png" }));
    expect(submit).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Hapus bukti" }));
    expect(screen.getByText("Bukti belum dipilih")).toBeInTheDocument();
    expect(submit).toBeDisabled();
  });

  it("validates amount against the remaining balance and submits the full installment payload", async () => {
    const { onSubmit } = renderModal({ payeeType: "FREELANCE" });
    fireEvent.click(screen.getByRole("button", { name: "Unggah bukti valid" }));
    await waitFor(() => expect(screen.getByText("bukti.png")).toBeInTheDocument());

    const amount = screen.getByLabelText("Nominal Dibayarkan (Rp) *");
    fireEvent.change(amount, { target: { value: "8.000.000" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Pembayaran" }));
    expect(await screen.findByText(/Nominal tidak boleh melebihi sisa kontrak/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Lunasi sisa" }));
    fireEvent.change(screen.getByLabelText("Keterangan (Opsional)"), { target: { value: "Transfer tahap akhir" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Pembayaran" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith(
      {
        amount: "7000000",
        paidAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        note: "Transfer tahap akhir",
        proof: { storedFileId: "d9428888-122b-4f8f-a8a4-121213fba123" },
      },
      expect.any(String),
    );
  });

  it("disables modal actions while the parent is submitting", () => {
    const onClose = vi.fn();
    renderModal({ isSubmitting: true, onClose });
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
  });
});
