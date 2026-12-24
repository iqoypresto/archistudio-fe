// @vitest-environment jsdom

import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentListItem, AgentPaymentItem, ContractPayeeType } from "@/workspaces/office/features/agent-payments/types/agent-payment.types";
import { AgentPaymentWorkspace } from "../AgentPaymentWorkspace";

const mocks = vi.hoisted(() => ({
  agentListCalls: [] as unknown[][],
  paymentCalls: [] as unknown[][],
  createAgent: vi.fn(),
  updateAgent: vi.fn(),
  createPayment: vi.fn(),
  cancelPayment: vi.fn(),
  agentListResult: {} as Record<string, unknown>,
  paymentResult: {} as Record<string, unknown>,
}));

vi.mock("@/shared/hooks/use-debounced-value", () => ({ useDebouncedValue: (value: string) => value }));
vi.mock("@/shared/components/ui/PageHeader", () => ({
  PageHeader: ({ title, action }: { title: string; action?: ReactNode }) => <header><h1>{title}</h1>{action}</header>,
}));
vi.mock("@/shared/components/ui/PageInfoDialog", () => ({ PageInfoDialog: () => null }));
vi.mock("@/workspaces/office/features/agent-payments/hooks/agent-payment.hooks", () => ({
  useAgentListQuery: (...args: unknown[]) => {
    mocks.agentListCalls.push(args);
    return mocks.agentListResult;
  },
  useAgentPaymentsQuery: (...args: unknown[]) => {
    mocks.paymentCalls.push(args);
    return mocks.paymentResult;
  },
  useCreateAgentMutation: (onSuccess: (createdId: string) => void) => ({
    isPending: false,
    mutate: (payload: unknown) => { mocks.createAgent(payload); onSuccess("agent-2"); },
  }),
  useUpdateAgentMutation: (onSuccess: () => void) => ({
    isPending: false,
    mutate: (input: unknown) => { mocks.updateAgent(input); onSuccess(); },
  }),
  useCreateAgentPaymentMutation: (agentId: string | null, onSuccess: () => void) => ({
    isPending: false,
    mutate: (input: unknown) => { mocks.createPayment(agentId, input); onSuccess(); },
  }),
  useCancelAgentPaymentMutation: (agentId: string | null, onSuccess: () => void) => ({
    isPending: false,
    mutate: (input: unknown) => { mocks.cancelPayment(agentId, input); onSuccess(); },
  }),
  useAgentNotesQuery: () => ({ isLoading: false, isError: false, data: { data: [], meta: { page: 1, pageSize: 10, totalItems: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false } }, refetch: vi.fn() }),
  useAgentNoteMutations: () => ({
    createNote: { isPending: false, mutate: vi.fn() },
    updateNote: { isPending: false, mutate: vi.fn() },
    deleteNote: { isPending: false, mutate: vi.fn() },
  }),
}));
vi.mock("../AgentSummaryCards", () => ({ AgentSummaryCards: () => <div>Summary cards</div> }));
vi.mock("../AgentListPanel", () => ({
  AgentListPanel: ({ agents, search, onSearchChange, onStatusFilterChange, onSelectAgent, onAddAgent }: {
    agents?: AgentListItem[];
    search: string;
    onSearchChange: (value: string) => void;
    onStatusFilterChange: (value: "PAID") => void;
    onSelectAgent: (id: string) => void;
    onAddAgent: () => void;
  }) => (
    <section aria-label="Daftar kontrak">
      <input aria-label="Cari agent" value={search} onChange={(event) => onSearchChange(event.target.value)} />
      <button onClick={() => onStatusFilterChange("PAID")}>Lunas</button>
      {agents?.map((agent) => <button key={agent.id} onClick={() => onSelectAgent(agent.id)}>Pilih {agent.name}</button>)}
      <button onClick={onAddAgent}>Tambah dari daftar</button>
    </section>
  ),
}));
vi.mock("../AgentInstallmentList", () => ({
  AgentInstallmentList: ({ agent, includeCancelled, onToggleIncludeCancelled, onAddPayment, onEditAgent, onCancelPayment, onBackToList }: {
    agent: AgentListItem | null;
    includeCancelled: boolean;
    onToggleIncludeCancelled: (value: boolean) => void;
    onAddPayment: () => void;
    onEditAgent: () => void;
    onCancelPayment: (payment: AgentPaymentItem) => void;
    onBackToList: () => void;
  }) => (
    <div>
      <h2>{agent?.name ?? "Tidak ada agent"}</h2>
      <button onClick={() => onToggleIncludeCancelled(!includeCancelled)}>{includeCancelled ? "Sembunyikan batal" : "Tampilkan batal"}</button>
      <button onClick={onAddPayment}>Tambah cicilan</button>
      <button onClick={onEditAgent}>Edit agent aktif</button>
      <button onClick={() => onCancelPayment({ id: "payment-1" } as AgentPaymentItem)}>Batalkan cicilan</button>
      <button onClick={onBackToList}>Kembali ke daftar</button>
    </div>
  ),
}));
vi.mock("../AgentContractFormModal", () => ({
  AgentContractFormModal: ({ isOpen, payeeType, agentToEdit, onClose, onSubmitCreate, onSubmitUpdate }: {
    isOpen: boolean;
    payeeType: ContractPayeeType;
    agentToEdit: AgentListItem | null;
    onClose: () => void;
    onSubmitCreate: (payload: object) => void;
    onSubmitUpdate: (id: string, payload: object) => void;
  }) => isOpen ? (
    <div role="dialog" aria-label={`${payeeType} ${agentToEdit ? "edit" : "create"}`}>
      <button onClick={() => agentToEdit ? onSubmitUpdate(agentToEdit.id, { name: "Nama baru" }) : onSubmitCreate({ name: "Agent baru" })}>Simpan kontrak</button>
      <button onClick={onClose}>Tutup kontrak</button>
    </div>
  ) : null,
}));
vi.mock("../AgentInstallmentFormModal", () => ({
  AgentInstallmentFormModal: ({ isOpen, onClose, onSubmit }: { isOpen: boolean; onClose: () => void; onSubmit: (payload: object, key: string) => void }) => isOpen ? (
    <div role="dialog" aria-label="Tambah cicilan">
      <button onClick={() => onSubmit({ amount: "100000" }, "idem-1")}>Simpan cicilan</button>
      <button onClick={onClose}>Tutup cicilan</button>
    </div>
  ) : null,
}));
vi.mock("../AgentCancelPaymentDialog", () => ({
  AgentCancelPaymentDialog: ({ payment, onClose, onConfirm }: { payment: AgentPaymentItem | null; onClose: () => void; onConfirm: (id: string, reason: string) => void }) => payment ? (
    <div role="dialog" aria-label="Batalkan cicilan">
      <button onClick={() => onConfirm(payment.id, "Duplikasi")}>Konfirmasi batal</button>
      <button onClick={onClose}>Tutup pembatalan</button>
    </div>
  ) : null,
}));
vi.mock("../AgentOwnerNotesPanel", () => ({ AgentOwnerNotesPanel: ({ agentId }: { agentId: string }) => <p>Notes for {agentId}</p> }));

