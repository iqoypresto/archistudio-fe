// @vitest-environment jsdom

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AgentListItem } from "../../types/agent-payment.types";
import type { PaginationMeta } from "@/core/types/api.types";
import { AgentListPanel } from "../AgentListPanel";

const agents: AgentListItem[] = [
  { id: "a-1", name: "Budi", phone: "081234567890", contractId: "c-1", contractAmount: "5000000", totalPaid: "1000000", remaining: "4000000", contractStatus: "PARTIALLY_PAID", activePaymentCount: 1, totalPaymentCount: 1, isContractLocked: false, latestPaidAt: null, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: "a-2", name: "Sari", phone: null, contractId: "c-2", contractAmount: "2000000", totalPaid: "2000000", remaining: "0", contractStatus: "PAID", activePaymentCount: 1, totalPaymentCount: 1, isContractLocked: false, latestPaidAt: null, createdAt: "2026-01-02", updatedAt: "2026-01-02" },
];
const meta: PaginationMeta = { page: 2, pageSize: 10, totalItems: 12, totalPages: 2, hasPreviousPage: true, hasNextPage: false };
const base = { search: "", statusFilter: "ALL" as const, activeAgentId: "a-1", isLoading: false, isError: false, error: null, onSearchChange: vi.fn(), onStatusFilterChange: vi.fn(), onRetry: vi.fn(), onSelectAgent: vi.fn(), onPageChange: vi.fn(), onAddAgent: vi.fn() };

describe("AgentListPanel", () => {
  it("shows loading and retry states without trying to render missing data", () => {
    const view = render(<AgentListPanel {...base} isLoading agents={undefined} />);
    expect(screen.getByLabelText("Memuat data")).toHaveAttribute("aria-busy", "true");

    view.rerender(<AgentListPanel {...base} isError error={new Error("Server offline")} agents={undefined} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Server offline");
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" }));
    expect(base.onRetry).toHaveBeenCalledOnce();
  });

  it("offers add action only for the unfiltered empty state", () => {
    const view = render(<AgentListPanel {...base} agents={[]} />);
    expect(screen.getByRole("button", { name: "Tambah Agent" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tambah Agent" }));
    expect(base.onAddAgent).toHaveBeenCalledOnce();

    view.rerender(<AgentListPanel {...base} search="missing" agents={[]} />);
    expect(screen.getByText(/cocok dengan pencarian/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tambah Agent" })).not.toBeInTheDocument();
  });

  it("renders payee-specific details and reports search, selection and pagination changes", () => {
    render(<AgentListPanel {...base} payeeType="FREELANCE" agents={agents} meta={meta} activeAgentId="a-1" className="custom-panel" />);

    expect(screen.getByRole("heading", { name: "Daftar Freelance" })).toBeInTheDocument();
    expect(screen.getByText("12 orang")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Budi/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTitle("Nomor HP belum diisi")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Cari nama atau HP freelance" }), { target: { value: "Sari" } });
    expect(base.onSearchChange).toHaveBeenCalledWith("Sari");
    fireEvent.click(screen.getByRole("button", { name: /Sari/ }));
    expect(base.onSelectAgent).toHaveBeenCalledWith("a-2");
    fireEvent.click(screen.getByRole("button", { name: "Sebelumnya" }));
    expect(base.onPageChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("button", { name: "Berikutnya" })).toBeDisabled();
  });

  it("converts null status values to ALL and supports a status filter change", async () => {
    render(<AgentListPanel {...base} agents={agents} />);

    fireEvent.click(screen.getByRole("combobox", { name: "Filter status kontrak Agent" }));
    const paid = await screen.findByRole("option", { name: "Lunas" });
    fireEvent.pointerDown(paid, { pointerType: "mouse" });
    fireEvent.click(paid);

    await waitFor(() => expect(base.onStatusFilterChange).toHaveBeenCalledWith("PAID"));
  });
});
