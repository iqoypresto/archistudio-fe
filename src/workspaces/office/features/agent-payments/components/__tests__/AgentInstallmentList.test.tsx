// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  AgentListItem,
  AgentPaymentItem,
} from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentInstallmentList } from "../AgentInstallmentList";

vi.mock("@/shared/components/files/ProjectFilePreviewDialog", () => ({
  ProjectFilePreviewDialog: ({
    file,
    onClose,
  }: {
    file: { fileName: string } | null;
    onClose: () => void;
  }) => file ? (
    <div role="dialog" aria-label="Pratinjau bukti">
      <span>{file.fileName}</span>
      <button type="button" onClick={onClose}>Tutup pratinjau</button>
    </div>
  ) : null,
}));

const agent: AgentListItem = {
  id: "agent-1",
  contractId: "contract-1",
  name: "Budi",
  phone: "081234567890",
  contractAmount: "5000000",
  totalPaid: "1000000",
  remaining: "4000000",
  contractStatus: "PARTIALLY_PAID",
  activePaymentCount: 1,
  totalPaymentCount: 2,
  isContractLocked: false,
  latestPaidAt: "2026-12-01T00:00:00.000Z",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const activePayment: AgentPaymentItem = {
  id: "payment-active",
  agentId: agent.id,
  contractId: agent.contractId,
  amount: "1000000",
  paidAt: "2026-12-01T00:00:00.000Z",
  note: "Uang muka",
  status: "ACTIVE",
  cancelReason: null,
  cancelledAt: null,
  cancelledById: null,
  proofStoredFileId: "file-1",
  proofFileName: "bukti-transfer.png",
  proofMimeType: "image/png",
  proofSizeBytes: 2048,
  proofContentPath: "/files/proof-1",
  createdById: "owner-1",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const cancelledPayment: AgentPaymentItem = {
  ...activePayment,
  id: "payment-cancelled",
  amount: "250000",
  note: null,
  status: "CANCELLED",
  cancelReason: "Pembayaran ganda",
  proofFileName: null,
  proofMimeType: null,
  proofSizeBytes: null,
};

function renderList(overrides: Partial<Parameters<typeof AgentInstallmentList>[0]> = {}) {
  const props: Parameters<typeof AgentInstallmentList>[0] = {
    agent,
    payments: [],
    meta: {
      page: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    },
    includeCancelled: false,
    onToggleIncludeCancelled: vi.fn(),
    isLoading: false,
    isError: false,
    error: null,
    onRetry: vi.fn(),
    onPageChange: vi.fn(),
    onBackToList: vi.fn(),
    onEditAgent: vi.fn(),
    onAddPayment: vi.fn(),
    onCancelPayment: vi.fn(),
    ...overrides,
  };

  return { ...render(<AgentInstallmentList {...props} />), props };
}

describe("AgentInstallmentList", () => {
  beforeEach(() => vi.clearAllMocks());

  it("prompts to select an agent and uses the payee label", () => {
    renderList({ agent: null, payeeType: "FREELANCE" });

    expect(screen.getByText(/Pilih salah satu Freelance/)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Budi" })).not.toBeInTheDocument();
  });

  it("shows a paid contract without a phone and prevents adding another payment", () => {
    const onAddPayment = vi.fn();
    const onEditAgent = vi.fn();
    const onBackToList = vi.fn();
    renderList({
      agent: { ...agent, contractStatus: "PAID", phone: null, remaining: "0" },
      onAddPayment,
      onEditAgent,
      onBackToList,
    });

    expect(screen.getByRole("heading", { name: "Budi" })).toBeInTheDocument();
    expect(screen.getByText("Lunas")).toBeInTheDocument();
    expect(screen.getByText("-")).toBeInTheDocument();
    expect(screen.getByText("-", { selector: "span" }).closest("p")).toHaveAttribute("title", "Nomor HP belum diisi");
    expect(screen.getByRole("button", { name: "Kontrak Lunas" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Edit Agent" }));
    fireEvent.click(screen.getByRole("button", { name: /Kembali ke Daftar Agent/ }));
    expect(onEditAgent).toHaveBeenCalledOnce();
    expect(onBackToList).toHaveBeenCalledOnce();
    expect(onAddPayment).not.toHaveBeenCalled();
  });

  it("shows an unpaid agent phone and forwards the filter and add-payment actions", () => {
    const onToggleIncludeCancelled = vi.fn();
    const onAddPayment = vi.fn();
    renderList({
      agent: { ...agent, contractStatus: "UNPAID", phone: " 081234567890 " },
      onToggleIncludeCancelled,
      onAddPayment,
    });

    expect(screen.getByText("Belum Dibayar")).toBeInTheDocument();
    expect(screen.getByText("081234567890")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Transaksi Aktif" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Semua (+ Dibatalkan)" }));
    fireEvent.click(screen.getByRole("button", { name: "Catat Pembayaran" }));

    expect(onToggleIncludeCancelled).toHaveBeenCalledWith(true);
    expect(onAddPayment).toHaveBeenCalledOnce();
  });

  it("renders loading, error with retry, and empty history states", () => {
    const onRetry = vi.fn();
    const view = renderList({ isLoading: true, onRetry });
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    view.rerender(
      <AgentInstallmentList
        {...view.props}
        isLoading={false}
        isError
        error={new Error("API pembayaran gagal")}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("API pembayaran gagal");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(onRetry).toHaveBeenCalledOnce();

    view.rerender(
      <AgentInstallmentList {...view.props} isLoading={false} isError={false} payments={[]} />,
    );
    expect(screen.getByRole("heading", { name: "Belum ada riwayat pembayaran" })).toBeInTheDocument();
    expect(screen.getByText("Catat cicilan atau pelunasan pertama beserta bukti transfernya.")).toBeInTheDocument();
  });

  it("renders active and cancelled rows, opens proof, and paginates", () => {
    const onCancelPayment = vi.fn();
    const onPageChange = vi.fn();
    renderList({
      payments: [activePayment, cancelledPayment],
      meta: {
        page: 2,
        pageSize: 1,
        totalItems: 2,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      },
      onCancelPayment,
      onPageChange,
    });

    expect(screen.getByText("Uang muka")).toBeInTheDocument();
    expect(screen.getByText("Dibatalkan")).toBeInTheDocument();
    expect(screen.getByText("Alasan pembatalan: Pembayaran ganda")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Lihat Bukti" })).toHaveLength(2);

    fireEvent.click(screen.getAllByRole("button", { name: "Batal Pembayaran" })[0]);
    expect(onCancelPayment).toHaveBeenCalledWith(activePayment);
    fireEvent.click(screen.getAllByRole("button", { name: "Lihat Bukti" })[0]);
    expect(screen.getByRole("dialog", { name: "Pratinjau bukti" })).toHaveTextContent("bukti-transfer.png");
    fireEvent.click(screen.getByRole("button", { name: "Tutup pratinjau" }));
    expect(screen.queryByRole("dialog", { name: "Pratinjau bukti" })).not.toBeInTheDocument();

    expect(screen.getByText("Hal 2 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" }));
    fireEvent.click(screen.getByRole("button", { name: "Berikutnya" }));
    expect(onPageChange.mock.calls).toEqual([[1], [3]]);
  });
});