const agents: AgentListItem[] = [
  {
    id: "agent-1", contractId: "contract-1", name: "Budi", phone: "081234567890", contractAmount: "5000000", totalPaid: "1000000", remaining: "4000000", contractStatus: "PARTIALLY_PAID", activePaymentCount: 1, totalPaymentCount: 1, isContractLocked: false, latestPaidAt: null, createdAt: "2026-12-01", updatedAt: "2026-12-01",
  },
  {
    id: "agent-2", contractId: "contract-2", name: "Sari", phone: null, contractAmount: "7000000", totalPaid: "0", remaining: "7000000", contractStatus: "UNPAID", activePaymentCount: 0, totalPaymentCount: 0, isContractLocked: false, latestPaidAt: null, createdAt: "2026-12-02", updatedAt: "2026-12-02",
  },
];

beforeEach(() => {
  mocks.agentListCalls = [];
  mocks.paymentCalls = [];
  mocks.createAgent.mockReset();
  mocks.updateAgent.mockReset();
  mocks.createPayment.mockReset();
  mocks.cancelPayment.mockReset();
  mocks.agentListResult = {
    isLoading: false,
    isError: false,
    data: {
      data: agents,
      summary: { totalAgents: 2, totalContractAmount: "12000000", totalPaidAmount: "1000000", totalRemainingAmount: "11000000", unpaidCount: 1, partiallyPaidCount: 1, paidCount: 0 },
      meta: { page: 1, pageSize: 20, totalItems: 2, totalPages: 1, hasNextPage: false, hasPreviousPage: false },
    },
    refetch: vi.fn(),
  };
  mocks.paymentResult = {
    isLoading: false,
    isError: false,
    data: { data: [], meta: { page: 1, pageSize: 20, totalItems: 0, totalPages: 1, hasNextPage: false, hasPreviousPage: false } },
    refetch: vi.fn(),
  };
});

