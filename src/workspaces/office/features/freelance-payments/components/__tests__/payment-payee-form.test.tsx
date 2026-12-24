// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaymentPayeeFormModal } from "../PaymentPayeeFormModal";
describe("Payee creation form", () => {
  it.each(["FREELANCE", "AGENT"] as const)("validates and saves %s with a trimmed phone", async (type) => {
    const submit = vi.fn();
    render(<PaymentPayeeFormModal isOpen onClose={() => {}} payeeType={type} onSubmit={submit} isSubmitting={false} />);
    fireEvent.click(screen.getByRole("button", { name: /^Simpan/ }));
    expect(await screen.findByText("Nama wajib diisi.")).toBeVisible();
    fireEvent.change(screen.getByLabelText(/^Nama /), { target: { value: "  Budi  " } });
    fireEvent.change(screen.getByLabelText("Nomor HP"), { target: { value: "invalid" } });
    fireEvent.click(screen.getByRole("button", { name: /^Simpan/ }));
    expect(await screen.findByText("Format nomor HP tidak valid (6–25 digit).")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Nomor HP"), { target: { value: "  081234567890  " } });
    fireEvent.click(screen.getByRole("button", { name: /^Simpan/ }));
    await waitFor(() => expect(submit).toHaveBeenCalledWith({ type, name: "Budi", phone: "081234567890" }));
  });
  it("permits missing phone, resets on reopen and locks pending submission", async () => {
    const submit = vi.fn(), close = vi.fn();
    const props = { isOpen: true, onClose: close, payeeType: "FREELANCE" as const, onSubmit: submit, isSubmitting: false };
    const { rerender } = render(<PaymentPayeeFormModal {...props} />);
    fireEvent.change(screen.getByLabelText(/^Nama /), { target: { value: "Andi" } });
    fireEvent.click(screen.getByRole("button", { name: /^Simpan/ }));
    await waitFor(() => expect(submit).toHaveBeenCalledWith({ type: "FREELANCE", name: "Andi", phone: null }));
    rerender(<PaymentPayeeFormModal {...props} isOpen={false} />);
    rerender(<PaymentPayeeFormModal {...props} isSubmitting />);
    expect(screen.getByLabelText(/^Nama /)).toHaveValue("");
    expect(screen.getByRole("button", { name: "Menyimpan..." })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Batal" })).toBeDisabled();
    rerender(<PaymentPayeeFormModal {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Batal" }));
    expect(close).toHaveBeenCalledOnce();
  });
});
