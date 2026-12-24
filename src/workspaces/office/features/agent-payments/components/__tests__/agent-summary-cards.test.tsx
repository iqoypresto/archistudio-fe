// @vitest-environment jsdom

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { AgentGlobalSummary } from "../../types/agent-payment.types";
import { AgentSummaryCards } from "../AgentSummaryCards";

const summary: AgentGlobalSummary = {
  totalAgents: 4,
  totalContractAmount: "15000000",
  totalPaidAmount: "9000000",
  totalRemainingAmount: "6000000",
  unpaidCount: 1,
  partiallyPaidCount: 2,
  paidCount: 1,
};

describe("AgentSummaryCards", () => {
  it("shows loading placeholders with payee-specific copy when summary is absent", () => {
    render(<AgentSummaryCards payeeType="FREELANCE" isLoading />);

    expect(screen.getByLabelText("Memuat ringkasan pembayaran Freelance")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Total Kontrak Freelance")).toBeInTheDocument();
    expect(screen.getByText("Sisa Belum Dibayar")).toBeInTheDocument();
    expect(screen.queryByText(/kontrak lunas/)).not.toBeInTheDocument();
  });

  it("shows a retryable error summary when there is no cached data", () => {
    render(<AgentSummaryCards isError />);

    expect(screen.getAllByText("—")).toHaveLength(3);
    expect(screen.getAllByText("Gagal memuat ringkasan")).toHaveLength(3);
    expect(screen.getByText("Total Kontrak Agent")).toBeInTheDocument();
  });

  it("keeps cached summary visible while refreshing after an error", () => {
    render(<AgentSummaryCards summary={summary} isLoading isError />);

    expect(screen.getByText("Rp 15.000.000")).toBeInTheDocument();
    expect(screen.getByText("Rp 9.000.000")).toBeInTheDocument();
    expect(screen.getByText("Rp 6.000.000")).toHaveClass("text-status-warning-fg");
    expect(screen.getByText("4 Agent · 2 cicilan · 1 belum bayar")).toBeInTheDocument();
    expect(screen.getByText("1 kontrak lunas")).toBeInTheDocument();
  });

  it("uses neutral styling when nothing remains and defaults missing summary counts to zero", () => {
    const { rerender } = render(<AgentSummaryCards summary={{ ...summary, totalRemainingAmount: "0" }} />);
    expect(screen.getByText("Rp 0")).toHaveClass("text-text-primary");

    rerender(<AgentSummaryCards />);
    expect(screen.getAllByText("Rp 0")).toHaveLength(3);
    expect(screen.getByText("0 Agent · 0 cicilan · 0 belum bayar")).toBeInTheDocument();
  });
});