describe("AgentPaymentWorkspace", () => {
  it("shows the default agent workspace and applies search and contract status filters", () => {
    render(<AgentPaymentWorkspace />);
    expect(screen.getByRole("heading", { name: "Pembayaran Agent" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Budi" })).toBeInTheDocument();
    expect(screen.getByText("Notes for agent-1")).toBeInTheDocument();
    expect(mocks.paymentCalls.at(-1)?.[0]).toBe("agent-1");

    fireEvent.change(screen.getByRole("textbox", { name: "Cari agent" }), { target: { value: "  sari " } });
    expect(mocks.agentListCalls.at(-1)?.[0]).toMatchObject({ search: "sari", page: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Lunas" }));
    expect(mocks.agentListCalls.at(-1)?.[0]).toMatchObject({ status: "PAID", page: 1 });
  });

  it("switches selected agent, creates a payment, and confirms cancellation", () => {
    render(<AgentPaymentWorkspace payeeType="FREELANCE" />);
    expect(screen.getByRole("heading", { name: "Pembayaran Freelance" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pilih Sari" }));
    expect(screen.getByRole("heading", { name: "Sari" })).toBeInTheDocument();
    expect(screen.getByText("Notes for agent-2")).toBeInTheDocument();
    expect(mocks.paymentCalls.at(-1)?.[0]).toBe("agent-2");
    expect(mocks.paymentCalls.at(-1)?.[3]).toBe("FREELANCE");

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan batal" }));
    expect(mocks.paymentCalls.at(-1)?.[1]).toMatchObject({ includeCancelled: true, page: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Tambah cicilan" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan cicilan" }));
    expect(mocks.createPayment).toHaveBeenCalledWith("agent-2", { payload: { amount: "100000" }, idempotencyKey: "idem-1" });
    expect(screen.queryByRole("dialog", { name: "Tambah cicilan" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Batalkan cicilan" }));
    fireEvent.click(screen.getByRole("button", { name: "Konfirmasi batal" }));
    expect(mocks.cancelPayment).toHaveBeenCalledWith("agent-2", { paymentId: "payment-1", payload: { reason: "Duplikasi" } });
    expect(screen.queryByRole("dialog", { name: "Batalkan cicilan" })).not.toBeInTheDocument();
  });

  it("creates an agent from the list and opens the newly selected contract", () => {
    render(<AgentPaymentWorkspace />);
    fireEvent.click(screen.getByRole("button", { name: "Tambah dari daftar" }));
    expect(screen.getByRole("dialog", { name: "AGENT create" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Simpan kontrak" }));
    expect(mocks.createAgent).toHaveBeenCalledWith({ name: "Agent baru" });
    expect(screen.queryByRole("dialog", { name: "AGENT create" })).not.toBeInTheDocument();
    expect(screen.getByText("Notes for agent-2")).toBeInTheDocument();
  });

  it("updates the selected contract and exposes its close handler", () => {
    render(<AgentPaymentWorkspace />);
    fireEvent.click(screen.getByRole("button", { name: "Edit agent aktif" }));
    expect(screen.getByRole("dialog", { name: "AGENT edit" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Simpan kontrak" }));
    expect(mocks.updateAgent).toHaveBeenCalledWith({ agentId: "agent-1", payload: { name: "Nama baru" } });
    expect(screen.queryByRole("dialog", { name: "AGENT edit" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit agent aktif" }));
    fireEvent.click(screen.getByRole("button", { name: "Tutup kontrak" }));
    expect(screen.queryByRole("dialog", { name: "AGENT edit" })).not.toBeInTheDocument();
  });

  it("closes installment and cancellation dialogs without submitting", () => {
    render(<AgentPaymentWorkspace />);

    fireEvent.click(screen.getByRole("button", { name: "Tambah cicilan" }));
    fireEvent.click(screen.getByRole("button", { name: "Tutup cicilan" }));
    expect(screen.queryByRole("dialog", { name: "Tambah cicilan" })).not.toBeInTheDocument();
    expect(mocks.createPayment).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Batalkan cicilan" }));
    fireEvent.click(screen.getByRole("button", { name: "Tutup pembatalan" }));
    expect(screen.queryByRole("dialog", { name: "Batalkan cicilan" })).not.toBeInTheDocument();
    expect(mocks.cancelPayment).not.toHaveBeenCalled();
  });
});
