// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentRecordList } from "../PaymentRecordList";
import { payee, record } from "./payment-list-fixtures";
const props = () => ({ payeeLabel: "Freelance", selectedPayee: payee, records: [] as typeof record[], isLoading: false, isError: false, error: undefined as unknown, statusFilter: "" as "" | "PAID" | "UNPAID", onStatusFilterChange: vi.fn(), onRetry: vi.fn(), onAddRecord: vi.fn(), onEditRecord: vi.fn(), onBackToList: vi.fn() });
describe("Selected payee history", () => {
  it("requires a person before showing records", () => {
    render(<PaymentRecordList {...props()} selectedPayee={null} />);
    expect(screen.getByText(/Pilih salah satu nama/)).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
  it("offers add/back actions and normalizes the status filter", () => {
    const p = props(); render(<PaymentRecordList {...p} />);
    expect(screen.getByText(/Nomor HP belum diisi/)).toBeVisible();
    expect(screen.getByText("Belum ada catatan pembayaran")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Tambah Catatan" })); expect(p.onAddRecord).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Kembali ke Daftar Freelance" })); expect(p.onBackToList).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("radio", { name: "Sudah Dibayar" })); expect(p.onStatusFilterChange).toHaveBeenCalledWith("PAID");
    fireEvent.click(screen.getByRole("radio", { name: "Semua" })); expect(p.onStatusFilterChange).toHaveBeenCalledWith("");
  });
  it("resets empty filtered results and forwards editing a transaction", () => {
    const p = props(); const view = render(<PaymentRecordList {...p} statusFilter="UNPAID" onBackToList={undefined} />);
    expect(screen.queryByRole("button", { name: /Kembali ke Daftar/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tampilkan Semua" })); expect(p.onStatusFilterChange).toHaveBeenCalledWith("");
    view.rerender(<PaymentRecordList {...p} selectedPayee={{ ...payee, phone: "081234567890", summary: { ...payee.summary, totalUnpaid: 0 } }} records={[record]} />);
    fireEvent.click(screen.getByRole("button", { name: "Ubah Catatan" })); expect(p.onEditRecord).toHaveBeenCalledWith(record);
  });
});
