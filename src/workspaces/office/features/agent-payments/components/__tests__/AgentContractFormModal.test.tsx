// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  AgentListItem,
  CreateAgentPayload,
  UpdateAgentPayload,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentContractFormModal } from "../AgentContractFormModal";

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

function renderModal(overrides: Partial<Parameters<typeof AgentContractFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onSubmitCreate = vi.fn<(payload: CreateAgentPayload) => void>();
  const onSubmitUpdate = vi.fn<(id: string, payload: UpdateAgentPayload) => void>();
  const props = {
    isOpen: true,
    onClose,
    onSubmitCreate,
    onSubmitUpdate,
    isSubmitting: false,
    ...overrides,
  };
  return { ...render(<AgentContractFormModal {...props} />), onClose, onSubmitCreate, onSubmitUpdate };
}

beforeEach(() => vi.clearAllMocks());

describe("AgentContractFormModal", () => {
  it("uses agent defaults and closes from the cancel button", () => {
    const onClose = vi.fn();
    const view = renderModal({ isOpen: false, onClose });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    view.rerender(
      <AgentContractFormModal
        isOpen
        onClose={onClose}
        onSubmitCreate={vi.fn()}
        onSubmitUpdate={vi.fn()}
        isSubmitting={false}
      />,
    );
    expect(screen.getByRole("dialog")).toHaveTextContent("Tambah Agent Baru");
    expect(screen.getByLabelText("Nama Agent *")).toHaveAttribute("placeholder", "Contoh: PT Material Jaya / Budi Agen");
    expect(screen.getByLabelText("Nomor HP *")).toBeInTheDocument();
    expect(screen.getByText(/Nama, nomor HP, dan nilai kontrak wajib diisi/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("shows validation errors for required agent fields and submits a normalized create payload", async () => {
    const { onSubmitCreate } = renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Simpan Agent" }));
    expect(await screen.findByText("Nama Agent wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Nomor HP wajib diisi minimal 6 karakter.")).toBeInTheDocument();
    expect(screen.getByText("Nilai kontrak harus berupa angka bulat lebih dari 0.")).toBeInTheDocument();
    expect(onSubmitCreate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Nama Agent *"), { target: { value: "  Sari Putri  " } });
    fireEvent.change(screen.getByLabelText("Nomor HP *"), { target: { value: " 0812345678 " } });
    fireEvent.change(screen.getByLabelText("Nilai Kontrak (Rp) *"), { target: { value: "1.250.000" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Agent" }));

    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledOnce());
    expect(onSubmitCreate).toHaveBeenCalledWith({
      name: "Sari Putri",
      phone: "0812345678",
      contractAmount: "1250000",
    });
  });

  it("uses freelance labels, permits an empty phone, and submits null for it", async () => {
    const { onSubmitCreate } = renderModal({ payeeType: "FREELANCE" });
    expect(screen.getByRole("dialog")).toHaveTextContent("Tambah Freelance Baru");
    expect(screen.getByLabelText("Nama Freelance *")).toBeInTheDocument();
    expect(screen.getByLabelText("Nomor HP (Opsional)")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nama Freelance *"), { target: { value: "Andi Arsitek" } });
    fireEvent.change(screen.getByLabelText("Nilai Kontrak (Rp) *"), { target: { value: "8500000" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Freelance" }));

    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledWith({
      name: "Andi Arsitek",
      phone: null,
      contractAmount: "8500000",
    }));
  });

  it("edits a locked contract without enabling or submitting a contract amount change", async () => {
    const onSubmitCreate = vi.fn();
    const onSubmitUpdate = vi.fn();
    renderModal({ agentToEdit: { ...agent, isContractLocked: true }, onSubmitCreate, onSubmitUpdate });

    expect(screen.getByRole("dialog")).toHaveTextContent("Edit Profil & Kontrak Agent");
    expect(screen.getByLabelText("Nama Agent *")).toHaveValue("Budi Santoso");
    expect(screen.getByLabelText("Nomor HP *")).toHaveValue("081234567890");
    expect(screen.getByLabelText("Nilai Kontrak (Rp) *")).toBeDisabled();
    expect(screen.getByText("Nilai kontrak dikunci permanen setelah pembayaran pertama tercatat.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Nama Agent *"), { target: { value: "Budi Santoso Baru" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    await waitFor(() => expect(onSubmitUpdate).toHaveBeenCalledWith("agent-1", {
      name: "Budi Santoso Baru",
      phone: "081234567890",
    }));
    expect(onSubmitCreate).not.toHaveBeenCalled();
  });

  it("disables submit and cancel actions while a submission is in progress", () => {
    const onClose = vi.fn();
    renderModal({ isSubmitting: true, onClose });

    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
