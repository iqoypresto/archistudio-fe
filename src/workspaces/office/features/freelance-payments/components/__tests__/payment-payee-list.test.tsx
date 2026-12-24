// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentPayeeList } from "../PaymentPayeeList";
import { payee } from "./payment-list-fixtures";
const props = () => ({ label: "Freelance", search: "", onSearchChange: vi.fn(), people: undefined as typeof payee[] | undefined, activePersonId: null as string | null, isLoading: false, isError: false, error: undefined as unknown, onRetry: vi.fn(), onSelectPerson: vi.fn(), onAddPerson: vi.fn() });
describe("Payment payee directory", () => {
  it("distinguishes missing data from a search with no matches and offers recovery actions", () => {
    const p = props(); const view = render(<PaymentPayeeList {...p} />);
    expect(screen.getByText("0 orang")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tambah Freelance" })); expect(p.onAddPerson).toHaveBeenCalledOnce();
    view.rerender(<PaymentPayeeList {...p} people={[]} search="  unknown  " />);
    expect(screen.getByText('Tidak ditemukan freelance untuk pencarian "unknown".')).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Reset Pencarian" })); expect(p.onSearchChange).toHaveBeenCalledWith("");
    fireEvent.change(screen.getByLabelText("Cari freelance"), { target: { value: "Budi" } }); expect(p.onSearchChange).toHaveBeenCalledWith("Budi");
  });
  it("shows selected accounts, phone fallbacks and all balance states", () => {
    const p = props();
    render(<PaymentPayeeList {...p} activePersonId="p" people={[
      payee,
      { ...payee, id: "overdue", name: "Andi", phone: "081234567890", summary: { ...payee.summary, overdueUnpaidCount: 1 } },
      { ...payee, id: "settled", name: "Cici", summary: { ...payee.summary, unpaidCount: 0, totalUnpaid: 0 } },
    ]} />);
    expect(screen.getByRole("button", { name: /Budi/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 belum lunas")).toBeVisible(); expect(screen.getByText("1 jatuh tempo")).toBeVisible(); expect(screen.getByText("2 lunas")).toBeVisible();
    expect(screen.getAllByText("Tanpa nomor HP")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: /Andi/ })); expect(p.onSelectPerson).toHaveBeenCalledWith("overdue");
  });
  it("supports loading and a retryable server error", () => {
    const p = props(); const view = render(<PaymentPayeeList {...p} isLoading />);
    expect(screen.getByLabelText("Memuat data")).toBeVisible();
    view.rerender(<PaymentPayeeList {...p} isError error={new Error("Unavailable")} />);
    expect(screen.getByText("Unavailable")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Coba Lagi" })); expect(p.onRetry).toHaveBeenCalledOnce();
  });
});
