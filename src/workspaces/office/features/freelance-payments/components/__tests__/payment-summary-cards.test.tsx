// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PaymentSummaryCards } from "../PaymentSummaryCards";
const props = { label: "Freelance", peopleCount: 4, totalPaid: 100000, totalUnpaid: 200000, paidCount: 2, unpaidCount: 3, overdueUnpaidCount: 1 };
describe("Payment summary cards", () => {
  it("shows loading placeholders and server errors", () => {
    const { rerender } = render(<PaymentSummaryCards {...props} isLoading />);
    expect(screen.getByLabelText("Memuat ringkasan pembayaran Freelance")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText(/tagihan menunggu/)).not.toBeInTheDocument();
    rerender(<PaymentSummaryCards {...props} isError />);
    expect(screen.getAllByText("Gagal memuat ringkasan")).toHaveLength(3);
    expect(screen.getAllByText("—")).toHaveLength(3);
  });
  it("totals payment records and highlights overdue balances", () => {
    render(<PaymentSummaryCards {...props} />);
    expect(screen.getByText("5 catatan pembayaran")).toBeVisible();
    expect(screen.getByText("3 tagihan menunggu · 1 jatuh tempo")).toBeVisible();
    expect(screen.getByText("2 lunas")).toBeVisible();
    expect(screen.getByText(/200.000/)).toHaveClass("text-status-danger-fg");
  });
  it("distinguishes outstanding balances from settled accounts", () => {
    const { rerender } = render(<PaymentSummaryCards {...props} overdueUnpaidCount={0} />);
    expect(screen.getByText(/200.000/)).toHaveClass("text-status-warning-fg");
    expect(screen.getByText("3 tagihan menunggu")).toBeVisible();
    rerender(<PaymentSummaryCards {...props} overdueUnpaidCount={0} unpaidCount={0} totalUnpaid={0} />);
    expect(screen.getByText("0 tagihan menunggu")).toBeVisible();
    expect(screen.getByText(/^Rp\s*0$/)).toHaveClass("text-text-primary");
  });
});
